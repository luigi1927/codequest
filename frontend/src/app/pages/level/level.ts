import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { GameService, errorMessage } from '../../core/game.service';
import { SoundService } from '../../core/sound.service';
import { Challenge, LabDetail, LevelDetail } from '../../core/models';
import { AvatarFigure } from '../../shared/avatar-figure';
import { Guardian, guardianFor } from '../../shared/campaign';
import { Confetti } from '../../shared/confetti';
import { GuardianArt } from '../../shared/guardian-art';
import { MarkdownPipe } from '../../shared/markdown.pipe';
import { PracticeGame } from '../../shared/practice-game';
import { PRACTICE_SETS } from '../../shared/practice-sets';
import { rankFor, rankTitle } from '../../shared/ranks';
import { SparkBurst } from '../../shared/spark-burst';

interface Feedback {
  correct: boolean;
  explanation: string;
}

interface VictorySummary {
  grade: 'S' | 'A' | 'B' | 'C';
  accuracy: number;
  seconds: number;
  mistakes: number;
  bestCombo: number;
  xp: number;
  coins: number;
  levelTitle: string;
  nextLevelId: number | null;
  nextLevelTitle: string | null;
}

interface QueueEntry {
  challenge: Challenge;
  lessonIndex: number;
  lessonTitle: string;
  index: number;
}

@Component({
  selector: 'app-level',
  standalone: true,
  imports: [RouterLink, MarkdownPipe, PracticeGame, Confetti, SparkBurst, AvatarFigure, GuardianArt],
  templateUrl: './level.html',
})
export class LevelPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly game = inject(GameService);
  private readonly sound = inject(SoundService);
  protected readonly auth = inject(AuthService);

  readonly detail = signal<LevelDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly selected = signal<Partial<Record<number, string>>>({});
  readonly order = signal<Record<number, number[]>>({});
  readonly dragPiece = signal<number | null>(null);
  readonly feedback = signal<Record<number, Feedback>>({});
  readonly submitting = signal<number | null>(null);
  readonly correctIds = signal<Set<number>>(new Set());
  readonly reward = signal('');
  readonly justCompleted = signal(false);
  readonly celebrate = signal(false);
  readonly streak = signal(0);
  readonly burst = signal<number | null>(null);
  readonly wrongId = signal<number | null>(null);
  readonly flight = signal<{ x: number; y: number; text: string } | null>(null);
  readonly rankUp = signal<{ rank: number; title: string } | null>(null);

  // Ritmo de combate: la cadena se mantiene si resuelves el siguiente reto
  // dentro de la ventana. El multiplicador es visual; la recompensa real la
  // concede el servidor (rhythmBonusXp).
  readonly comboWindowMs = 20_000;
  readonly comboLeft = signal(0);
  readonly comboActive = signal(false);
  readonly comboBest = signal(0);
  readonly comboLost = signal(false);
  readonly sessionXp = signal(0);
  readonly sessionCoins = signal(0);
  readonly sessionCorrect = signal(0);
  readonly sessionMistakes = signal(0);
  private sessionStartedAt = Date.now();
  readonly victory = signal<VictorySummary | null>(null);
  readonly hitFlash = signal(0);

  // La pantalla se juega de un reto a la vez: la cola aplana las lecciones y
  // el índice marca el combate actual. Así no hay que hacer scroll por toda
  // la teoría para encontrar el siguiente enemigo.
  readonly queue = computed<QueueEntry[]>(() => {
    const level = this.detail();
    if (!level) return [];
    const entries: QueueEntry[] = [];
    level.lessons.forEach((lesson, lessonIndex) => {
      lesson.challenges.forEach((challenge) => {
        entries.push({ challenge, lessonIndex, lessonTitle: lesson.title, index: entries.length });
      });
    });
    return entries;
  });
  readonly currentIndex = signal(0);
  readonly current = computed<QueueEntry | null>(() => {
    const entries = this.queue();
    if (!entries.length) return null;
    return entries[Math.min(Math.max(0, this.currentIndex()), entries.length - 1)];
  });
  readonly allSolved = computed(
    () => this.totalChallenges() > 0 && this.correctIds().size >= this.totalChallenges(),
  );
  readonly panel = signal<'grimoire' | 'lab' | 'practice' | null>(null);
  readonly grimoireLesson = signal(0);
  readonly arenaStars = Array.from({ length: 16 }, (_, index) => ({
    left: (index * 41 + 7) % 100,
    top: (index * 29 + 5) % 92,
    size: 1 + ((index * 3) % 3),
    delay: (index % 8) * 0.5,
    color: ['#a78bfa', '#67e8f9', '#fbbf24', '#f472b6'][index % 4],
  }));

  readonly comboMultiplier = computed(() => {
    const combo = this.streak();
    if (combo >= 7) return 3;
    if (combo >= 4) return 2;
    return 1;
  });
  readonly comboHeat = computed(() => {
    const combo = this.streak();
    if (combo >= 7) return 'combo-hud-fire';
    if (combo >= 4) return 'combo-hud-hot';
    return '';
  });

  readonly sessionAccuracy = computed(() => {
    const solved = this.sessionCorrect();
    const mistakes = this.sessionMistakes();
    return solved + mistakes === 0 ? 100 : Math.round((solved / (solved + mistakes)) * 100);
  });
  readonly hintCost = 20;
  readonly hints = signal<Record<number, string>>({});
  readonly hintNotice = signal<string | null>(null);
  readonly lab = signal<LabDetail | null>(null);
  readonly labCode = signal('');
  readonly labOutput = signal<string | null>(null);
  readonly labError = signal('');
  readonly labRunning = signal(false);
  readonly labChecking = signal(false);
  readonly labCompleted = signal(false);
  readonly labShowExpected = signal(false);
  readonly labNotice = signal<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Estado del combate contra el guardián de la región.
  readonly focus = signal(100);
  readonly battleLine = signal('');
  readonly heroAttacking = signal(false);
  readonly heroHurt = signal(false);
  readonly bossTaunting = signal(false);
  readonly duelCollapsed = signal(false);
  readonly bossDefeated = signal(false);
  readonly damage = signal<{ value: number; id: number } | null>(null);

  readonly guardian = computed<Guardian | null>(() => {
    const level = this.detail();
    return level ? guardianFor(level.module.id, level.module.title) : null;
  });
  readonly bossMaxHp = computed(() => this.totalChallenges());
  readonly bossHp = computed(() => Math.max(0, this.totalChallenges() - this.correctIds().size));
  readonly bossPercent = computed(() => {
    const max = this.bossMaxHp();
    return max === 0 ? 0 : Math.round((this.bossHp() / max) * 100);
  });
  readonly conquestPhase = computed(() => {
    const total = this.totalChallenges();
    if (total === 0) return 1;
    return Math.max(1, Math.min(5, Math.ceil(((total - this.bossHp()) / total) * 5)));
  });

  readonly totalChallenges = computed(
    () => this.detail()?.lessons.reduce((total, lesson) => total + lesson.challenges.length, 0) ?? 0,
  );
  readonly challengePercent = computed(() => {
    const total = this.totalChallenges();
    return total === 0 ? 0 : (this.correctIds().size / total) * 100;
  });
  readonly practiceSet = computed(() => {
    const level = this.detail();
    return level ? (PRACTICE_SETS[level.id] ?? null) : null;
  });

  private rewardTimer?: ReturnType<typeof setTimeout>;
  private celebrateTimer?: ReturnType<typeof setTimeout>;
  private burstTimer?: ReturnType<typeof setTimeout>;
  private wrongTimer?: ReturnType<typeof setTimeout>;
  private flightTimer?: ReturnType<typeof setTimeout>;
  private labNoticeTimer?: ReturnType<typeof setTimeout>;
  private attackTimer?: ReturnType<typeof setTimeout>;
  private hurtTimer?: ReturnType<typeof setTimeout>;
  private damageTimer?: ReturnType<typeof setTimeout>;
  private tauntTimer?: ReturnType<typeof setTimeout>;
  private comboInterval?: ReturnType<typeof setInterval>;
  private comboLostTimer?: ReturnType<typeof setTimeout>;
  private hitTimer?: ReturnType<typeof setTimeout>;
  private advanceTimer?: ReturnType<typeof setTimeout>;
  private comboExpiresAt = 0;
  private pendingVictory: VictorySummary | null = null;
  private loadToken = 0;

  ngOnInit(): void {
    // La misma pantalla se reutiliza al saltar de un nivel a otro. Escuchar
    // los parámetros evita mostrar el contenido del nivel anterior y permite
    // que el botón "Siguiente nivel" del resumen funcione de verdad.
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isInteger(id) || id <= 0) return;
      this.loadLevel(id);
    });
  }

  private loadLevel(id: number): void {
    this.loadToken += 1;
    const token = this.loadToken;
    this.resetSession();

    this.game.getLessons(id).subscribe({
      next: (detail) => {
        if (token !== this.loadToken) return;
        this.detail.set(detail);
        const solved = new Set(detail.correctChallengeIds);
        this.correctIds.set(solved);
        // Arranca en el primer reto pendiente (o en el primero si ya no queda
        // ninguno) para que el jugador nunca tenga que buscar dónde seguir.
        const flat = detail.lessons.flatMap((lesson) => lesson.challenges);
        const firstPending = flat.findIndex((challenge) => !solved.has(challenge.id));
        this.currentIndex.set(firstPending >= 0 ? firstPending : 0);
        this.justCompleted.set(detail.status === 'completed');
        this.bossDefeated.set(detail.status === 'completed');
        const foe = guardianFor(detail.module.id, detail.module.title);
        this.battleLine.set(`«${foe.taunt}» — ${foe.name}`);
        this.loading.set(false);
        this.loadLab(id, token);
      },
      error: (error) => {
        if (token !== this.loadToken) return;
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  /** Deja la pantalla lista para otro nivel sin arrastrar estado del anterior. */
  private resetSession(): void {
    if (this.comboInterval) {
      clearInterval(this.comboInterval);
      this.comboInterval = undefined;
    }
    if (this.rewardTimer) clearTimeout(this.rewardTimer);
    if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
    if (this.burstTimer) clearTimeout(this.burstTimer);
    if (this.wrongTimer) clearTimeout(this.wrongTimer);
    if (this.flightTimer) clearTimeout(this.flightTimer);
    if (this.labNoticeTimer) clearTimeout(this.labNoticeTimer);
    if (this.attackTimer) clearTimeout(this.attackTimer);
    if (this.hurtTimer) clearTimeout(this.hurtTimer);
    if (this.damageTimer) clearTimeout(this.damageTimer);
    if (this.tauntTimer) clearTimeout(this.tauntTimer);
    if (this.comboLostTimer) clearTimeout(this.comboLostTimer);
    if (this.hitTimer) clearTimeout(this.hitTimer);
    this.cancelAdvance();

    this.detail.set(null);
    this.loading.set(true);
    this.error.set('');
    this.selected.set({});
    this.order.set({});
    this.dragPiece.set(null);
    this.feedback.set({});
    this.submitting.set(null);
    this.correctIds.set(new Set());
    this.reward.set('');
    this.justCompleted.set(false);
    this.celebrate.set(false);
    this.streak.set(0);
    this.comboActive.set(false);
    this.comboLeft.set(0);
    this.comboBest.set(0);
    this.comboLost.set(false);
    this.burst.set(null);
    this.wrongId.set(null);
    this.flight.set(null);
    this.rankUp.set(null);
    this.hitFlash.set(0);
    this.sessionXp.set(0);
    this.sessionCoins.set(0);
    this.sessionCorrect.set(0);
    this.sessionMistakes.set(0);
    this.sessionStartedAt = Date.now();
    this.victory.set(null);
    this.pendingVictory = null;
    this.hints.set({});
    this.hintNotice.set(null);
    this.lab.set(null);
    this.labCode.set('');
    this.labOutput.set(null);
    this.labError.set('');
    this.labRunning.set(false);
    this.labChecking.set(false);
    this.labCompleted.set(false);
    this.labShowExpected.set(false);
    this.labNotice.set(null);
    this.focus.set(100);
    this.heroAttacking.set(false);
    this.heroHurt.set(false);
    this.bossTaunting.set(false);
    this.bossDefeated.set(false);
    this.damage.set(null);
    this.duelCollapsed.set(false);
    this.currentIndex.set(0);
    this.panel.set(null);
    this.grimoireLesson.set(0);
  }

  private loadLab(levelId: number, token = this.loadToken): void {
    this.game.getLab(levelId).subscribe({
      next: (lab) => {
        if (token !== this.loadToken) return;
        this.lab.set(lab);
        this.labCode.set(lab.starterCode);
        this.labCompleted.set(lab.completed);
      },
      // Los niveles sin laboratorio no deben romper la lección.
      error: () => undefined,
    });
  }

  onLabInput(event: Event): void {
    this.labCode.set((event.target as HTMLTextAreaElement).value);
  }

  resetLab(): void {
    const lab = this.lab();
    if (!lab) return;
    this.labCode.set(lab.starterCode);
    this.labOutput.set(null);
    this.labError.set('');
    this.labShowExpected.set(false);
  }

  runLab(): void {
    const lab = this.lab();
    const level = this.detail();
    if (!lab || !level || this.labRunning() || this.labChecking()) return;

    this.labRunning.set(true);
    this.labError.set('');
    this.labShowExpected.set(false);
    this.game.runLab(level.id, this.labCode()).subscribe({
      next: (result) => {
        this.labRunning.set(false);
        this.labOutput.set(result.output || '(sin salida)');
        this.labError.set(result.error ?? '');
      },
      error: (error) => {
        this.labRunning.set(false);
        this.labError.set(errorMessage(error));
      },
    });
  }

  checkLab(): void {
    const lab = this.lab();
    const level = this.detail();
    if (!lab || !level || this.labRunning() || this.labChecking()) return;

    this.labChecking.set(true);
    this.labError.set('');
    this.labShowExpected.set(false);
    this.game.checkLab(level.id, this.labCode()).subscribe({
      next: (result) => {
        this.labChecking.set(false);
        this.labOutput.set(result.output || '(sin salida)');
        this.labError.set(result.error ?? '');

        if (result.correct) {
          this.labCompleted.set(true);
          this.sound.play('level');
          this.celebrate.set(true);
          if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
          this.celebrateTimer = setTimeout(() => this.celebrate.set(false), 2400);
          this.battleLine.set('🧪 ¡Laboratorio superado! La forja reconoce tu código.');
          this.flashLabNotice(
            'ok',
            result.alreadyCompleted
              ? '¡Correcto! Este laboratorio ya estaba completado.'
              : `¡Correcto! +${result.reward?.xp ?? 0} XP · +${result.reward?.coins ?? 0} monedas`,
          );
          if (!result.alreadyCompleted) this.auth.refresh().subscribe({ error: () => undefined });
        } else {
          this.sound.play('wrong');
          this.labShowExpected.set(true);
          this.flashLabNotice('error', 'La salida no coincide todavía. Revisa la pista y vuelve a intentarlo.');
        }
      },
      error: (error) => {
        this.labChecking.set(false);
        this.flashLabNotice('error', errorMessage(error));
      },
    });
  }

  private flashLabNotice(type: 'ok' | 'error', text: string): void {
    if (this.labNoticeTimer) clearTimeout(this.labNoticeTimer);
    this.labNotice.set({ type, text });
    this.labNoticeTimer = setTimeout(() => this.labNotice.set(null), 4200);
  }

  ngOnDestroy(): void {
    if (this.rewardTimer) clearTimeout(this.rewardTimer);
    if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
    if (this.burstTimer) clearTimeout(this.burstTimer);
    if (this.wrongTimer) clearTimeout(this.wrongTimer);
    if (this.flightTimer) clearTimeout(this.flightTimer);
    if (this.labNoticeTimer) clearTimeout(this.labNoticeTimer);
    if (this.attackTimer) clearTimeout(this.attackTimer);
    if (this.hurtTimer) clearTimeout(this.hurtTimer);
    if (this.damageTimer) clearTimeout(this.damageTimer);
    if (this.tauntTimer) clearTimeout(this.tauntTimer);
    if (this.comboInterval) clearInterval(this.comboInterval);
    if (this.comboLostTimer) clearTimeout(this.comboLostTimer);
    if (this.hitTimer) clearTimeout(this.hitTimer);
    this.cancelAdvance();
  }

  select(challengeId: number, value: string): void {
    this.selected.update((current) => ({ ...current, [challengeId]: value }));
  }

  onInput(challengeId: number, event: Event): void {
    this.select(challengeId, (event.target as HTMLInputElement).value);
  }

  chooseOption(challenge: Challenge, index: number): void {
    if (this.submitting() !== null || this.correctIds().has(challenge.id)) return;
    this.select(challenge.id, String(index));
    this.submit(challenge);
  }

  submit(challenge: Challenge): void {
    const answer = this.selected()[challenge.id];
    if (!answer) return;
    this.attempt(challenge, answer);
  }

  submitOrder(challenge: Challenge): void {
    const order = this.orderFor(challenge.id);
    if (order.length !== (challenge.optionsJson?.length ?? 0)) return;
    this.attempt(challenge, order.join(','));
  }

  buyHint(challenge: Challenge): void {
    const current = this.auth.user();
    if (!current) return;

    if (this.hints()[challenge.id] !== undefined || current.coins < this.hintCost) {
      this.hintNotice.set('No tienes suficientes monedas para comprar esta pista.');
      return;
    }

    this.game.buyChallengeHint(challenge.id).subscribe({
      next: () => {
        this.hints.update((currentHints) => ({ ...currentHints, [challenge.id]: this.hintFor(challenge) }));
        this.hintNotice.set('Pista revelada. Usa la información con cuidado.');
        this.sound.play('coin');
      },
      error: (error) => {
        this.hintNotice.set(errorMessage(error));
      },
    });
  }

  private hintFor(challenge: Challenge): string {
    const q = (challenge.question ?? '').toLowerCase();
    if (q.includes('segundo') || q.includes('2')) {
      return 'Fíjate en la posición del valor: el segundo marcador corresponde al segundo elemento del conjunto.';
    }
    if (challenge.type === 'multiple_choice') {
      return 'Lee la pregunta con atención: suele haber una opción que responde exactamente al patrón del ejemplo.';
    }
    return 'Revisa la estructura del ejemplo y compara cada posición o clave con el valor que se espera.';
  }

  private attempt(challenge: Challenge, answer: string): void {
    if (this.submitting() !== null) return;

    const xpBefore = this.auth.user()?.xpTotal ?? 0;
    this.submitting.set(challenge.id);
    this.game.attemptChallenge(challenge, answer).subscribe({
      next: (result) => {
        this.feedback.update((current) => ({
          ...current,
          [challenge.id]: { correct: result.correct, explanation: result.explanation },
        }));

        if (result.correct) {
          this.correctIds.update((current) => new Set(current).add(challenge.id));
          this.streak.update((value) => value + 1);
          this.comboBest.update((value) => Math.max(value, this.streak()));
          this.startComboClock();
          this.focus.update((value) => Math.min(100, value + 10));
          this.sound.play('attack');
          this.sound.pulse(this.streak() >= 4 ? [16, 40, 24] : 16);
          if (this.streak() >= 2) this.sound.play('combo');
          if (this.comboMultiplier() >= 2) {
            this.sound.play('critical');
            this.flashHit();
          }
          this.startAttack();
          this.flashBurst(challenge.id);
          this.flyReward(challenge.id, result.xpGained, result.coinsGained);

          const foe = this.guardian();
          if (result.levelCompleted) {
            this.bossDefeated.set(true);
            this.battleLine.set(`🏆 ${foe?.defeat ?? 'El guardián cae.'} ¡Región liberada!`);
            this.sound.play('defeat');
            this.sound.play('victory');
          } else {
            this.battleLine.set(`⚡ ${this.praise()} «${foe?.hurt ?? '¡Imposible!'}»`);
            // Deja respirar la explicación y salta sola al siguiente enemigo.
            this.scheduleAdvance(challenge.id);
          }

          if (result.xpGained > 0) {
            this.sessionCorrect.update((value) => value + 1);
            this.sessionXp.update((value) => value + result.xpGained);
            this.sessionCoins.update((value) => value + result.coinsGained);
            const rhythm =
              (result.rhythmBonusXp ?? 0) > 0 ? ` · ⚡ ritmo +${result.rhythmBonusXp} XP` : '';
            this.showReward(`+${result.xpGained} XP · +${result.coinsGained} 🪙${rhythm}`);
          }

          const newRank = rankFor(result.user.xpTotal);
          const rankedUp = newRank > rankFor(xpBefore);
          if (rankedUp) {
            this.rankUp.set({ rank: newRank, title: rankTitle(newRank) });
            this.celebrate.set(false);
          } else if (result.levelCompleted) {
            this.celebrate.set(true);
            if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
            this.celebrateTimer = setTimeout(() => this.celebrate.set(false), 2200);
          }

          if (result.levelCompleted) {
            this.justCompleted.set(true);
            this.detail.update((detail) => (detail ? { ...detail, status: 'completed' } : detail));
            if (this.comboInterval) {
              clearInterval(this.comboInterval);
              this.comboInterval = undefined;
            }
            this.comboActive.set(false);
            const summary = this.buildVictory();
            if (rankedUp) {
              // El rango es más importante: se muestra primero y la victoria
              // queda esperando detrás para no apilar dos modales.
              this.pendingVictory = summary;
            } else {
              this.victory.set(summary);
            }
          }
        } else {
          this.sessionMistakes.update((value) => value + 1);
          this.cancelAdvance();
          this.loseCombo();
          this.counterAttack();
          this.markWrong(challenge.id);
        }

        this.submitting.set(null);
      },
      error: (error) => {
        this.sessionMistakes.update((value) => value + 1);
        this.loseCombo();
        this.counterAttack();
        this.markWrong(challenge.id);
        this.feedback.update((current) => ({
          ...current,
          [challenge.id]: { correct: false, explanation: errorMessage(error) },
        }));
        this.submitting.set(null);
      },
    });
  }

  /** Abre una estación (grimorio, forja o entrenamiento) como panel de juego. */
  openPanel(panel: 'grimoire' | 'lab' | 'practice'): void {
    if (panel === 'grimoire') {
      this.grimoireLesson.set(this.current()?.lessonIndex ?? 0);
    }
    this.panel.set(panel);
    this.sound.play('click');
  }

  closePanel(): void {
    this.panel.set(null);
  }

  goToChallenge(index: number): void {
    const entries = this.queue();
    if (!entries.length) return;
    this.cancelAdvance();
    this.currentIndex.set(Math.max(0, Math.min(index, entries.length - 1)));
  }

  /** Salta al siguiente reto pendiente; si ya no queda, recorre la lista. */
  nextChallenge(): void {
    this.cancelAdvance();
    const entries = this.queue();
    if (!entries.length) return;
    const start = this.currentIndex();
    for (let step = 1; step <= entries.length; step += 1) {
      const index = (start + step) % entries.length;
      if (!this.correctIds().has(entries[index].challenge.id)) {
        this.currentIndex.set(index);
        return;
      }
    }
    this.currentIndex.set((start + 1) % entries.length);
  }

  private scheduleAdvance(challengeId: number): void {
    this.cancelAdvance();
    this.advanceTimer = setTimeout(() => {
      const entries = this.queue();
      if (!entries.length) return;
      const start = entries.findIndex((entry) => entry.challenge.id === challengeId);
      if (start < 0) return;
      for (let step = 1; step <= entries.length; step += 1) {
        const index = (start + step) % entries.length;
        if (!this.correctIds().has(entries[index].challenge.id)) {
          this.currentIndex.set(index);
          return;
        }
      }
    }, 2600);
  }

  private cancelAdvance(): void {
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = undefined;
    }
  }

  toggleDuel(): void {
    this.duelCollapsed.update((value) => !value);
  }

  /** El jugador puede picar al guardián: reacciona con una burla sin penalizar. */
  taunt(): void {
    const foe = this.guardian();
    if (!foe) return;

    this.battleLine.set(`«${foe.taunt}» — ${foe.name}`);
    this.bossTaunting.set(false);
    if (this.tauntTimer) clearTimeout(this.tauntTimer);
    this.tauntTimer = setTimeout(() => {
      this.bossTaunting.set(true);
      this.tauntTimer = setTimeout(() => this.bossTaunting.set(false), 620);
    }, 20);
  }

  bossHpClasses(): string {
    if (this.bossDefeated()) return 'bg-emerald-400';
    if (this.bossPercent() <= 25) {
      return 'bg-gradient-to-r from-rose-700 to-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.95)]';
    }
    if (this.bossPercent() <= 60) {
      return 'bg-gradient-to-r from-rose-700 via-rose-500 to-amber-300 shadow-[0_0_16px_rgba(244,63,94,0.85)]';
    }
    return 'bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.75)]';
  }

  private startAttack(): void {
    this.heroAttacking.set(false);
    if (this.attackTimer) clearTimeout(this.attackTimer);
    // Un tick en "false" reinicia la animación aunque se encadenen aciertos.
    this.attackTimer = setTimeout(() => {
      this.heroAttacking.set(true);
      this.attackTimer = setTimeout(() => this.heroAttacking.set(false), 700);
    }, 20);

    this.damage.set({ value: this.comboMultiplier(), id: Date.now() });
    if (this.damageTimer) clearTimeout(this.damageTimer);
    this.damageTimer = setTimeout(() => this.damage.set(null), 900);
  }

  /** Reinicia el reloj del combo cada vez que cae un golpe correcto. */
  private startComboClock(): void {
    if (this.comboInterval) clearInterval(this.comboInterval);
    this.comboExpiresAt = Date.now() + this.comboWindowMs;
    this.comboActive.set(true);
    this.comboLeft.set(100);
    this.comboInterval = setInterval(() => {
      const left = this.comboExpiresAt - Date.now();
      if (left <= 0) {
        this.loseCombo();
        return;
      }
      this.comboLeft.set((left / this.comboWindowMs) * 100);
    }, 100);
  }

  private loseCombo(): void {
    const hadCombo = this.streak() >= 2;
    this.resetCombo();
    if (hadCombo) {
      this.comboLost.set(true);
      if (this.comboLostTimer) clearTimeout(this.comboLostTimer);
      this.comboLostTimer = setTimeout(() => this.comboLost.set(false), 1500);
    }
  }

  private resetCombo(): void {
    if (this.comboInterval) {
      clearInterval(this.comboInterval);
      this.comboInterval = undefined;
    }
    this.streak.set(0);
    this.comboActive.set(false);
    this.comboLeft.set(0);
  }

  private flashHit(): void {
    this.hitFlash.set(0);
    if (this.hitTimer) clearTimeout(this.hitTimer);
    this.hitTimer = setTimeout(() => {
      this.hitFlash.set(Date.now());
      this.hitTimer = setTimeout(() => this.hitFlash.set(0), 600);
    }, 10);
  }

  private buildVictory(): VictorySummary {
    const level = this.detail();
    const mistakes = this.sessionMistakes();
    const solved = this.sessionCorrect();
    const accuracy = solved + mistakes === 0 ? 100 : Math.round((solved / (solved + mistakes)) * 100);

    return {
      grade: this.gradeFor(mistakes),
      accuracy,
      seconds: Math.max(1, Math.round((Date.now() - this.sessionStartedAt) / 1000)),
      mistakes,
      bestCombo: this.comboBest(),
      xp: this.sessionXp(),
      coins: this.sessionCoins(),
      levelTitle: level?.title ?? '',
      nextLevelId: level?.nextLevelId ?? null,
      nextLevelTitle: level?.nextLevelTitle ?? null,
    };
  }

  private gradeFor(mistakes: number): 'S' | 'A' | 'B' | 'C' {
    if (mistakes === 0) return 'S';
    if (mistakes <= 2) return 'A';
    if (mistakes <= 5) return 'B';
    return 'C';
  }

  formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  dismissRankUp(): void {
    this.rankUp.set(null);
    if (this.pendingVictory) {
      this.victory.set(this.pendingVictory);
      this.pendingVictory = null;
    }
  }

  dismissVictory(): void {
    this.victory.set(null);
  }

  gradeClass(grade: VictorySummary['grade']): string {
    if (grade === 'S') return 'grade-s';
    if (grade === 'A') return 'grade-a';
    if (grade === 'B') return 'grade-b';
    return 'grade-c';
  }

  gradeLine(grade: VictorySummary['grade']): string {
    if (grade === 'S') return '¡Perfecto! Sin un solo fallo.';
    if (grade === 'A') return 'Gran combate. Casi impecable.';
    if (grade === 'B') return 'Buen trabajo: sigue puliendo.';
    return 'Región liberada. La práctica hace al héroe.';
  }

  private counterAttack(): void {
    this.focus.update((value) => Math.max(10, value - 22));
    this.heroHurt.set(false);
    if (this.hurtTimer) clearTimeout(this.hurtTimer);
    this.hurtTimer = setTimeout(() => {
      this.heroHurt.set(true);
      this.hurtTimer = setTimeout(() => this.heroHurt.set(false), 650);
    }, 20);

    const foe = this.guardian();
    this.battleLine.set(`💥 ${foe?.name ?? 'El guardián'} contraataca: «${this.counterLine()}»`);
    this.sound.play('hurt');
  }

  private counterLine(): string {
    const lines = [
      'Tu lógica tiembla, héroe.',
      'La Grieta se alimenta de tus dudas.',
      'Ese fallo me da ventaja.',
      'Concéntrate o el código se corromperá.',
      'Casi, pero casi no conquista regiones.',
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  private flashBurst(challengeId: number): void {
    this.burst.set(challengeId);
    if (this.burstTimer) clearTimeout(this.burstTimer);
    this.burstTimer = setTimeout(() => this.burst.set(null), 750);
  }

  private markWrong(challengeId: number): void {
    this.wrongId.set(challengeId);
    if (this.wrongTimer) clearTimeout(this.wrongTimer);
    this.wrongTimer = setTimeout(() => this.wrongId.set(null), 650);
  }

  private flyReward(challengeId: number, xp: number, coins: number): void {
    if (xp <= 0) return;
    const card = document.querySelector(`[data-challenge="${challengeId}"]`);
    if (!card) return;
    const rect = card.getBoundingClientRect();
    this.flight.set({
      x: rect.left + rect.width / 2,
      y: rect.top + 24,
      text: `+${xp} XP · +${coins} 🪙`,
    });
    if (this.flightTimer) clearTimeout(this.flightTimer);
    this.flightTimer = setTimeout(() => this.flight.set(null), 1000);
  }

  private praise(): string {
    const phrases = ['¡Brutal! ⚡', '¡Ese es el camino! 🌟', '¡Código de héroe! 🛡️', '¡Lo lograste! 🎉'];
    return phrases[Math.floor(Math.random() * phrases.length)];
  }

  orderFor(challengeId: number): number[] {
    return this.order()[challengeId] ?? [];
  }

  poolFor(challenge: Challenge): number[] {
    const chosen = new Set(this.orderFor(challenge.id));
    return (challenge.optionsJson ?? [])
      .map((_, index) => index)
      .filter((index) => !chosen.has(index));
  }

  pickPiece(challengeId: number, index: number): void {
    if (this.correctIds().has(challengeId)) return;
    this.order.update((current) => {
      const pieces = current[challengeId] ?? [];
      return pieces.includes(index) ? current : { ...current, [challengeId]: [...pieces, index] };
    });
  }

  removePiece(challengeId: number, index: number): void {
    if (this.correctIds().has(challengeId)) return;
    this.order.update((current) => ({
      ...current,
      [challengeId]: (current[challengeId] ?? []).filter((piece) => piece !== index),
    }));
  }

  dropPiece(challenge: Challenge): void {
    const index = this.dragPiece();
    if (index === null) return;
    this.pickPiece(challenge.id, index);
    this.dragPiece.set(null);
  }

  resetOrder(challengeId: number): void {
    this.order.update((current) => ({ ...current, [challengeId]: [] }));
  }

  boardClasses(challengeId: number): string {
    if (this.correctIds().has(challengeId)) return 'board-correct';
    if (this.dragPiece() !== null) return 'board-drag';
    return '';
  }

  challengeTypeLabel(type: Challenge['type']): string {
    if (type === 'multiple_choice') return '🧠 Opción múltiple';
    if (type === 'order_code') return '🧩 Ordena el código';
    return '⌨️ Completa el código';
  }

  optionLetter(index: number): string {
    return String.fromCharCode(65 + index);
  }

  optionClasses(challengeId: number, index: number): string {
    const isSelected = this.selected()[challengeId] === String(index);

    if (this.correctIds().has(challengeId)) {
      return isSelected ? 'option-correct' : 'option-dim';
    }
    if (isSelected) return 'option-selected';
    return '';
  }

  private showReward(text: string): void {
    if (this.rewardTimer) clearTimeout(this.rewardTimer);
    this.reward.set(text);
    this.rewardTimer = setTimeout(() => this.reward.set(''), 2800);
  }
}
