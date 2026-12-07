import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { Topbar } from './shared/topbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Topbar],
  template: `
    <!-- Fondo cósmico: auroras, rejilla en perspectiva, estrellas y scanlines. -->
    <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div class="absolute inset-0 bg-night"></div>

      <div class="aurora absolute -left-48 -top-48 h-[38rem] w-[38rem] rounded-full bg-brand/40 blur-[130px]"></div>
      <div
        class="aurora-slow absolute -right-40 top-8 h-[32rem] w-[32rem] rounded-full bg-sky/25 blur-[120px]"
        style="animation-delay: -5s"
      ></div>
      <div
        class="aurora absolute -bottom-32 left-1/4 h-[30rem] w-[30rem] rounded-full bg-candy/25 blur-[130px]"
        style="animation-delay: -9s"
      ></div>
      <div
        class="aurora-slow absolute -bottom-24 right-1/4 h-[26rem] w-[26rem] rounded-full bg-mint/15 blur-[120px]"
        style="animation-delay: -14s"
      ></div>

      <div class="absolute inset-x-0 bottom-0 h-[46vh] [perspective:700px]">
        <div class="grid-floor absolute inset-0 origin-bottom [transform:rotateX(64deg)]"></div>
      </div>

      <div
        class="absolute inset-0 bg-[radial-gradient(rgba(167,139,250,0.4)_1px,transparent_1px)] opacity-[0.18] [background-size:26px_26px]"
      ></div>

      <div class="scanlines absolute inset-0 opacity-[0.045]"></div>
      <div class="pointer-glow absolute inset-0"></div>

      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,rgba(3,6,18,0.88)_100%)]"
      ></div>

      @for (star of stars; track $index) {
        <span
          class="twinkle absolute rounded-full"
          [style.left.%]="star.left"
          [style.top.%]="star.top"
          [style.width.px]="star.size"
          [style.height.px]="star.size"
          [style.background]="star.color"
          [style.animation-delay.s]="star.delay"
          [style.box-shadow]="'0 0 ' + star.size * 3 + 'px ' + star.color"
        ></span>
      }

      <span class="float-slow absolute left-[14%] top-[22%] font-mono text-xl font-black text-neon/30">&#123; &#125;</span>
      <span class="float-slow absolute right-[18%] top-[34%] font-mono text-lg font-black text-candy/25" style="animation-delay: -3s">;</span>
      <span class="float-slow absolute bottom-[26%] left-[26%] font-mono text-lg font-black text-sun/25" style="animation-delay: -6s">=&gt;</span>

      <span class="shooting-star" style="left: 8%; top: 14%"></span>
      <span class="shooting-star" style="left: 62%; top: 8%; animation-delay: 3.5s"></span>
      <span class="shooting-star" style="left: 34%; top: 42%; animation-delay: 5.8s"></span>
    </div>

    @if (auth.isLoggedIn()) {
      <app-topbar />
      <main class="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6">
        <router-outlet />
      </main>
      <footer class="pb-8 text-center text-xs font-bold text-indigo-200/40">
        Hecho para futuros arquitectos · Elige tu lenguaje y tu arquitectura
      </footer>
    } @else {
      <router-outlet />
    }
  `,
})
export class App {
  protected readonly auth = inject(AuthService);

  constructor() {
    if (typeof window === 'undefined') return;
    // Luz que sigue al cursor sin re-renderizar Angular: solo mueve variables CSS.
    window.addEventListener(
      'pointermove',
      (event: PointerEvent) => {
        const root = document.documentElement;
        root.style.setProperty('--pointer-x', `${event.clientX}px`);
        root.style.setProperty('--pointer-y', `${event.clientY}px`);
      },
      { passive: true },
    );
  }

  readonly stars = Array.from({ length: 18 }, (_, index) => ({
    left: (index * 37 + 11) % 96,
    top: (index * 53 + 7) % 92,
    size: 2 + ((index * 7) % 4),
    delay: (index % 7) * 0.4,
    color: ['#a78bfa', '#f472b6', '#fbbf24', '#22d3ee', '#ffffff'][index % 5],
  }));
}
