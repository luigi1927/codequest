import { Component, computed, input } from '@angular/core';
import { XP_PER_RANK, rankFor, rankTitle } from './ranks';

@Component({
  selector: 'app-xp-bar',
  standalone: true,
  template: `
    <div>
      <div class="mb-1.5 flex items-end justify-between gap-2 text-sm font-bold">
        <span class="font-display text-base">🏅 Rango {{ rank() }} · {{ title() }}</span>
        <span class="font-hud text-[11px] text-ink/60">{{ xp() }} XP</span>
      </div>
      <div class="relative h-4 overflow-hidden rounded-full bg-[#140f33] p-[2px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.7)]">
        <div
          class="bar-energy relative h-full rounded-full bg-gradient-to-r from-sky via-brand to-candy shadow-[0_0_14px_rgba(124,58,237,0.95)] transition-all duration-700"
          [style.width.%]="percent()"
        >
          <div
            class="shimmer absolute inset-0 rounded-full bg-[linear-gradient(110deg,transparent_25%,rgba(255,255,255,0.6)_45%,transparent_65%)] bg-[length:200%_100%]"
          ></div>
        </div>
      </div>
      <p class="mt-1 text-right text-[11px] font-bold text-ink/45">
        {{ XP_PER_RANK - current() }} XP para el siguiente rango
      </p>
    </div>
  `,
})
export class XpBar {
  readonly xp = input<number>(0);
  protected readonly XP_PER_RANK = XP_PER_RANK;

  readonly rank = computed(() => rankFor(this.xp()));
  readonly title = computed(() => rankTitle(this.rank()));
  readonly current = computed(() => this.xp() % XP_PER_RANK);
  readonly percent = computed(() => (this.current() / XP_PER_RANK) * 100);
}
