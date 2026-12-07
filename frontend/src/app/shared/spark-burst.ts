import { Component } from '@angular/core';

const COLORS = ['#fbbf24', '#f472b6', '#34d399', '#38bdf8', '#a78bfa', '#fb7185'];

@Component({
  selector: 'app-spark-burst',
  standalone: true,
  template: `
    <span class="pointer-events-none absolute inset-0 z-30">
      @for (spark of sparks; track $index) {
        <span class="spark" [style]="spark.style"></span>
      }
    </span>
  `,
})
export class SparkBurst {
  readonly sparks = Array.from({ length: 16 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 16;
    const distance = 45 + Math.random() * 55;
    const size = 5 + Math.random() * 6;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    return {
      style: `width:${size}px;height:${size}px;background:${COLORS[index % COLORS.length]};--dx:${dx}px;--dy:${dy}px;`,
    };
  });
}
