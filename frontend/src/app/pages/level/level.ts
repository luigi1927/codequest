import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { GameService, errorMessage } from '../../core/game.service';
import { SoundService } from '../../core/sound.service';
import { Challenge, LabDetail, LevelDetail } from '../../core/models';
import { AvatarFigure } from '../../shared/avatar-figure';
import { Guardian, guardianFor, praiseAttack } from '../../shared/campaign';
import { Confetti } from '../../shared/confetti';
import { GuardianArt } from '../../shared/guardian-art';
import { HeroCompanion } from '../../shared/hero-companion';
import { MarkdownPipe } from '../../shared/markdown.pipe';
import { PracticeGame } from '../../shared/practice-game';
import { PRACTICE_SETS } from '../../shared/practice-sets';
import { rankFor, rankTitle } from '../../shared/ranks';
import { SparkBurst } from '../../shared/spark-burst';
import { XpBar } from '../../shared/xp-bar';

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

@Component({
  selector: 'app-level',
  standalone: true,
  imports: [RouterLink, MarkdownPipe, XpBar, PracticeGame, Confetti, HeroCompanion, SparkBurst, AvatarFigure, GuardianArt],
  template: `
    <a routerLink="/dashboard" class="inline-flex items-center gap-1 font-display text-sm font-extrabold text-indigo-200/60 transition hover:text-white">
      ← Volver al mapa
    </a>

    @if (loading()) {
      <div class="card mt-4 animate-pulse p-8">
        <div class="h-5 w-52 rounded-full bg-indigo-100"></div>
        <div class="mt-4 h-3 w-72 rounded-full bg-indigo-50"></div>
        <div class="mt-8 h-40 rounded-2xl bg-indigo-50"></div>
      </div>
    } @else if (error()) {
      <div class="card mt-4 p-8 text-center">
        <p class="text-5xl">🔒</p>
        <h1 class="mt-3 text-2xl">Vaya, este nivel está cerrado</h1>
        <p class="mt-1 font-semibold text-ink/55">{{ error() }}</p>
        <a routerLink="/dashboard" class="btn btn-primary mt-5">Volver al mapa</a>
      </div>
    } @else if (detail(); as level) {
      <header class="card card-rise mt-4 overflow-hidden">
        <div class="gradient-flow isolate relative overflow-hidden bg-gradient-to-r from-brand via-indigo-600 to-sky p-5 text-white sm:p-6">
          <span class="pointer-events-none absolute -right-10 -top-16 -z-10 h-44 w-44 rounded-full bg-white/25 blur-2xl"></span>
          <span class="pointer-events-none absolute -bottom-16 left-1/4 -z-10 h-36 w-36 rounded-full bg-cyan-200/25 blur-2xl"></span>
          <p class="text-xs font-extrabold uppercase tracking-widest text-white/60">{{ level.module.title }}</p>
          <div class="mt-1 flex flex-wrap items-center gap-3">
            <h1 class="text-3xl">{{ level.title }}</h1>
            @if (level.status === 'completed' || justCompleted()) {
              <span class="chip border-2 border-white/40 bg-white/20 text-white">✅ Completado</span>
            }
          </div>
          <p class="mt-1 max-w-2xl text-sm font-semibold text-white/75">{{ level.description }}</p>
          <div class="mt-3 flex flex-wrap gap-2 text-xs font-extrabold">
            <span class="chip bg-white/15 text-white">📚 {{ level.lessons.length }} lecciones</span>
            <span class="chip bg-white/15 text-white">🏆 +{{ level.xpReward }} XP al completar</span>
            <span class="chip bg-white/15 text-white">🪙 +{{ level.coinReward }} monedas</span>
          </div>
        </div>
        <div class="p-5">
          <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div class="min-w-0 flex-1">
              <app-xp-bar [xp]="auth.user()?.xpTotal ?? 0" />
              <div class="mt-4">
                <div class="mb-1 flex justify-between text-xs font-extrabold text-ink/55">
                  <span>Retos superados</span>
                  <span>{{ correctIds().size }} / {{ totalChallenges() }}</span>
                </div>
                <div class="h-3 overflow-hidden rounded-full bg-[#140f33] p-[2px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.55),0_1px_0_rgba(255,255,255,0.7)]">
                  <div
                    class="bar-energy h-full rounded-full bg-gradient-to-r from-mint to-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)] transition-all duration-500"
                    [style.width.%]="challengePercent()"
                  ></div>
                </div>
              </div>
            </div>

            <app-hero-companion
              #hero
              class="mx-auto shrink-0 sm:mx-0"
              size="sm"
              [avatarUrl]="heroAvatar()"
              [config]="auth.user()?.avatarConfig ?? null"
              [message]="companionMessage()"
            />
          </div>
        </div>
      </header>

      @if (guardian(); as foe) {
        <section
          class="duel-hud card-rise relative mt-3 overflow-hidden rounded-2xl"
          style="animation-delay: 0.12s"
          [class.screen-shake]="heroHurt()"
          [class.duel-victory]="bossDefeated()"
        >
          <span class="duel-rays pointer-events-none"></span>

          <div class="relative flex items-center gap-2 px-2.5 py-2 sm:gap-3 sm:px-3">
            <!-- Héroe -->
            <div class="flex min-w-0 flex-1 items-center gap-2">
              <button
                type="button"
                class="duel-portrait duel-portrait-hero shrink-0"
                [class.hero-attack]="heroAttacking()"
                [class.hero-hurt]="heroHurt()"
                (click)="taunt()"
                [attr.aria-label]="'Provocar a ' + foe.name"
              >
                <app-avatar-figure
                  [config]="auth.user()?.avatarConfig ?? null"
                  class="block h-full w-full"
                />
                @if (streak() >= 2) {
                  <span class="duel-combo">🔥{{ streak() }}</span>
                }
              </button>
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline justify-between gap-1">
                  <p class="duel-name truncate">{{ auth.user()?.username }}</p>
                  <span class="duel-sub">{{ focus() }}%</span>
                </div>
                <div class="duel-bar">
                  <div class="duel-bar-fill duel-focus bar-energy" [style.width.%]="focus()"></div>
                </div>
                <p class="duel-sub mt-0.5 hidden sm:block">CONCENTRACIÓN</p>
              </div>
            </div>

            <!-- Zona de choque: toca para provocar al guardián -->
            <button
              type="button"
              class="duel-clash shrink-0"
              (click)="taunt()"
              [attr.aria-label]="'Provocar a ' + foe.name"
            >
              <span class="duel-slash" [class.duel-slash-go]="heroAttacking()"></span>
              <span class="duel-impact" [class.duel-impact-go]="heroAttacking()"></span>
              <span class="duel-vs">VS</span>
              @if (damage(); as hit) {
                <span class="damage-pop pointer-events-none absolute -top-1 font-hud text-xl font-black text-amber-300 drop-shadow-[0_0_14px_rgba(251,191,36,0.95)]">
                  -{{ hit.value }}
                </span>
              }
            </button>

            <!-- Guardián -->
            <div class="flex min-w-0 flex-1 flex-row-reverse items-center gap-2">
              <div
                class="duel-portrait duel-portrait-boss shrink-0"
                [class.boss-hit]="heroAttacking()"
                [class.boss-attack]="bossTaunting()"
                [class.boss-defeated]="bossDefeated()"
              >
                <app-guardian-art [icon]="foe.icon" class="block h-full w-full" />
              </div>
              <div class="min-w-0 flex-1 text-right">
                <div class="flex items-baseline justify-between gap-1">
                  <span class="duel-sub">{{ bossHp() }}/{{ bossMaxHp() }}</span>
                  <p class="duel-name truncate">{{ foe.name }}</p>
                </div>
                <div class="duel-bar">
                  <div
                    class="duel-bar-fill bar-energy hp-drain"
                    [class]="bossHpClasses()"
                    [style.width.%]="bossDefeated() ? 0 : bossPercent()"
                  ></div>
                </div>
                <p class="duel-sub mt-0.5 hidden sm:block">
                  {{ bossDefeated() ? 'DERROTADO' : 'VIDA' }}
                </p>
              </div>
            </div>

            <button
              type="button"
              class="duel-toggle shrink-0"
              (click)="toggleDuel()"
              [attr.aria-label]="duelCollapsed() ? 'Mostrar el duelo' : 'Ocultar el duelo'"
            >
              {{ duelCollapsed() ? '▾' : '▴' }}
            </button>
          </div>

          @if (!duelCollapsed()) {
            <div class="duel-log-row relative flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-3 py-1.5">
              <p class="duel-log min-w-0 flex-1 truncate">
                {{ bossDefeated() ? '🏆 ' + foe.defeat : battleLine() }}
              </p>
              <div class="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                <span class="duel-chip">💥 {{ correctIds().size }}/{{ totalChallenges() }}</span>
                <span class="duel-chip">🎯 {{ sessionAccuracy() }}%</span>
                @if (comboBest() > 0) {
                  <span class="duel-chip text-amber-200">🔥 x{{ comboBest() }}</span>
                }
                <span class="duel-chip">Fase {{ conquestPhase() }}/5</span>
                <span class="duel-chip" [class]="bossDefeated() ? 'text-emerald-200' : 'text-rose-200'">
                  {{ bossDefeated() ? '🏳️ Libre' : '💀 ' + bossPercent() + '%' }}
                </span>
              </div>
            </div>
          }
        </section>
      }

      @if (justCompleted()) {
        <div class="card pop-in mt-4 flex flex-wrap items-center justify-between gap-3 border-emerald-400 bg-emerald-50 p-5">
          <div>
            <p class="font-display text-lg font-extrabold text-emerald-800">🏆 ¡Nivel completado!</p>
            <p class="text-sm font-semibold text-emerald-700">
              @if (detail()?.nextLevelTitle; as nextTitle) {
                Siguiente parada: {{ nextTitle }}.
              } @else {
                El siguiente nivel ya está desbloqueado en el mapa.
              }
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            @if (detail()?.nextLevelId; as nextId) {
              <a [routerLink]="['/levels', nextId]" class="btn btn-sun">Siguiente nivel →</a>
            }
            <a routerLink="/dashboard" class="btn btn-primary">Seguir el camino →</a>
          </div>
        </div>
      }

      <div class="rise-stagger mt-6 space-y-5">
        @for (lesson of level.lessons; track lesson.id; let i = $index) {
          <article class="card hover-lift overflow-hidden">
            <div class="flex items-center gap-3 border-b-[3px] border-ink/10 bg-gradient-to-r from-indigo-50 to-white px-5 py-4">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink bg-white font-display text-sm font-extrabold">
                {{ i + 1 }}
              </span>
              <h2 class="text-lg">{{ lesson.title }}</h2>
            </div>

            <div class="p-5">
              <div class="markdown text-sm" [innerHTML]="lesson.contentMarkdown | markdown"></div>

              <div class="mt-5 space-y-3">
                @for (challenge of lesson.challenges; track challenge.id; let ci = $index) {
                  <div
                    class="hover-lift relative rounded-2xl border-[3px] p-4 transition"
                    [attr.data-challenge]="challenge.id"
                    [class]="challengeCardClasses(challenge.id)"
                  >
                    <div class="flex flex-wrap items-start justify-between gap-2">
                      <div class="min-w-0">
                        <span class="chip mb-2 bg-white text-brand">
                          {{ challengeTypeLabel(challenge.type) }}
                        </span>
                        <p class="font-bold leading-snug">{{ challenge.question }}</p>
                      </div>
                      @if (correctIds().has(challenge.id)) {
                        <span class="stamp chip shrink-0 border-2 border-emerald-400 bg-emerald-100 text-emerald-700">
                          ✅ ¡Superado!
                        </span>
                      } @else {
                        <span class="chip shrink-0 bg-white text-ink/45">Reto {{ i + 1 }}.{{ ci + 1 }}</span>
                      }
                    </div>

                    @if (challenge.type === 'multiple_choice') {
                      <div class="mt-3 grid gap-2 sm:grid-cols-2">
                        @for (option of challenge.optionsJson ?? []; track $index) {
                          <button
                            type="button"
                            class="flex items-center gap-2 rounded-xl border-[3px] px-3 py-2 text-left text-sm font-bold transition disabled:cursor-not-allowed"
                            [class]="optionClasses(challenge.id, $index)"
                            [disabled]="correctIds().has(challenge.id) || submitting() !== null"
                            (click)="chooseOption(challenge, $index)"
                          >
                            <span class="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/70 text-xs font-extrabold">
                              {{ optionLetter($index) }}
                            </span>
                            <span>{{ option }}</span>
                          </button>
                        }
                      </div>
                    } @else if (challenge.type === 'order_code') {
                      <div class="mt-3 space-y-2">
                        <div
                          class="min-h-12 rounded-xl border-[3px] border-dashed border-ink/20 bg-white/70 p-2 transition"
                          [class]="boardClasses(challenge.id)"
                          (dragover)="$event.preventDefault()"
                          (drop)="dropPiece(challenge)"
                        >
                          <div class="flex flex-col gap-1.5">
                            @for (index of orderFor(challenge.id); track index; let line = $index) {
                              <button
                                type="button"
                                class="flex items-center gap-2 rounded-lg border-2 border-white bg-white px-2 py-1.5 text-left font-mono text-xs font-bold text-ink/80 shadow-sm transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-default"
                                [disabled]="correctIds().has(challenge.id)"
                                (click)="removePiece(challenge.id, index)"
                              >
                                <span class="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-indigo-100 text-[10px] font-extrabold text-brand">
                                  {{ line + 1 }}
                                </span>
                                <code class="break-all">{{ challenge.optionsJson?.[index] }}</code>
                              </button>
                            } @empty {
                              <p class="px-1 py-1 text-xs font-semibold text-ink/40">
                                Arrastra aquí las piezas o tócalas en el orden correcto.
                              </p>
                            }
                          </div>
                        </div>

                        <div class="flex flex-wrap gap-2">
                          @for (index of poolFor(challenge); track index) {
                            <button
                              type="button"
                              draggable="true"
                              (dragstart)="dragPiece.set(index)"
                              (dragend)="dragPiece.set(null)"
                              (click)="pickPiece(challenge.id, index)"
                              class="cursor-grab rounded-xl border-[3px] border-ink/15 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-ink/75 transition hover:-translate-y-0.5 hover:border-brand/40 active:cursor-grabbing disabled:cursor-not-allowed"
                              [disabled]="correctIds().has(challenge.id)">
                              <code>{{ challenge.optionsJson?.[index] }}</code>
                            </button>
                          } @empty {
                            <p class="text-xs font-bold text-emerald-600">Todas las piezas están en el programa.</p>
                          }
                        </div>

                        <div class="flex flex-wrap gap-2">
                          <button
                            type="button"
                            class="btn btn-primary text-sm"
                            [disabled]="
                              correctIds().has(challenge.id) ||
                              submitting() !== null ||
                              orderFor(challenge.id).length !== (challenge.optionsJson?.length ?? 0)
                            "
                            (click)="submitOrder(challenge)"
                          >
                            @if (submitting() === challenge.id) {
                              <span class="animate-pulse">Comprobando…</span>
                            } @else {
                              Comprobar
                            }
                          </button>
                          <button
                            type="button"
                            class="btn btn-ghost text-sm"
                            [disabled]="correctIds().has(challenge.id) || !orderFor(challenge.id).length"
                            (click)="resetOrder(challenge.id)"
                          >
                            Reiniciar
                          </button>
                        </div>
                      </div>
                    } @else {
                      <div class="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          class="input font-mono text-sm"
                          [value]="selected()[challenge.id] ?? ''"
                          [disabled]="correctIds().has(challenge.id)"
                          placeholder="Escribe tu respuesta…"
                          (input)="onInput(challenge.id, $event)"
                          (keydown.enter)="submit(challenge)"
                        />
                        <button
                          type="button"
                          class="btn btn-primary shrink-0"
                          [disabled]="correctIds().has(challenge.id) || submitting() !== null || !selected()[challenge.id]"
                          (click)="submit(challenge)"
                        >
                          @if (submitting() === challenge.id) {
                            <span class="animate-pulse">Comprobando…</span>
                          } @else {
                            Comprobar
                          }
                        </button>
                      </div>
                    }

                    <div class="mt-2 flex items-center justify-end">
                      <button
                        type="button"
                        class="btn btn-ghost text-xs"
                        [disabled]="correctIds().has(challenge.id) || hints()[challenge.id] !== undefined || (auth.user()?.coins ?? 0) < hintCost"
                        (click)="buyHint(challenge)"
                      >
                        💡 Pista (-{{ hintCost }} 🪙)
                      </button>
                    </div>

                    @if (hints()[challenge.id]; as hint) {
                      <div class="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                        <p class="font-display font-extrabold">Pista</p>
                        <p class="mt-1 leading-snug">{{ hint }}</p>
                      </div>
                    }

                    @if (hintNotice(); as notice) {
                      <div class="mt-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900">
                        {{ notice }}
                      </div>
                    }

                    @if (feedback()[challenge.id]; as result) {
                      <div
                        class="pop-in mt-3 rounded-xl border-[3px] px-4 py-3 text-sm font-semibold"
                        [class]="
                          result.correct
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-rose-300 bg-rose-50 text-rose-800'
                        "
                      >
                        <p class="font-display font-extrabold">
                          {{ result.correct ? '🎉 ¡Correcto!' : '💡 Casi… inténtalo otra vez' }}
                        </p>
                        <p class="mt-1 leading-snug">{{ result.explanation }}</p>
                      </div>
                    }

                    @if (burst() === challenge.id) {
                      <app-spark-burst />
                    }
                  </div>
                }
              </div>
            </div>
          </article>
        }
      </div>

      @if (lab(); as labInfo) {
        <section class="card mt-6 overflow-hidden" id="lab">
          <div class="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-ink via-slate-800 to-indigo-950 p-4 text-white">
            <div class="flex items-center gap-3">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-[3px] border-white/30 bg-white/10 text-2xl">
                🧪
              </span>
              <div>
                <p class="text-[10px] font-extrabold uppercase tracking-widest text-white/50">
                  {{ labInfo.language.runner === 'validate' ? 'Laboratorio de proyecto' : 'Laboratorio ejecutable' }}
                </p>
                <h2 class="text-xl">{{ labInfo.title }}</h2>
              </div>
            </div>
            <div class="flex flex-wrap gap-2 text-xs font-extrabold">
              <span class="chip border-2 border-white/25 bg-white/10 text-white">
                {{ labInfo.language.icon }} {{ labInfo.language.name }}
              </span>
              <span class="chip border-2 border-amber-300/40 bg-amber-300/20 text-amber-100">
                +{{ labInfo.reward.xp }} XP · +{{ labInfo.reward.coins }} 🪙
              </span>
              @if (labCompleted()) {
                <span class="chip border-2 border-emerald-300/50 bg-emerald-400/20 text-emerald-100">✅ Completado</span>
              }
            </div>
          </div>

          <div class="p-5">
            <p class="rounded-2xl border-[3px] border-indigo-100 bg-indigo-50/70 p-3 text-sm font-semibold text-ink/75">
              🎯 {{ labInfo.instructions }}
            </p>

            <div class="mt-3 rounded-2xl border-[3px] border-sky-200 bg-sky-50 p-3 text-sm text-sky-950">
              <p class="font-display font-extrabold">💡 Cómo mostrar la respuesta</p>
              @if (labInfo.language.runner === 'csharp') {
                <p class="mt-1 font-semibold">
                  Usa <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">Console.WriteLine(...)</code>
                  dentro de <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">Main()</code>.
                  Une texto y números con <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">+</code>.
                </p>
                <pre class="mt-2 overflow-x-auto rounded-xl border border-sky-200 bg-white p-2 font-mono text-xs">Console.WriteLine("Hola " + nombre);</pre>
              } @else if (labInfo.language.runner === 'java') {
                <p class="mt-1 font-semibold">
                  Usa <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">System.out.println(...)</code>
                  dentro de <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">main</code>.
                  Une texto y números con <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">+</code>.
                </p>
                <pre class="mt-2 overflow-x-auto rounded-xl border border-sky-200 bg-white p-2 font-mono text-xs">System.out.println("Hola " + nombre);</pre>
              } @else if (labInfo.language.runner === 'validate') {
                <p class="mt-1 font-semibold">
                  Este laboratorio valida un archivo de proyecto. Debes incluir las anotaciones, imports,
                  etiquetas y la estructura que pide el ejemplo; no basta con escribir un comentario.
                </p>
                <p class="mt-1 text-xs font-semibold text-sky-800">
                  Pulsa <b>Ejecutar</b> para revisar las piezas que faltan y <b>Comprobar misión</b> cuando la validación sea correcta.
                </p>
              } @else {
                <p class="mt-1 font-semibold">
                  Usa <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs">print(...)</code>.
                  Puedes unir variables con texto usando una f-string: escribe la variable entre llaves dentro del texto.
                </p>
                <pre class="mt-2 overflow-x-auto rounded-xl border border-sky-200 bg-white p-2 font-mono text-xs">nombre = "Nova"
print("Hola " + nombre)</pre>
              }
              @if (labInfo.language.runner !== 'validate') {
                <p class="mt-2 text-xs font-bold text-sky-800">
                  Pulsa <b>Ejecutar</b> para probar sin enviar recompensa y <b>Comprobar misión</b> cuando aparezca exactamente la salida requerida.
                </p>
              }
            </div>

            <div class="mt-3 overflow-hidden rounded-2xl border-[3px] border-ink/20 bg-[#0f172a] shadow-inner">
              <div class="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
                <span class="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
                <span class="h-2.5 w-2.5 rounded-full bg-amber-300"></span>
                <span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                <span class="ml-2 font-mono text-[11px] font-bold text-white/40">
                  {{
                    labInfo.language.runner === 'csharp'
                      ? 'Program.cs'
                      : labInfo.language.runner === 'java'
                        ? 'Main.java'
                        : labInfo.language.runner === 'validate'
                          ? 'archivo del proyecto'
                          : 'main.py'
                  }}
                </span>
              </div>
              <textarea
                class="min-h-64 w-full resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-emerald-100 outline-none placeholder:text-white/25"
                spellcheck="false"
                [value]="labCode()"
                [disabled]="labRunning() || labChecking()"
                placeholder="Escribe tu código aquí…"
                (input)="onLabInput($event)"
              ></textarea>
            </div>

            <div class="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" class="btn btn-ghost text-sm" [disabled]="labRunning() || labChecking()" (click)="runLab()">
                @if (labRunning()) {
                  <span class="animate-pulse">Ejecutando…</span>
                } @else {
                  ▶️ Ejecutar
                }
              </button>
              <button type="button" class="btn btn-primary text-sm" [disabled]="labRunning() || labChecking()" (click)="checkLab()">
                @if (labChecking()) {
                  <span class="animate-pulse">Comprobando…</span>
                } @else {
                  ✅ Comprobar misión
                }
              </button>
              <button type="button" class="btn btn-ghost text-sm" [disabled]="labRunning() || labChecking()" (click)="resetLab()">
                ♻️ Reiniciar código
              </button>
              <span class="text-xs font-bold text-ink/40">
                {{
                  labInfo.language.runner === 'validate'
                    ? 'Se valida localmente contra la estructura del proyecto.'
                    : 'Se ejecuta en un entorno temporal y seguro.'
                }}
              </span>
            </div>

            @if (labNotice(); as note) {
              <div
                class="pop-in mt-3 rounded-2xl border-[3px] px-4 py-3 text-sm font-bold"
                [class]="
                  note.type === 'ok'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-rose-300 bg-rose-50 text-rose-800'
                "
              >
                {{ note.type === 'ok' ? '🎉' : '⚠️' }} {{ note.text }}
              </div>
            }

            @if (labOutput() !== null || labError()) {
              <div class="mt-3 overflow-hidden rounded-2xl border-[3px] border-ink/15 bg-[#0b1120]">
                <p class="border-b border-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/35">
                  Consola
                </p>
                <pre class="max-h-64 overflow-auto p-4 font-mono text-xs leading-relaxed text-sky-200">{{ labError() || labOutput() }}</pre>
              </div>
            }

            @if (labShowExpected()) {
              <div class="mt-3 rounded-2xl border-[3px] border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                <p class="font-display font-extrabold">Salida esperada</p>
                <pre class="mt-1 whitespace-pre-wrap font-mono text-xs">{{ labInfo.expectedOutput }}</pre>
              </div>
            }
          </div>
        </section>
      }

      @if (practiceSet(); as practice) {
        <div class="mt-6">
          <app-practice-game [practiceSet]="practice" />
        </div>
      }

      @if (celebrate()) {
        <app-confetti />
      }

      @if (hitFlash()) {
        <div class="hit-vignette"></div>
      }

      @if (comboActive() && streak() >= 2) {
        <div [class]="'combo-hud ' + comboHeat()">
          <span class="combo-flame text-base">{{ streak() >= 7 ? '🔥' : streak() >= 4 ? '⚡' : '✨' }}</span>
          <span class="font-display text-sm font-extrabold">Combo x{{ streak() }}</span>
          <span class="combo-multiplier">DMG x{{ comboMultiplier() }}</span>
          <span class="combo-track"><span class="combo-fill" [style.width.%]="comboLeft()"></span></span>
        </div>
      }

      @if (comboLost()) {
        <div
          class="pop-in fixed left-1/2 top-[120px] z-50 -translate-x-1/2 rounded-full border-[3px] border-white/20 bg-slate-900 px-4 py-1.5 font-display text-sm font-extrabold text-white shadow-[0_6px_0_rgba(0,0,0,0.35)]"
        >
          💔 Racha perdida · vuelve a encadenar
        </div>
      }

      @if (reward()) {
        <div
          class="pop-in fixed bottom-6 right-4 z-50 rounded-2xl border-[3px] border-ink bg-sun px-5 py-3 font-display text-base font-extrabold shadow-[0_6px_0_#d97706] sm:right-6"
        >
          {{ reward() }}
        </div>
      }

      @if (flight(); as fly) {
        <div
          class="fly-reward pointer-events-none fixed z-[60] -translate-x-1/2 rounded-full border-[3px] border-ink bg-white px-4 py-1.5 font-display text-sm font-extrabold text-brand shadow-[0_4px_0_rgba(36,26,74,0.2)]"
          [style.left.px]="fly.x"
          [style.top.px]="fly.y"
        >
          ✨ {{ fly.text }}
        </div>
      }

      @if (rankUp(); as rank) {
        <div class="fixed inset-0 z-[80] grid place-items-center bg-ink/60 p-4 backdrop-blur-sm">
          <div class="card pop-in w-full max-w-sm overflow-hidden text-center">
            <div class="bg-gradient-to-r from-brand to-candy p-4 text-white">
              <p class="text-xs font-extrabold uppercase tracking-widest text-white/70">¡Subiste de rango!</p>
              <h2 class="text-3xl">Rango {{ rank.rank }}</h2>
            </div>
            <div class="p-6">
              <app-avatar-figure
                [config]="auth.user()?.avatarConfig ?? null"
                class="jump mx-auto block h-32 w-32 rounded-full border-[4px] border-ink bg-indigo-100 p-1"
              />
              <p class="mt-4 font-display text-2xl font-extrabold text-brand">{{ rank.title }}</p>
              <p class="mt-1 text-sm font-semibold text-ink/55">Tu héroe es más fuerte. ¡Sigue así!</p>
              <button type="button" class="btn btn-sun mt-5 w-full" (click)="dismissRankUp()">
                ¡Seguir jugando!
              </button>
            </div>
          </div>
        </div>
        <app-confetti />
      }

      @if (victory(); as win) {
        <div class="victory-backdrop">
          <div class="victory-card">
            <div class="victory-banner">
              <p class="relative text-[10px] font-extrabold uppercase tracking-[0.32em] text-white/70">
                Región liberada
              </p>
              <div class="relative mt-2 flex items-center gap-4">
                <div [class]="'grade-badge shrink-0 ' + gradeClass(win.grade)">{{ win.grade }}</div>
                <div class="min-w-0">
                  <h2 class="text-2xl leading-tight">{{ win.levelTitle }}</h2>
                  <p class="mt-1 text-sm font-semibold text-white/80">{{ gradeLine(win.grade) }}</p>
                </div>
              </div>
            </div>

            <div class="p-5">
              <div class="grid grid-cols-4 gap-2">
                <div class="victory-stat">
                  <p class="victory-stat-value">{{ win.accuracy }}%</p>
                  <p class="victory-stat-label">Precisión</p>
                </div>
                <div class="victory-stat">
                  <p class="victory-stat-value">{{ formatTime(win.seconds) }}</p>
                  <p class="victory-stat-label">Tiempo</p>
                </div>
                <div class="victory-stat">
                  <p class="victory-stat-value">x{{ win.bestCombo }}</p>
                  <p class="victory-stat-label">Combo</p>
                </div>
                <div class="victory-stat">
                  <p class="victory-stat-value">{{ win.mistakes }}</p>
                  <p class="victory-stat-label">Fallos</p>
                </div>
              </div>

              <div class="mt-3 flex items-center justify-center gap-2 text-sm font-extrabold">
                <span class="chip border-2 border-amber-300 bg-amber-100 text-amber-800">+{{ win.xp }} XP</span>
                <span class="chip border-2 border-yellow-300 bg-yellow-50 text-yellow-800">+{{ win.coins }} 🪙</span>
              </div>

              @if (win.nextLevelId) {
                <a
                  [routerLink]="['/levels', win.nextLevelId]"
                  (click)="dismissVictory()"
                  class="btn btn-primary mt-4 w-full justify-between gap-2"
                >
                  <span>▶ Siguiente nivel</span>
                  <span class="max-w-[55%] truncate text-xs font-extrabold opacity-80">{{ win.nextLevelTitle }}</span>
                </a>
                <button type="button" class="btn btn-ghost mt-2 w-full text-sm" (click)="dismissVictory()">
                  Volver al mapa después
                </button>
              } @else {
                <a routerLink="/dashboard" (click)="dismissVictory()" class="btn btn-primary mt-4 w-full">
                  🏆 Volver al mapa
                </a>
                <button type="button" class="btn btn-ghost mt-2 w-full text-sm" (click)="dismissVictory()">
                  Quedarme aquí un rato
                </button>
              }
            </div>
          </div>
        </div>
        <app-confetti />
      }
    }
  `,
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

  private readonly companion = viewChild<HeroCompanion>('hero');
  readonly heroAvatar = computed(() => this.auth.user()?.avatar?.assetUrl ?? '/avatars/aprendiz.svg');
  readonly companionMessage = computed(() =>
    this.streak() >= 3 ? '🔥 ¡Estás en racha!' : '¡A por todas, héroe!',
  );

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
        this.correctIds.set(new Set(detail.correctChallengeIds));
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
          this.companion()?.react('cheer', '¡Laboratorio superado! 🧪');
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
          this.companion()?.react(result.levelCompleted ? 'cheer' : 'happy', this.praise());

          const foe = this.guardian();
          if (result.levelCompleted) {
            this.bossDefeated.set(true);
            this.battleLine.set(`🏆 ${foe?.defeat ?? 'El guardián cae.'} ¡Región liberada!`);
            this.sound.play('victory');
          } else {
            this.battleLine.set(`⚡ ${this.praise()} «${foe?.hurt ?? '¡Imposible!'}»`);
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
          this.loseCombo();
          this.counterAttack();
          this.markWrong(challenge.id);
          this.companion()?.react('sad', '💡 Casi… ¡inténtalo otra vez!');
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

  challengeCardClasses(challengeId: number): string {
    if (this.correctIds().has(challengeId)) return 'border-emerald-300 bg-emerald-50/60 ring-2 ring-emerald-100';
    if (this.wrongId() === challengeId) return 'shake border-rose-300 bg-rose-50/60';
    return 'border-ink/10 bg-indigo-50/40 hover:border-brand/30';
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
    if (this.correctIds().has(challengeId)) return 'border-emerald-300 bg-emerald-50/60';
    return this.dragPiece() !== null ? 'border-brand/60 bg-brand/5 ring-4 ring-brand/10' : '';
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
    const isCorrect = this.correctIds().has(challengeId);

    if (isCorrect) {
      return isSelected
        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
        : 'border-ink/10 bg-white/50 text-ink/40';
    }
    if (isSelected) return 'border-brand bg-white text-ink ring-4 ring-brand/15';
    return 'border-ink/10 bg-white/70 text-ink/75 hover:border-brand/40 hover:bg-white';
  }

  private showReward(text: string): void {
    if (this.rewardTimer) clearTimeout(this.rewardTimer);
    this.reward.set(text);
    this.rewardTimer = setTimeout(() => this.reward.set(''), 2800);
  }
}
