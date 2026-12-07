import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { GameService, errorMessage } from '../../core/game.service';
import { LearningPath } from '../../core/models';
import { SoundService } from '../../core/sound.service';
import { Confetti } from '../../shared/confetti';
import { HeroCompanion } from '../../shared/hero-companion';

interface PathGroup {
  language: LearningPath['language'];
  paths: LearningPath[];
}

@Component({
  selector: 'app-choose-path',
  standalone: true,
  imports: [RouterLink, HeroCompanion, Confetti],
  template: `
    @if (celebrate()) {
      <app-confetti />
    }

    <section class="card relative overflow-hidden p-5 sm:p-7">
      <div class="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-candy/25"></div>
      <div class="absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-sky/25"></div>

      <div class="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <app-hero-companion
          avatarUrl="/avatars/mago.svg"
          [config]="user()?.avatarConfig ?? null"
          message="¡Elige tu próxima aventura!"
          [hint]="false"
        />
        <div class="flex-1">
          <p class="text-xs font-extrabold uppercase tracking-widest text-brand">Paso 1 · Tu destino</p>
          <h1 class="text-3xl sm:text-4xl">¿Qué quieres aprender, héroe?</h1>
          <p class="mt-1 max-w-2xl text-sm font-semibold text-ink/60">
            Elige un lenguaje y, si quieres, súmale una arquitectura. Cada combinación es una ruta
            distinta con su propio mapa de niveles.
          </p>
          @if (user()?.path; as current) {
            <div class="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span class="chip border-2 border-emerald-300 bg-emerald-50 text-emerald-700">
                ✅ Ruta actual: {{ current.title }}
              </span>
              <a routerLink="/dashboard" class="chip border-2 border-brand/30 bg-brand/10 text-brand">
                Volver al mapa →
              </a>
            </div>
          }
        </div>
      </div>
    </section>

    @if (loading()) {
      <div class="mt-6 grid gap-4 sm:grid-cols-2">
        @for (item of [1, 2, 3, 4]; track item) {
          <div class="card animate-pulse p-6">
            <div class="h-5 w-40 rounded-full bg-indigo-100"></div>
            <div class="mt-3 h-3 w-56 rounded-full bg-indigo-50"></div>
            <div class="mt-6 h-10 rounded-2xl bg-indigo-50"></div>
          </div>
        }
      </div>
    } @else if (error()) {
      <div class="card mt-6 p-8 text-center">
        <p class="text-4xl">🧭</p>
        <p class="mt-2 font-bold text-rose-600">{{ error() }}</p>
        <button type="button" class="btn btn-primary mt-4" (click)="load()">Reintentar</button>
      </div>
    } @else {
      @for (group of groups(); track group.language.id) {
        <section class="mt-8">
          <div class="flex items-center gap-3">
            <span
              class="icon-bob grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-white/20 to-white/5 text-xl ring-1 ring-white/20 shadow-[0_0_24px_-8px_rgba(124,58,237,0.9)] backdrop-blur"
            >
              {{ group.language.icon }}
            </span>
            <div>
              <h2 class="text-2xl text-white sm:text-3xl">{{ group.language.name }}</h2>
              <p class="text-xs font-extrabold uppercase tracking-widest text-indigo-200/50">
                {{ group.paths.length }} rutas disponibles
              </p>
            </div>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            @for (path of group.paths; track path.id; let i = $index) {
              <button
                type="button"
                class="card card-rise group relative overflow-hidden p-5 text-left transition hover:-translate-y-1 hover:shadow-[0_12px_0_rgba(36,26,74,0.14)] disabled:cursor-wait"
                [style.animation-delay.ms]="i * 70"
                [class]="cardClasses(path)"
                [disabled]="selecting() !== null"
                (click)="selectPath(path)"
              >
                <div class="flex items-start justify-between gap-3">
                  <span class="inline-block text-4xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110">{{ path.icon }}</span>
                  <span class="chip" [class]="architectureChip(path)">
                    {{ architectureLabel(path) }}
                  </span>
                </div>
                <h3 class="mt-3 text-xl">{{ path.title }}</h3>
                <p class="mt-1 text-sm font-semibold text-ink/60">{{ path.description }}</p>

                <div class="mt-4 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span class="chip bg-indigo-100 text-brand">📚 {{ path.modulesCount }} módulos</span>
                  <span class="chip bg-sky/15 text-sky-700">🗺️ {{ path.levelsCount }} niveles</span>
                </div>

                <div class="mt-4 flex items-center justify-between gap-2">
                  <span class="font-display text-sm font-extrabold text-brand">
                    @if (selecting() === path.id) {
                      Abriendo portal…
                    } @else if (user()?.pathId === path.id) {
                      ✅ Ruta actual
                    } @else {
                      Elegir esta ruta →
                    }
                  </span>
                  @if (user()?.pathId === path.id) {
                    <span class="chip bg-emerald-100 text-emerald-700">Continuar</span>
                  }
                </div>
              </button>
            }
          </div>
        </section>
      }
    }
  `,
})
export class ChoosePathPage implements OnInit, OnDestroy {
  private readonly game = inject(GameService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);

  readonly user = this.auth.user;
  readonly paths = signal<LearningPath[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly selecting = signal<number | null>(null);
  readonly celebrate = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  readonly groups = computed<PathGroup[]>(() => {
    const groups = new Map<number, PathGroup>();
    for (const path of this.paths()) {
      const group = groups.get(path.language.id) ?? { language: path.language, paths: [] };
      group.paths.push(path);
      groups.set(path.language.id, group);
    }
    return [...groups.values()];
  });

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.game.getPaths().subscribe({
      next: (paths) => {
        this.paths.set(paths);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  selectPath(path: LearningPath): void {
    if (this.selecting() !== null) return;
    this.selecting.set(path.id);
    this.auth.choosePath(path.id).subscribe({
      next: () => {
        this.selecting.set(null);
        this.celebrate.set(true);
        this.sound.play('level');
        this.timer = setTimeout(() => this.router.navigateByUrl('/dashboard'), 1100);
      },
      error: (error) => {
        this.selecting.set(null);
        this.error.set(errorMessage(error));
      },
    });
  }

  architectureLabel(path: LearningPath): string {
    if (path.architecture === 'hexagonal') return 'Hexagonal';
    if (path.architecture === 'clean') return 'Clean';
    return 'Solo lenguaje';
  }

  architectureChip(path: LearningPath): string {
    if (path.architecture === 'hexagonal') return 'bg-amber-100 text-amber-800';
    if (path.architecture === 'clean') return 'bg-sky-100 text-sky-800';
    return 'bg-indigo-100 text-brand';
  }

  cardClasses(path: LearningPath): string {
    if (this.user()?.pathId === path.id) return 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-400/40';
    if (path.architecture === 'hexagonal') return 'border-ink/10 hover:border-amber-300';
    if (path.architecture === 'clean') return 'border-ink/10 hover:border-sky-300';
    return 'border-ink/10 hover:border-brand/40';
  }
}
