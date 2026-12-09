import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { GameService, errorMessage } from '../../core/game.service';
import {
  Journey,
  JourneyModule,
  Leaderboard,
  LevelStatus,
  LevelSummary,
  Mission,
} from '../../core/models';
import { SoundService } from '../../core/sound.service';
import { AvatarFigure } from '../../shared/avatar-figure';
import { buildCampaign, Campaign, RegionStatus } from '../../shared/campaign';
import { Confetti } from '../../shared/confetti';
import { GuardianArt } from '../../shared/guardian-art';
import { HeroCompanion } from '../../shared/hero-companion';
import { rankFor } from '../../shared/ranks';
import { XpBar } from '../../shared/xp-bar';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [XpBar, RouterLink, HeroCompanion, Confetti, AvatarFigure, GuardianArt],
  template: `
    @if (celebrate()) {
      <app-confetti />
    }

    @if (toast()) {
      <div
        class="pop-in fixed left-1/2 top-[120px] z-[80] -translate-x-1/2 rounded-2xl border-[3px] border-ink bg-sun px-5 py-2 font-display text-sm font-extrabold text-ink shadow-[0_5px_0_#d97706]"
      >
        {{ toast() }}
      </div>
    }

    @if (showCoach()) {
      <section class="card-rise relative mt-3 overflow-hidden rounded-2xl border border-cyan-300/30 bg-gradient-to-r from-cyan-500/15 via-brand/10 to-transparent p-4">
        <button
          type="button"
          class="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border border-white/20 bg-white/10 text-xs font-black text-white/70 transition hover:bg-white/20 hover:text-white"
          aria-label="Cerrar la guía rápida"
          (click)="dismissCoach()"
        >
          ✕
        </button>
        <p class="font-display text-sm font-extrabold text-cyan-100">🧭 Cómo se juega · 3 pasos</p>
        <div class="mt-2 grid gap-2 sm:grid-cols-3">
          <div class="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-indigo-100/80">
            <b class="text-white">1. Lee</b> la lección: es corta y te da el patrón.
          </div>
          <div class="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-indigo-100/80">
            <b class="text-white">2. Resuelve</b> los retos y mira cómo baja la vida del guardián.
          </div>
          <div class="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-indigo-100/80">
            <b class="text-white">3. Encadena</b> aciertos rápido para ganar el bonus de ritmo.
          </div>
        </div>
      </section>
    }

    @if (campaign(); as quest) {
      <section class="battle-arena card-rise mt-4 overflow-hidden rounded-[26px]">
        <div class="battle-grid relative p-5 sm:p-7">
          <span class="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-rose-500/25 blur-3xl"></span>
          <span class="pointer-events-none absolute -left-16 top-1/3 h-52 w-52 rounded-full bg-brand/30 blur-3xl"></span>

          <div class="relative flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="hud-stat text-[10px] uppercase tracking-[0.35em] text-cyan-300/80">
                Acto {{ quest.act.number }} · Campaña
              </p>
              <h1 class="mt-1 text-3xl text-white drop-shadow-[0_0_26px_rgba(167,139,250,0.55)] sm:text-4xl">
                {{ quest.act.name }}
              </h1>
            </div>
            <div class="flex flex-wrap gap-2">
              <span class="hud-pill text-cyan-100">🏰 {{ quest.conquered }}/{{ quest.total }} regiones</span>
              <span class="hud-pill text-amber-100">⚔️ Nv. {{ rankFor(user()?.xpTotal ?? 0) }}</span>
              <span class="hud-pill text-rose-100">🔥 {{ user()?.streakDays ?? 0 }} de racha</span>
            </div>
          </div>

          <p class="story-fade relative mt-3 max-w-3xl text-sm font-semibold text-indigo-100/75">
            {{ quest.act.intro }}
          </p>

          <div class="relative mt-4 flex flex-wrap gap-2">
            <span class="hud-pill border border-cyan-300/40 bg-cyan-500/10 text-cyan-100">Fase de conquista {{ quest.conquestPhase }}/5</span>
            <span class="hud-pill border border-amber-300/40 bg-amber-500/10 text-amber-100">
              {{ quest.finalBoss ? '⚠️ Último asedio a la Grieta' : '🛡️ Fractura activa' }}
            </span>
          </div>

          @if (quest.finalBoss) {
            <div class="story-fade relative mt-4 rounded-2xl border border-rose-300/50 bg-gradient-to-r from-rose-500/15 via-orange-500/10 to-amber-400/10 p-4 text-sm font-bold text-rose-50 shadow-[0_0_24px_-8px_rgba(251,113,133,0.95)]">
              🧨 Último asedio: la Grieta ya está rota y cada victoria suma al sello final del Reino del Código.
            </div>
          }

          <div class="relative mt-5 grid gap-4 lg:grid-cols-2">
            <div class="card-rise relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 sm:p-5" style="animation-delay: 0.08s">
              <div class="flex items-center gap-3">
                <div class="halo-ring relative shrink-0">
                  <span class="absolute inset-0 rounded-full bg-cyan-400/30 blur-lg"></span>
                  <app-avatar-figure
                    [config]="user()?.avatarConfig ?? null"
                    class="relative block h-16 w-16 rounded-full border-2 border-white/70 bg-white/90 p-1"
                  />
                </div>
                <div class="min-w-0">
                  <p class="hud-stat text-[10px] uppercase tracking-[0.28em] text-cyan-300/70">Misión actual</p>
                  <p class="truncate font-display text-lg font-extrabold text-white">{{ quest.region.title }}</p>
                  <p class="text-xs font-bold text-indigo-200/60">
                    Región {{ regionPosition(quest) }} de {{ quest.total }} · {{ quest.guardian.title }}
                  </p>
                </div>
              </div>

              <p class="mt-3 rounded-xl border-l-4 border-cyan-300/70 bg-cyan-400/10 p-3 text-sm font-semibold leading-relaxed text-cyan-50/90">
                🧙 {{ quest.mentorLine }}
              </p>

              <div class="mt-3 flex flex-wrap gap-2">
                <span class="hud-pill text-white">🎯 {{ user()?.stats?.levelsCompleted ?? 0 }}/{{ user()?.stats?.levelsTotal ?? 0 }} niveles</span>
                <span class="hud-pill text-white">💥 {{ user()?.stats?.challengesSolved ?? 0 }} golpes de lógica</span>
              </div>
            </div>

            <div class="card-rise relative overflow-hidden rounded-2xl border border-rose-400/30 bg-rose-950/25 p-4 sm:p-5" style="animation-delay: 0.16s">
              <span class="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-rose-500/25 blur-2xl"></span>
              <div class="relative flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="hud-stat text-[10px] uppercase tracking-[0.28em] text-rose-300/80">Guardián de la región</p>
                  <h2 class="mt-0.5 truncate text-xl text-white">{{ quest.guardian.name }}</h2>
                  <p class="text-xs font-bold text-rose-100/60">{{ quest.guardian.title }}</p>
                </div>
                <div class="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-rose-300/40 bg-rose-500/10">
                  <span class="boss-aura pointer-events-none absolute inset-1 rounded-full bg-rose-500/40 blur-md"></span>
                  <app-guardian-art [icon]="quest.guardian.icon" class="relative block h-14 w-14" />
                </div>
              </div>

              <div class="relative mt-3 flex items-center justify-between">
                <span class="hud-stat text-[10px] uppercase tracking-widest text-rose-200/70">Vida del guardián</span>
                <span class="hud-stat text-xs font-bold text-rose-100">{{ quest.bossPercent }}%</span>
              </div>
              <div class="relative mt-1 h-4 overflow-hidden rounded-full bg-black/55 p-[3px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)]">
                <div
                  class="bar-energy hp-drain h-full rounded-full bg-gradient-to-r from-rose-700 via-rose-500 to-amber-300 shadow-[0_0_16px_rgba(244,63,94,0.85)]"
                  [style.width.%]="quest.bossPercent"
                ></div>
              </div>
              <p class="relative mt-2 text-xs font-bold text-rose-100/70">{{ guardianState(quest) }}</p>

              @if (quest.nextLevelId) {
                <button type="button" class="btn btn-sun glow-pulse relative mt-3 w-full" (click)="openCampaignLevel()">
                  ⚔️ Retar al guardián
                </button>
              } @else {
                <span class="chip relative mt-3 w-full justify-center border-2 border-emerald-300/50 bg-emerald-400/15 text-emerald-100">
                  🏆 ¡Ruta conquistada!
                </span>
              }
            </div>
          </div>

          <div class="relative mt-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="hud-stat text-[10px] uppercase tracking-[0.28em] text-indigo-200/60">Mapa de conquista</p>
              <span class="text-[10px] font-extrabold uppercase tracking-widest text-indigo-200/40">
                Conquista cada región para sellar la Grieta
              </span>
            </div>
            <div class="rise-stagger mt-2 flex gap-2 overflow-x-auto pb-2">
              @for (region of quest.regions; track region.moduleId) {
                <div
                  class="hover-lift w-28 shrink-0 rounded-xl border p-2 text-center transition"
                  [class]="regionClasses(region)"
                >
                  @if (region.conquered) {
                    <span class="text-xl">🏳️</span>
                  } @else {
                    <app-guardian-art [icon]="region.guardian.icon" class="mx-auto block h-8 w-8" />
                  }
                  <p class="mt-1 truncate font-display text-[11px] font-extrabold">{{ region.title }}</p>
                  <p class="hud-stat text-[8px] uppercase tracking-wider opacity-70">{{ regionStatusLabel(region) }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      </section>
    }

    @if (user(); as hero) {
      <section class="card card-rise relative overflow-hidden p-5 sm:p-7" style="animation-delay: 0.22s">
        <div class="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-sun/30"></div>
        <div class="absolute -bottom-10 left-1/4 h-24 w-24 rounded-full bg-candy/20"></div>

        <div class="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div class="mx-auto shrink-0 sm:mx-0">
            <app-hero-companion
              [avatarUrl]="hero.avatar?.assetUrl ?? '/avatars/aprendiz.svg'"
              [config]="hero.avatarConfig ?? null"
              [badge]="'Nv. ' + rankFor(hero.xpTotal)"
              [message]="'¡Hola de nuevo, ' + hero.username + '!'"
              [hint]="false"
            />
          </div>

          <div class="min-w-0 flex-1">
            <p class="text-xs font-extrabold uppercase tracking-widest text-brand">¡Hola de nuevo!</p>
            <h1 class="truncate text-3xl">{{ hero.username }}</h1>

            @if (hero.path; as currentPath) {
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <span class="chip border-2 border-brand/25 bg-brand/10 text-brand">
                  {{ currentPath.icon }} {{ currentPath.title }}
                </span>
                <span class="chip border-2 border-orange-200 bg-orange-50 text-orange-700">
                  🔥 {{ hero.streakDays }} días de racha
                </span>
              </div>
            }

            <app-xp-bar [xp]="hero.xpTotal" class="mt-3 block" />

            <div class="mt-4 flex flex-wrap gap-2">
              <span class="chip border-2 border-amber-300 bg-amber-100 text-amber-800">🪙 {{ hero.coins }} monedas</span>
              <span class="chip border-2 border-mint/50 bg-emerald-50 text-emerald-700">
                ⭐ {{ hero.stats?.levelsCompleted ?? 0 }}/{{ hero.stats?.levelsTotal ?? 0 }} niveles
              </span>
              <span class="chip border-2 border-sky-200 bg-sky-50 text-sky-700">
                🎯 {{ hero.stats?.challengesSolved ?? 0 }} retos
              </span>
              <span class="chip border-2 border-violet-200 bg-violet-50 text-violet-700">
                🧪 {{ hero.stats?.labsCompleted ?? 0 }} labs
              </span>
              <a routerLink="/avatar-studio" class="chip border-2 border-candy/40 bg-pink-50 text-pink-700">🎨 Estudio de héroe</a>
              <a routerLink="/choose-path" class="chip border-2 border-ink/10 bg-white text-ink/60">🧭 Cambiar ruta</a>
            </div>

            @if (nextLevel(); as next) {
              <a
                [routerLink]="['/levels', next.id]"
                class="btn btn-sun glow-pulse mt-4 w-full justify-between gap-3 sm:w-auto"
              >
                <span>▶ Continuar aventura</span>
                <span class="text-xs font-extrabold opacity-70">Nivel {{ next.orderIndex + 1 }}</span>
              </a>
            } @else if (!loading()) {
              <span class="chip mt-4 border-2 border-emerald-300 bg-emerald-50 text-emerald-700">
                🏆 ¡Ruta completada!
              </span>
            }
          </div>
        </div>
      </section>
    }

    <section class="mt-6 grid gap-4 lg:grid-cols-3">
      <div class="card relative overflow-hidden border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-100 p-5">
        <div class="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-sun/30"></div>
        <p class="text-xs font-extrabold uppercase tracking-widest text-amber-700">Cofre diario</p>
        <div class="mt-2 flex items-center gap-3">
          <span class="chest-bounce text-5xl">🎁</span>
          <div>
            <p class="text-3xl font-extrabold text-orange-600">🔥 {{ user()?.streakDays ?? 0 }}</p>
            <p class="text-xs font-extrabold uppercase tracking-wide text-ink/45">días de racha</p>
          </div>
        </div>
        <p class="mt-3 text-sm font-semibold text-ink/60">
          Abre tu cofre cada día para ganar XP y monedas. La racha aumenta la recompensa.
        </p>
        @if (chestAvailable()) {
          <button type="button" class="btn btn-sun mt-3 w-full" [disabled]="claiming()" (click)="claimChest()">
            @if (claiming()) {
              <span class="animate-pulse">Abriendo…</span>
            } @else {
              Abrir cofre 🎁
            }
          </button>
        } @else {
          <span class="chip mt-3 border-2 border-emerald-300 bg-emerald-50 text-emerald-700">
            ✅ Ya lo abriste hoy · vuelve mañana
          </span>
        }
      </div>

      <div class="card p-5 lg:col-span-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-xl">🎯 Misiones de hoy</h2>
            <p class="text-xs font-extrabold uppercase tracking-widest text-ink/45">
              Recompensas extra cada día · {{ missionsDone() }}/{{ missionsTotal() }} completadas
            </p>
          </div>
          <span class="chip bg-indigo-100 text-brand">Se renuevan a medianoche</span>
        </div>

        <div class="mt-3 space-y-2">
          @for (mission of missions(); track mission.key) {
            <div class="rounded-2xl border-[3px] border-ink/10 bg-indigo-50/40 p-3">
              <div class="flex items-center gap-3">
                <span class="text-2xl">{{ mission.icon }}</span>
                <div class="min-w-0 flex-1">
                  <p class="font-display text-sm font-extrabold">{{ mission.title }}</p>
                  <p class="text-xs font-semibold text-ink/50">{{ mission.description }}</p>
                </div>
                @if (mission.claimed) {
                  <span class="chip shrink-0 bg-emerald-100 text-emerald-700">✅ Hecha</span>
                } @else if (mission.claimable) {
                  <button
                    type="button"
                    class="btn btn-sun shrink-0 px-3 py-1.5 text-xs"
                    [disabled]="claiming()"
                    (click)="claimMission(mission)"
                  >
                    Reclamar +{{ mission.xp }} XP
                  </button>
                } @else {
                  <span class="chip shrink-0 bg-white text-ink/50">
                    {{ mission.progress }}/{{ mission.target }}
                  </span>
                }
              </div>
              <div class="mt-2 h-2 overflow-hidden rounded-full border border-ink/10 bg-white">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-brand to-candy transition-all duration-500"
                  [style.width.%]="missionPercent(mission)"
                ></div>
              </div>
            </div>
          } @empty {
            <p class="py-6 text-center text-sm font-semibold text-ink/45">Cargando misiones…</p>
          }
        </div>
      </div>
    </section>

    <section class="card mt-4 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-xl">🏆 Salón de la fama</h2>
        @if (leaderboard()?.me; as me) {
          <span class="chip border-2 border-brand/25 bg-brand/10 text-brand">
            Tu puesto: #{{ me.rank }} · {{ me.xpTotal }} XP
          </span>
        }
      </div>
      <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        @for (row of leaderboard()?.top ?? []; track row.id; let i = $index) {
          <div
            class="rounded-2xl border-[3px] p-2 text-center"
            [class]="i < 3 ? 'border-amber-300 bg-amber-50' : 'border-ink/10 bg-indigo-50/50'"
          >
            <p class="text-lg">{{ medal(i) }}</p>
            <app-avatar-figure
              [config]="row.avatarConfig ?? null"
              class="mx-auto block h-10 w-10 rounded-full bg-white p-0.5"
            />
            <p class="mt-1 truncate font-display text-xs font-extrabold">{{ row.username }}</p>
            <p class="text-[11px] font-bold text-ink/45">{{ row.xpTotal }} XP</p>
          </div>
        } @empty {
          <p class="col-span-full py-4 text-center text-sm font-semibold text-ink/45">
            Aún no hay héroes en el ranking. ¡Sé el primero!
          </p>
        }
      </div>
    </section>

    <section class="mt-8">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 class="text-2xl text-white sm:text-3xl">Tu camino de aprendizaje</h2>
          <p class="text-sm font-semibold text-indigo-200/60">
            @if (journey()?.path; as currentPath) {
              {{ currentPath.title }} · completa retos para desbloquear el siguiente nivel.
            } @else {
              Completa retos para desbloquear el siguiente nivel.
            }
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          @if (journey()?.path; as currentPath) {
            <span class="chip border-2 border-ink/10 bg-white text-ink/60">
              {{ currentPath.language.icon }} {{ currentPath.language.name }}
            </span>
            @if (currentPath.architecture) {
              <span class="chip border-2 border-amber-200 bg-amber-50 text-amber-700">
                {{ currentPath.architecture === 'hexagonal' ? '🏰 Hexagonal' : '🧱 Clean' }}
              </span>
            }
          }
        </div>
      </div>

      @if (loading()) {
        <div class="mt-5 space-y-4">
          @for (item of [1, 2, 3]; track item) {
            <div class="card animate-pulse p-6">
              <div class="h-4 w-40 rounded-full bg-indigo-100"></div>
              <div class="mt-3 h-3 w-64 rounded-full bg-indigo-50"></div>
            </div>
          }
        </div>
      } @else if (error()) {
        <div class="card mt-5 p-6 text-center">
          <p class="font-bold text-rose-600">😵 {{ error() }}</p>
          <button type="button" class="btn btn-primary mt-4" (click)="load()">Reintentar</button>
        </div>
      } @else {
        @for (entry of modules(); track entry.id) {
          <div class="mt-6">
            <div class="card mb-5 p-5 text-white" [class]="moduleHeaderClasses(entry)">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-xs font-extrabold uppercase tracking-widest text-white/60">
                  {{ entry.kind === 'architecture' ? 'Módulo de arquitectura' : 'Módulo de lenguaje' }}
                </p>
                <span class="chip bg-white/15 text-white">{{ entry.levels.length }} niveles</span>
              </div>
              <h3 class="text-2xl">{{ entry.title }}</h3>
              <p class="mt-1 max-w-2xl text-sm font-semibold text-white/75">{{ entry.description }}</p>
            </div>

            @for (level of entry.levels; track level.id; let i = $index; let last = $last) {
              <div
                class="card-rise flex items-stretch gap-4"
                [style.animation-delay.ms]="i * 90"
                [class]="i % 2 === 1 ? 'sm:flex-row-reverse' : ''"
              >
                <div class="relative flex w-16 shrink-0 flex-col items-center">
                  <div class="relative">
                    <div
                      [class]="nodeClasses(level.status)"
                      class="grid h-16 w-16 shrink-0 place-items-center rounded-full border-[4px] text-2xl"
                    >
                      {{ nodeIcon(level.status) }}
                    </div>
                    @if (currentLevelId() === level.id) {
                      <app-avatar-figure
                        [config]="user()?.avatarConfig ?? null"
                        class="walk absolute -right-3 -top-4 block h-9 w-9 rounded-full border-2 border-white/80 bg-white p-0.5 shadow-[0_0_20px_-2px_rgba(124,58,237,0.9)]"
                      />
                    }
                  </div>
                  @if (!last) {
                    <div class="my-1 w-0 flex-1 border-l-[4px] border-dashed border-indigo-300/25"></div>
                  }
                </div>

                <button
                  type="button"
                  class="card group relative mb-5 flex-1 p-4 text-left transition sm:p-5"
                  [class]="levelCardClasses(level.status)"
                  [disabled]="level.status === 'locked'"
                  (click)="openLevel(level)"
                >
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="chip bg-indigo-100 text-brand">Nivel {{ level.orderIndex + 1 }}</span>
                    @if (level.status === 'completed') {
                      <span class="chip bg-emerald-100 text-emerald-700">✅ Completado</span>
                    } @else if (level.status === 'available') {
                      <span class="chip animate-pulse bg-amber-100 text-amber-800">🔥 Disponible</span>
                    } @else {
                      <span class="chip bg-slate-100 text-slate-500">🔒 Bloqueado</span>
                    }
                  </div>

                  <h4 class="mt-2 text-xl">{{ level.title }}</h4>
                  <p class="mt-1 line-clamp-2 text-sm font-semibold text-ink/55">{{ level.description }}</p>

                  <div class="mt-3 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                    <span class="chip bg-sky/15 text-sky-700">📚 {{ level.lessonsCount }} lecciones</span>
                    <span class="chip bg-amber-50 text-amber-700">+{{ level.xpReward }} XP</span>
                    <span class="chip bg-yellow-50 text-yellow-700">🪙 +{{ level.coinReward }}</span>
                  </div>

                  @if (level.status !== 'locked') {
                    <div class="mt-3 flex items-center gap-2">
                      <div class="h-2.5 flex-1 overflow-hidden rounded-full border border-ink/10 bg-indigo-50">
                        <div
                          class="h-full rounded-full bg-gradient-to-r from-mint to-emerald-400 transition-all duration-700"
                          [style.width.%]="levelPercent(level)"
                        ></div>
                      </div>
                      <span class="text-[11px] font-extrabold text-ink/45">
                        {{ level.score }}/{{ level.challengesCount }} retos
                      </span>
                    </div>
                  }

                  <div class="mt-3 flex items-center justify-end gap-1 font-display text-sm font-extrabold text-brand">
                    {{ ctaLabel(level.status) }}
                  </div>
                </button>
              </div>
            }
          </div>
        } @empty {
          <div class="card mt-5 p-8 text-center font-bold text-ink/50">
            Todavía no hay módulos publicados. Vuelve pronto. 🏗️
          </div>
        }
      }
    </section>

    @if (nextLevel(); as next) {
      <div class="next-dock lg:hidden">
        <div class="flex items-center gap-2.5">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/50 bg-amber-400/20 text-lg">
            ⚔️
          </span>
          <div class="min-w-0 flex-1">
            <p class="hud-stat text-[8px] uppercase tracking-[0.24em] text-cyan-200/70">Siguiente jugada</p>
            <p class="truncate font-display text-sm font-extrabold">{{ next.title }}</p>
          </div>
          <a [routerLink]="['/levels', next.id]" class="btn btn-sun shrink-0 px-3.5 py-2 text-sm">Jugar →</a>
        </div>
      </div>
    }
  `,
})
export class DashboardPage implements OnInit, OnDestroy {
  private readonly game = inject(GameService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);

  readonly user = this.auth.user;
  readonly journey = signal<Journey | null>(null);
  readonly missions = signal<Mission[]>([]);
  readonly leaderboard = signal<Leaderboard | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly claiming = signal(false);
  readonly chestAvailable = signal(true);
  readonly celebrate = signal(false);
  readonly toast = signal('');
  readonly showCoach = signal(localStorage.getItem('codequest_coach') !== 'off');
  protected readonly rankFor = rankFor;

  private toastTimer?: ReturnType<typeof setTimeout>;
  private celebrateTimer?: ReturnType<typeof setTimeout>;

  readonly modules = computed<JourneyModule[]>(() => this.journey()?.modules ?? []);

  readonly missionsDone = computed(() => this.missions().filter((mission) => mission.claimed).length);
  readonly missionsTotal = computed(() => this.missions().length);

  readonly nextLevel = computed<LevelSummary | null>(
    () => this.modules().flatMap((entry) => entry.levels).find((level) => level.status === 'available') ?? null,
  );

  readonly currentLevelId = computed<number | null>(() => {
    const levels = this.modules().flatMap((entry) => entry.levels);
    const current = levels.find((level) => level.status === 'available');
    if (current) return current.id;
    return [...levels].reverse().find((level) => level.status === 'completed')?.id ?? null;
  });

  readonly campaign = computed<Campaign | null>(() => buildCampaign(this.modules()));

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.auth.refresh().subscribe({
      next: (user) => {
        this.chestAvailable.set(user.chestAvailable ?? true);
        if (!user.pathId) {
          this.loading.set(false);
          this.router.navigate(['/choose-path']);
          return;
        }
        this.loadJourney(user.pathId);
        this.loadExtras();
      },
      error: (error) => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  loadJourney(pathId: number): void {
    this.game.getJourney(pathId).subscribe({
      next: (journey) => {
        this.journey.set(journey);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  loadExtras(): void {
    forkJoin([this.game.getMissions(), this.game.getLeaderboard()]).subscribe({
      next: ([missions, leaderboard]) => {
        this.missions.set(missions);
        this.leaderboard.set(leaderboard);
      },
      error: () => undefined,
    });
  }

  claimChest(): void {
    if (this.claiming()) return;
    this.claiming.set(true);
    this.game.claimDailyChest().subscribe({
      next: (result) => {
        this.claiming.set(false);
        this.chestAvailable.set(false);
        this.sound.play('coin');
        this.flash();
        this.showToast(`🎁 +${result.reward.xp} XP · +${result.reward.coins} 🪙 · Racha ${result.reward.streak}`);
        this.auth.refresh().subscribe({ error: () => undefined });
        this.loadExtras();
      },
      error: (error) => {
        this.claiming.set(false);
        this.showToast(errorMessage(error));
      },
    });
  }

  claimMission(mission: Mission): void {
    if (this.claiming()) return;
    this.claiming.set(true);
    this.game.claimMission(mission.key).subscribe({
      next: (result) => {
        this.claiming.set(false);
        this.missions.update((list) =>
          list.map((item) => (item.key === mission.key ? result.mission : item)),
        );
        this.sound.play('coin');
        this.flash();
        this.showToast(`✅ ${mission.title} · +${result.reward.xp} XP · +${result.reward.coins} 🪙`);
        this.auth.refresh().subscribe({ error: () => undefined });
        this.game.getLeaderboard().subscribe((leaderboard) => this.leaderboard.set(leaderboard));
      },
      error: (error) => {
        this.claiming.set(false);
        this.showToast(errorMessage(error));
      },
    });
  }

  missionPercent(mission: Mission): number {
    return mission.target ? (mission.progress / mission.target) * 100 : 0;
  }

  medal(index: number): string {
    return ['🥇', '🥈', '🥉'][index] ?? String(index + 1);
  }

  openLevel(level: LevelSummary): void {
    if (level.status !== 'locked') this.router.navigate(['/levels', level.id]);
  }

  openCampaignLevel(): void {
    const next = this.campaign()?.nextLevelId;
    if (next) this.router.navigate(['/levels', next]);
  }

  dismissCoach(): void {
    this.showCoach.set(false);
    localStorage.setItem('codequest_coach', 'off');
  }

  regionPosition(quest: Campaign): number {
    return quest.regions.findIndex((region) => region.moduleId === quest.region.moduleId) + 1;
  }

  guardianState(quest: Campaign): string {
    if (quest.finalBoss) return '🧨 Último asedio: la Grieta ha abierto la última brecha del reino.';
    if (quest.region.conquered || quest.bossPercent === 0) return '✅ Región liberada. La Grieta retrocede.';
    if (quest.bossPercent <= 33) return '💀 Al borde de la derrota. ¡Un último golpe de lógica!';
    if (quest.bossPercent <= 66) return '⚠️ Debilitado: sigue resolviendo retos para vencerlo.';
    return '🛡️ A plena potencia. Cada reto correcto le quita vida.';
  }

  regionClasses(region: RegionStatus): string {
    if (region.conquered) return 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100';
    if (region.current) {
      return 'border-amber-300/70 bg-amber-300/15 text-amber-50 shadow-[0_0_22px_-6px_rgba(251,191,36,0.9)]';
    }
    if (region.available) return 'border-white/15 bg-white/5 text-indigo-100/80';
    return 'border-white/10 bg-black/25 text-indigo-200/40';
  }

  regionStatusLabel(region: RegionStatus): string {
    if (region.conquered) return 'Liberada';
    if (region.current) return 'En combate';
    if (region.available) return 'Disponible';
    return 'Sellada';
  }

  levelPercent(level: LevelSummary): number {
    return level.challengesCount ? (level.score / level.challengesCount) * 100 : 0;
  }

  moduleHeaderClasses(entry: JourneyModule): string {
    return entry.kind === 'architecture'
      ? 'border-white/20 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 shadow-[0_0_46px_-18px_rgba(251,146,60,0.95)]'
      : 'border-white/15 bg-gradient-to-r from-brand via-indigo-600 to-sky shadow-[0_0_48px_-18px_rgba(124,58,237,0.95)]';
  }

  levelCardClasses(status: LevelStatus): string {
    if (status === 'locked') return 'bg-slate-100 text-ink/60 saturate-50';
    if (status === 'available') return 'glow-pulse hover:-translate-y-1 hover:shadow-[0_12px_0_rgba(36,26,74,0.12)]';
    return 'hover:-translate-y-1 hover:shadow-[0_12px_0_rgba(36,26,74,0.12)]';
  }

  nodeIcon(status: LevelStatus): string {
    return status === 'completed' ? '⭐' : status === 'available' ? '▶️' : '🔒';
  }

  nodeClasses(status: LevelStatus): string {
    if (status === 'completed') {
      return 'border-white/70 bg-gradient-to-br from-mint to-emerald-400 shadow-[0_0_34px_-4px_rgba(52,211,153,0.95),inset_0_1px_0_rgba(255,255,255,0.6)]';
    }
    if (status === 'available') {
      return 'bob border-white/80 bg-gradient-to-br from-sun to-amber-400 shadow-[0_0_38px_-2px_rgba(251,191,36,0.95),inset_0_1px_0_rgba(255,255,255,0.7)]';
    }
    return 'border-white/15 bg-slate-700/70 saturate-0';
  }

  ctaLabel(status: LevelStatus): string {
    return status === 'locked' ? '🔒 Bloqueado' : status === 'completed' ? 'Repasar →' : '¡Jugar! →';
  }

  private flash(): void {
    this.celebrate.set(false);
    this.celebrateTimer = setTimeout(() => {
      this.celebrate.set(true);
      this.celebrateTimer = setTimeout(() => this.celebrate.set(false), 1800);
    }, 10);
  }

  private showToast(message: string): void {
    this.toast.set(message);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(''), 3200);
  }
}
