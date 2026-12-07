import { Component } from '@angular/core';

const COLORS = ['#fbbf24', '#f472b6', '#34d399', '#38bdf8', '#a78bfa', '#fb7185'];

@Component({
  selector: 'app-confetti',
  standalone: true,
  template: `
    <div class="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      @for (piece of pieces; track $index) {
        <span
          class="confetti-piece"
          [style.left.%]="piece.left"
          [style.width.px]="piece.width"
          [style.height.px]="piece.height"
          [style.background]="piece.color"
          [style.animation-delay.ms]="piece.delay"
        ></span>
      }
    </div>
  `,
})
export class Confetti {
  readonly pieces = Array.from({ length: 44 }, (_, index) => ({
    left: Math.random() * 100,
    color: COLORS[index % COLORS.length],
    delay: Math.random() * 450,
    width: 6 + Math.random() * 8,
    height: 8 + Math.random() * 12,
  }));
}
