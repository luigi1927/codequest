import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { LevelStatus, User } from '../../core/models';
import { ACHIEVEMENTS, Achievement } from '../../shared/achievements';
import { HeroCompanion } from '../../shared/hero-companion';
import { rankFor, rankTitle } from '../../shared/ranks';
import { XpBar } from '../../shared/xp-bar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [XpBar, RouterLink, HeroCompanion],
  template: `
    @if (user(); as hero) {
      <section class="card card-rise overflow-hidden">
        <div class="gradient-flow relative h-24 overflow-hidden bg-gradient-to-r from-brand via-indigo-500 to-sky">
          <span class="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/30 blur-2xl"></span>
          <span class="pointer-events-none absolute -bottom-12 left-1/4 h-28 w-28 rounded-full bg-cyan-200/30 blur-2xl"></span>
          <span
            class="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:26px_26px] opacity-40"
          ></span>
        </div>
        <div class="-mt-14 px-5 pb-6 sm:px-7">
          <div class="flex flex-col items-center gap-4 sm:flex-row sm:items-end">
            <app-hero-companion
              size="lg"
              [avatarUrl]="hero.avatar?.assetUrl ?? '/avatars/aprendiz.svg'"
              [config]="hero.avatarConfig ?? null"
              [badge]="'Rango ' + rank(hero.xpTotal)"
              [message]="'¡Hola, ' + hero.username + '!'"
              [hint]="false"
              [showBubble]="false"
            />
            <div class="flex-1 text-center sm:pb-1 sm:text-left">
              <h1 class="text-3xl">{{ hero.username }}</h1>
              <p class="text-sm font-semibold text-ink/50">{{ hero.email }}</p>
              <div class="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span class="chip bg-indigo-100 text-brand">🏅 {{ rank(hero.xpTotal) }} · {{ rankName(hero.xpTotal) }}</span>
                <span class="chip bg-amber-100 text-amber-800">🪙 {{ hero.coins }}</span>
                <span class="chip bg-emerald-100 text-emerald-700">🧙 {{ hero.avatar?.name ?? 'Sin avatar' }}</span>
                @if (hero.path) {
                  <span class="chip bg-sky-100 text-sky-800">🧭 {{ hero.path.title }}</span>
                }
              </div>
            </div>
            <div class="flex flex-wrap justify-center gap-2 sm:justify-end sm:pb-1">
              <a routerLink="/choose-path" class="btn btn-sun text-sm">Cambiar ruta</a>
              <a routerLink="/avatar-studio" class="btn btn-primary text-sm">🎨 Estudio de héroe</a>
              <button type="button" class="btn btn-ghost text-sm" (click)="logout()">Salir</button>
            </div>
          </div>

          <div class="mt-6 rounded-2xl border-[3px] border-ink/10 bg-indigo-50/60 p-4">
            <app-xp-bar [xp]="hero.xpTotal" />
          </div>

          <div class="rise-stagger mt-5 grid grid-cols-2 gap-3 lg:grid-cols-6">
            <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-4 text-center">
              <p class="text-2xl font-extrabold text-brand">{{ hero.xpTotal }}</p>
              <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">XP total</p>
            </div>
            <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-4 text-center">
              <p class="text-2xl font-extrabold text-amber-600">{{ hero.coins }}</p>
              <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">Monedas</p>
            </div>
            <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-4 text-center">
              <p class="text-2xl font-extrabold text-emerald-600">
                {{ hero.stats?.levelsCompleted ?? 0 }}/{{ hero.stats?.levelsTotal ?? 0 }}
              </p>
              <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">Niveles</p>
            </div>
            <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-4 text-center">
              <p class="text-2xl font-extrabold text-sky-600">{{ hero.stats?.challengesSolved ?? 0 }}</p>
              <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">Retos</p>
            </div>
            <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-4 text-center">
              <p class="text-2xl font-extrabold text-purple-600">{{ hero.stats?.labsCompleted ?? 0 }}</p>
              <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">Labs</p>
            </div>
            <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-4 text-center">
              <p class="text-2xl font-extrabold text-orange-600">🔥 {{ hero.streakDays }}</p>
              <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">Racha</p>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[3px] border-brand/20 bg-brand/5 p-4">
            <div>
              <p class="text-xs font-extrabold uppercase tracking-widest text-brand">Ruta actual</p>
              <p class="font-display text-lg font-extrabold">
                {{ hero.path?.title ?? 'Todavía no elegiste una ruta' }}
              </p>
              @if (hero.path; as currentPath) {
                <p class="text-xs font-semibold text-ink/50">
                  {{ currentPath.language.icon }} {{ currentPath.language.name }}
                  @if (currentPath.architecture) {
                    · {{ currentPath.architecture === 'hexagonal' ? 'Arquitectura Hexagonal' : 'Clean Architecture' }}
                  } @else {
                    · solo lenguaje
                  }
                </p>
              }
            </div>
            <a routerLink="/choose-path" class="btn btn-primary text-sm">
              {{ hero.path ? 'Explorar otras rutas' : 'Elegir mi ruta' }} →
            </a>
          </div>

          <div class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[3px] border-amber-300 bg-amber-50 p-4">
            <div class="min-w-0">
              <p class="text-xs font-extrabold uppercase tracking-widest text-amber-700">Clave de recuperación</p>
              <p class="font-mono text-lg font-extrabold tracking-wider text-ink">
                {{ hero.recoveryKey ?? 'No disponible' }}
              </p>
              <p class="text-xs font-semibold text-ink/50">
                Guárdala en un lugar seguro. Te permite recuperar tu cuenta sin email.
              </p>
            </div>
            <button
              type="button"
              class="btn btn-sun text-sm"
              [disabled]="!hero.recoveryKey"
              (click)="copyRecoveryKey(hero.recoveryKey)"
            >
              {{ copied() ? '✅ Copiada' : '📋 Copiar clave' }}
            </button>
          </div>
        </div>
      </section>

      <section class="mt-6">
        <div class="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 class="text-2xl text-white sm:text-3xl">🏅 Logros</h2>
            <p class="text-sm font-semibold text-indigo-200/60">Desbloquea insignias mientras juegas.</p>
          </div>
          <span class="chip bg-amber-100 text-amber-800">
            {{ unlockedCount(hero) }}/{{ achievements.length }} desbloqueados
          </span>
        </div>
        <div class="rise-stagger mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          @for (achievement of achievements; track achievement.id) {
            <div
              class="hover-lift flex items-start gap-3 rounded-2xl border-[3px] p-4 transition"
              [class]="isUnlocked(achievement, hero) ? 'border-amber-300 bg-amber-50' : 'border-ink/10 bg-slate-100 text-ink/55'"
            >
              <span class="text-3xl">{{ achievement.icon }}</span>
              <div class="min-w-0 flex-1">
                <p class="font-display font-extrabold leading-tight">{{ achievement.title }}</p>
                <p class="text-xs font-semibold text-ink/50">{{ achievement.description }}</p>
              </div>
              <span class="text-lg">{{ isUnlocked(achievement, hero) ? '✅' : '🔒' }}</span>
            </div>
          }
        </div>
      </section>

      <section class="mt-6">
        <h2 class="text-2xl text-white sm:text-3xl">🗺️ Mi progreso</h2>
        <p class="text-sm font-semibold text-indigo-200/60">Cada nivel completa desbloquea el siguiente.</p>

        <div class="card mt-3 divide-y-[3px] divide-ink/5">
          @for (item of hero.progress ?? []; track item.levelId) {
            <div class="flex flex-wrap items-center gap-3 px-5 py-4 transition hover:bg-indigo-50/60">
              <span
                class="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-[3px] text-lg"
                [class]="statusBox(item.status)"
              >
                {{ statusIcon(item.status) }}
              </span>
              <div class="min-w-0 flex-1">
                <p class="font-display font-extrabold leading-tight">{{ item.levelTitle }}</p>
                <p class="text-xs font-semibold text-ink/45">{{ item.moduleTitle }}</p>
              </div>
              <span class="chip" [class]="statusChip(item.status)">{{ statusLabel(item.status) }}</span>
            </div>
          } @empty {
            <p class="px-5 py-8 text-center font-semibold text-ink/45">Todavía no hay progreso registrado.</p>
          }
        </div>
      </section>
    } @else {
      <div class="card animate-pulse p-8">
        <div class="mx-auto h-24 w-24 rounded-full bg-indigo-100"></div>
        <div class="mx-auto mt-4 h-4 w-40 rounded-full bg-indigo-100"></div>
      </div>
    }
  `,
})
export class ProfilePage implements OnInit {
  private readonly auth = inject(AuthService);
  readonly user = this.auth.user;
  readonly achievements = ACHIEVEMENTS;
  readonly copied = signal(false);

  ngOnInit(): void {
    this.auth.refresh().subscribe({ error: () => undefined });
  }

  rank(xp: number): number {
    return rankFor(xp);
  }

  async copyRecoveryKey(key: string | null | undefined): Promise<void> {
    if (!key) return;

    try {
      await navigator.clipboard.writeText(key);
    } catch {
      const input = document.createElement('textarea');
      input.value = key;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }

    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  rankName(xp: number): string {
    return rankTitle(rankFor(xp));
  }

  isUnlocked(achievement: Achievement, user: User): boolean {
    return achievement.unlocked(user);
  }

  unlockedCount(user: User): number {
    return this.achievements.filter((achievement) => achievement.unlocked(user)).length;
  }

  logout(): void {
    this.auth.logout();
  }

  statusIcon(status: LevelStatus): string {
    return status === 'completed' ? '⭐' : status === 'available' ? '▶️' : '🔒';
  }

  statusLabel(status: LevelStatus): string {
    return status === 'completed' ? 'Completado' : status === 'available' ? 'Disponible' : 'Bloqueado';
  }

  statusBox(status: LevelStatus): string {
    if (status === 'completed') return 'border-emerald-300 bg-emerald-50';
    if (status === 'available') return 'border-amber-300 bg-amber-50';
    return 'border-ink/10 bg-slate-100';
  }

  statusChip(status: LevelStatus): string {
    if (status === 'completed') return 'bg-emerald-100 text-emerald-700';
    if (status === 'available') return 'bg-amber-100 text-amber-800';
    return 'bg-slate-100 text-slate-500';
  }
}
