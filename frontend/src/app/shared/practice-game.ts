import { Component, OnDestroy, OnInit, computed, effect, input, signal } from '@angular/core';
import { Confetti } from './confetti';
import { PracticeItem, PracticeSet } from './practice-sets';

type Tone = 'ok' | 'error' | 'hint';

@Component({
  selector: 'app-practice-game',
  standalone: true,
  imports: [Confetti],
  template: `
    <section class="card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-mint via-sky to-brand p-5 text-white">
        <div>
          <p class="text-xs font-extrabold uppercase tracking-widest text-white/70">🎮 Zona de práctica</p>
          <h2 class="text-2xl">{{ practiceSet().title }}</h2>
        </div>
        <span class="chip border-2 border-white/40 bg-white/20 text-white">Sin XP · diversión libre</span>
      </div>

      <div class="p-5">
        <p class="text-sm font-semibold text-ink/60">{{ practiceSet().instructions }}</p>

        <div class="mt-3 flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span class="chip bg-white text-ink/60">🎯 {{ accuracy() }}% precisión</span>
          <span class="chip bg-emerald-50 text-emerald-700">✅ {{ hits() }} aciertos</span>
          <span class="chip bg-rose-50 text-rose-600">❌ {{ misses() }} fallos</span>
          <span class="chip bg-sky/15 text-sky-700">⏱️ {{ seconds() }}s</span>
          @if (streak() >= 3) {
            @for (combo of [streak()]; track combo) {
              <span class="combo-pop chip bg-sun text-ink">🔥 Racha x{{ combo }}</span>
            }
          }
        </div>

        <div class="mt-4 rounded-2xl border-[3px] border-dashed border-ink/15 bg-indigo-50/40 p-3">
          <p class="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink/40">
            Piezas por colocar ({{ pool().length }})
          </p>
          <div class="flex flex-wrap gap-2">
            @for (item of pool(); track item.id) {
              <button
                type="button"
                draggable="true"
                (dragstart)="onDragStart(item.id)"
                (dragend)="onDragEnd()"
                (click)="select(item.id)"
                class="cursor-grab rounded-xl border-[3px] px-3 py-1.5 font-mono text-xs font-bold transition active:cursor-grabbing sm:text-sm"
                [class]="chipClasses(item.id)"
              >
                {{ item.label }}
              </button>
            } @empty {
              <p class="text-sm font-bold text-emerald-600">¡Todas las piezas colocadas! 🎉</p>
            }
          </div>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          @for (category of practiceSet().categories; track category.id) {
            <div
              role="button"
              tabindex="0"
              (dragover)="$event.preventDefault()"
              (drop)="dropOn(category.id)"
              (click)="dropOn(category.id)"
              (keydown.enter)="dropOn(category.id)"
              (keydown.space)="dropOn(category.id); $event.preventDefault()"
              class="rounded-2xl border-[3px] border-dashed p-3 transition"
              [class]="zoneClasses()"
            >
              <p class="mb-2 flex items-center gap-1.5 font-display text-sm font-extrabold">
                <span>{{ category.icon }}</span> {{ category.label }}
              </p>
              <div class="flex min-h-6 flex-wrap gap-1.5">
                @for (item of placedIn(category.id); track item.id) {
                  <span
                    class="pop-in rounded-lg border-2 border-emerald-300 bg-emerald-50 px-2 py-1 font-mono text-xs font-bold text-emerald-800"
                    >✅ {{ item.label }}</span
                  >
                } @empty {
                  <span class="text-xs font-semibold text-ink/30">Suelta aquí…</span>
                }
              </div>
            </div>
          }
        </div>

        @if (message()) {
          <p class="mt-3 text-sm font-bold" [class]="messageClasses()">{{ message() }}</p>
        }

        @if (done()) {
          <div
            class="pop-in mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-[3px] border-emerald-300 bg-emerald-50 px-4 py-3"
          >
            <p class="font-display font-extrabold text-emerald-800">
              🏆 ¡Práctica completada! Ya piensas como un héroe.
            </p>
            <button type="button" class="btn btn-ghost text-sm" (click)="reset()">Jugar otra vez</button>
          </div>
        }
      </div>
    </section>

    @if (celebrate()) {
      <app-confetti />
    }
  `,
})
export class PracticeGame implements OnDestroy, OnInit {
  readonly practiceSet = input.required<PracticeSet>();

  readonly placed = signal<Record<string, string>>({});
  readonly selected = signal<string | null>(null);
  readonly wrong = signal<string | null>(null);
  readonly dragging = signal<string | null>(null);
  readonly message = signal('');
  readonly tone = signal<Tone>('hint');
  readonly celebrate = signal(false);
  readonly hits = signal(0);
  readonly misses = signal(0);
  readonly streak = signal(0);
  readonly seconds = signal(0);

  readonly total = computed(() => this.practiceSet().items.length);
  readonly pool = computed(() => this.practiceSet().items.filter((item) => !this.placed()[item.id]));
  readonly done = computed(() => Object.keys(this.placed()).length === this.total());
  readonly accuracy = computed(() => {
    const attempts = this.hits() + this.misses();
    return attempts === 0 ? 100 : Math.round((this.hits() / attempts) * 100);
  });

  private wrongTimer?: ReturnType<typeof setTimeout>;
  private celebrateTimer?: ReturnType<typeof setTimeout>;
  private clock?: ReturnType<typeof setInterval>;
  private activeSetId: string | null = null;

  constructor() {
    // Al cambiar de nivel Angular reutiliza este componente: si el set cambia,
    // hay que vaciar las piezas colocadas para no mezclar prácticas.
    effect(() => {
      const set = this.practiceSet();
      if (set.id === this.activeSetId) return;
      this.activeSetId = set.id;
      this.reset();
    });
  }

  ngOnInit(): void {
    this.startClock();
  }

  ngOnDestroy(): void {
    if (this.wrongTimer) clearTimeout(this.wrongTimer);
    if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
    if (this.clock) clearInterval(this.clock);
  }

  placedIn(categoryId: string): PracticeItem[] {
    return this.practiceSet().items.filter((item) => this.placed()[item.id] === categoryId);
  }

  select(itemId: string): void {
    this.selected.set(this.selected() === itemId ? null : itemId);
    this.tone.set('hint');
    this.message.set(this.selected() ? 'Ahora toca la caja correcta.' : '');
  }

  onDragStart(itemId: string): void {
    this.dragging.set(itemId);
    this.selected.set(itemId);
  }

  onDragEnd(): void {
    this.dragging.set(null);
  }

  dropOn(categoryId: string): void {
    const itemId = this.dragging() ?? this.selected();
    if (!itemId) {
      this.tone.set('hint');
      this.message.set('Primero elige una pieza de arriba.');
      return;
    }

    const item = this.practiceSet().items.find((candidate) => candidate.id === itemId);
    if (!item) return;

    if (item.categoryId !== categoryId) {
      if (this.wrongTimer) clearTimeout(this.wrongTimer);
      this.wrong.set(itemId);
      this.misses.update((value) => value + 1);
      this.streak.set(0);
      this.tone.set('error');
      this.message.set('Ups, esa pieza no va ahí. ¡Inténtalo otra vez!');
      this.wrongTimer = setTimeout(() => this.wrong.set(null), 600);
      return;
    }

    this.placed.update((current) => ({ ...current, [itemId]: categoryId }));
    this.selected.set(null);
    this.dragging.set(null);
    this.hits.update((value) => value + 1);
    this.streak.update((value) => value + 1);
    this.tone.set('ok');
    this.message.set(this.streak() >= 3 ? `¡Racha de ${this.streak()}! 🔥` : '¡Ese es su lugar! ✨');

    if (this.done()) {
      this.message.set('');
      this.stopClock();
      this.celebrate.set(true);
      if (this.celebrateTimer) clearTimeout(this.celebrateTimer);
      this.celebrateTimer = setTimeout(() => this.celebrate.set(false), 1800);
    }
  }

  reset(): void {
    this.placed.set({});
    this.selected.set(null);
    this.wrong.set(null);
    this.message.set('');
    this.celebrate.set(false);
    this.tone.set('hint');
    this.hits.set(0);
    this.misses.set(0);
    this.streak.set(0);
    this.seconds.set(0);
    this.startClock();
  }

  private startClock(): void {
    if (this.clock) clearInterval(this.clock);
    this.clock = setInterval(() => this.seconds.update((value) => value + 1), 1000);
  }

  private stopClock(): void {
    if (this.clock) clearInterval(this.clock);
    this.clock = undefined;
  }

  chipClasses(itemId: string): string {
    if (this.wrong() === itemId) return 'shake border-rose-400 bg-rose-50 text-rose-700';
    if (this.selected() === itemId) {
      return 'border-brand bg-white text-ink ring-4 ring-brand/20 shadow-[0_4px_0_rgba(36,26,74,0.15)]';
    }
    return 'border-ink/15 bg-white text-ink/80 hover:-translate-y-0.5 hover:border-brand/40';
  }

  zoneClasses(): string {
    if (this.selected() || this.dragging()) {
      return 'border-brand/50 bg-brand/5 ring-4 ring-brand/10';
    }
    return 'border-ink/15 bg-white/70';
  }

  messageClasses(): string {
    if (this.tone() === 'ok') return 'text-emerald-700';
    if (this.tone() === 'error') return 'text-rose-600';
    return 'text-ink/50';
  }
}
