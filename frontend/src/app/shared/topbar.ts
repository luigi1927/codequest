import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { SoundService } from '../core/sound.service';
import { AvatarFigure } from './avatar-figure';
import { XP_PER_RANK } from './ranks';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AvatarFigure],
  template: `
    <header
      class="sticky top-0 z-40 border-b border-white/10 bg-[#070b20]/80 backdrop-blur-xl"
    >
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <a routerLink="/dashboard" class="group flex items-center gap-2.5">
          <span
            class="icon-bob relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand via-indigo-500 to-sky text-xl text-white ring-1 ring-white/25 transition duration-200 group-hover:scale-105 group-hover:shadow-[0_0_28px_-2px_rgba(124,58,237,0.95)]"
            >⚔️</span
          >
          <span class="font-display text-xl font-extrabold leading-none text-white">
            Code<span class="neon-text">Quest</span>
          </span>
        </a>

        <nav
          class="order-3 flex w-full items-center justify-center gap-1 sm:order-none sm:ml-5 sm:w-auto sm:justify-start"
        >
          @for (link of links; track link.path) {
            <a
              [routerLink]="link.path"
              routerLinkActive="nav-active"
              [routerLinkActiveOptions]="{ exact: link.path === '/dashboard' }"
              class="nav-link"
            >
              {{ link.icon }} {{ link.label }}
            </a>
          }
        </nav>

        <div class="ml-auto flex items-center gap-2">
          <span class="hud-pill hidden bg-orange-500/10 text-orange-200 ring-1 ring-orange-400/30 sm:inline-flex">
            <span class="streak-flame">🔥</span>
            <b class="font-hud text-[11px]">{{ user()?.streakDays ?? 0 }}</b>
          </span>
          <span class="hud-pill hidden bg-violet-500/15 text-violet-200 ring-1 ring-violet-400/30 md:inline-flex">
            ✨ <b class="font-hud text-[11px]">{{ user()?.xpTotal ?? 0 }}</b> XP
          </span>
          <span
            class="hud-pill bg-amber-400/15 text-amber-200 ring-1 ring-amber-300/30"
            [class]="coinPulse() ? 'coin-pop' : ''"
          >
            🪙 <b class="font-hud text-[11px]">{{ user()?.coins ?? 0 }}</b>
          </span>
          <a
            routerLink="/profile"
            class="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 py-0.5 pl-1 pr-1 transition hover:bg-white/10 hover:shadow-[0_0_22px_-6px_rgba(124,58,237,0.95)] sm:pr-3"
          >
            <app-avatar-figure
              [config]="user()?.avatarConfig ?? null"
              class="block h-8 w-8 rounded-full bg-indigo-500/30 ring-1 ring-white/30"
            />
            <span class="hidden max-w-24 truncate font-display text-sm font-bold text-white sm:block">{{
              user()?.username
            }}</span>
          </a>
          <button
            type="button"
            (click)="sound.toggle()"
            class="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-lg text-indigo-100/80 transition hover:bg-white/10 hover:text-white"
            [title]="sound.enabled() ? 'Silenciar sonidos' : 'Activar sonidos'"
            [attr.aria-label]="sound.enabled() ? 'Silenciar sonidos' : 'Activar sonidos'"
          >
            {{ sound.enabled() ? '🔊' : '🔇' }}
          </button>
          <button
            type="button"
            (click)="logout()"
            class="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-lg text-indigo-100/80 transition hover:bg-rose-500/20 hover:text-rose-200"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            🚪
          </button>
        </div>
      </div>

      <!-- Barra fina de progreso de rango, estilo HUD. -->
      <div class="absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
        <div
          class="bar-energy h-full bg-gradient-to-r from-sky via-brand to-candy shadow-[0_0_10px_rgba(124,58,237,0.9)] transition-all duration-700"
          [style.width.%]="xpPercent()"
        ></div>
      </div>
    </header>
  `,
})
export class Topbar {
  private readonly auth = inject(AuthService);
  readonly sound = inject(SoundService);

  readonly user = this.auth.user;
  readonly coinPulse = signal(false);
  private lastCoins: number | null = null;
  private coinTimer?: ReturnType<typeof setTimeout>;

  readonly xpPercent = computed(
    () => (((this.user()?.xpTotal ?? 0) % XP_PER_RANK) / XP_PER_RANK) * 100,
  );

  constructor() {
    // Pequeño rebote del contador cada vez que cambian las monedas.
    effect(() => {
      const coins = this.user()?.coins ?? 0;
      if (this.lastCoins !== null && coins !== this.lastCoins) {
        this.coinPulse.set(true);
        if (this.coinTimer) clearTimeout(this.coinTimer);
        this.coinTimer = setTimeout(() => this.coinPulse.set(false), 800);
      }
      this.lastCoins = coins;
    });
  }

  readonly links = [
    { path: '/dashboard', label: 'Mapa', icon: '🗺️' },
    { path: '/choose-path', label: 'Ruta', icon: '🧭' },
    { path: '/avatar-studio', label: 'Estudio', icon: '🎨' },
    { path: '/profile', label: 'Perfil', icon: '🧙' },
  ];

  logout(): void {
    this.auth.logout();
  }
}
