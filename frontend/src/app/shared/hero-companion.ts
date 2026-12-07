import { Component, OnDestroy, signal, input } from '@angular/core';
import { AvatarConfig } from '../core/models';
import { AvatarFigure } from './avatar-figure';

type Mood = 'idle' | 'happy' | 'sad' | 'cheer';
type Size = 'sm' | 'md' | 'lg';

const PHRASES = [
  '¡Vamos a por ellos! ⚔️',
  '¿Otro reto? ¡Me encanta!',
  '✨ ¡Tú puedes, héroe!',
  'El castillo no se conquista solo 🏰',
  '¡Ese truco de código me gusta!',
  'Respira… y piensa como un mago 🧙',
];

@Component({
  selector: 'app-hero-companion',
  standalone: true,
  imports: [AvatarFigure],
  template: `
    <div class="relative flex flex-col items-center">
      @if (showBubble() && (bubble() || message())) {
        <div
          class="speech-bubble pop-in mb-3 max-w-56 px-3 py-1.5 text-center font-display text-xs font-extrabold leading-tight text-ink/80 sm:text-sm"
        >
          {{ bubble() || message() }}
        </div>
      }

      <button
        type="button"
        (click)="poke()"
        aria-label="Saludar a tu avatar"
        class="halo-ring group relative rounded-full border-[3px] border-white bg-gradient-to-br from-indigo-100 via-white to-cyan-100 p-2 ring-2 ring-brand/35 shadow-[0_16px_36px_-12px_rgba(124,58,237,0.85),inset_0_1px_0_#fff] transition hover:-translate-y-0.5 hover:ring-cyan-300/60 active:translate-y-0.5 active:shadow-none"
        [class]="sizeClasses()"
      >
        @if (config(); as avatarConfig) {
          <app-avatar-figure
            [config]="avatarConfig"
            class="block h-full w-full drop-shadow-[0_5px_0_rgba(36,26,74,0.12)]"
            [class]="moodClasses()"
          />
        } @else {
          <img
            [src]="avatarUrl()"
            alt="Tu avatar"
            class="h-full w-full object-contain drop-shadow-[0_5px_0_rgba(36,26,74,0.12)]"
            [class]="moodClasses()"
          />
        }

        @if (mood() === 'happy' || mood() === 'cheer') {
          <span class="sparkle left-0 top-2">✨</span>
          <span class="sparkle right-0 top-5" style="animation-delay: 0.1s">⭐</span>
          @if (mood() === 'cheer') {
            <span class="sparkle bottom-3 left-2" style="animation-delay: 0.2s">🎉</span>
          }
        }

        @if (badge()) {
          <span
            class="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white/80 bg-sun px-3 py-0.5 font-display text-xs font-extrabold text-ink shadow-[0_0_18px_-2px_rgba(251,191,36,0.9)]"
          >
            {{ badge() }}
          </span>
        }
      </button>

      @if (hint()) {
        <span class="mt-3 animate-pulse rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-ink/35">
          Tócame
        </span>
      }
    </div>
  `,
})
export class HeroCompanion implements OnDestroy {
  readonly avatarUrl = input('/avatars/aprendiz.svg');
  readonly config = input<AvatarConfig | null>(null);
  readonly message = input('¡Hola, héroe!');
  readonly badge = input('');
  readonly size = input<Size>('md');
  readonly hint = input(true);
  readonly showBubble = input(true);

  readonly bubble = signal('');
  readonly mood = signal<Mood>('idle');

  private moodTimer?: ReturnType<typeof setTimeout>;
  private moodStartTimer?: ReturnType<typeof setTimeout>;
  private bubbleTimer?: ReturnType<typeof setTimeout>;

  ngOnDestroy(): void {
    if (this.moodTimer) clearTimeout(this.moodTimer);
    if (this.moodStartTimer) clearTimeout(this.moodStartTimer);
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
  }

  poke(): void {
    const phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    this.react(Math.random() > 0.45 ? 'cheer' : 'happy', phrase, 2600);
  }

  react(mood: Mood, text: string, duration = 2200): void {
    if (this.moodTimer) clearTimeout(this.moodTimer);
    if (this.moodStartTimer) clearTimeout(this.moodStartTimer);
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);

    this.bubble.set(text);
    this.mood.set('idle');
    // Un tick en "idle" permite repetir la animación aunque el estado sea el mismo.
    this.moodStartTimer = setTimeout(() => this.mood.set(mood), 20);

    this.moodTimer = setTimeout(() => this.mood.set('idle'), 900);
    this.bubbleTimer = setTimeout(() => this.bubble.set(''), duration);
  }

  moodClasses(): string {
    if (this.mood() === 'happy' || this.mood() === 'cheer') return 'jump';
    if (this.mood() === 'sad') return 'wobble';
    return 'bob';
  }

  sizeClasses(): string {
    if (this.size() === 'sm') return 'h-20 w-20';
    if (this.size() === 'lg') return 'h-32 w-32';
    return 'h-24 w-24';
  }
}
