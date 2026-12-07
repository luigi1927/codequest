import { Component, computed, input } from '@angular/core';
import { AvatarConfig } from '../core/models';

const DEFAULT_CONFIG: AvatarConfig = {
  skin: '#f8d9c0',
  hair: 'corto',
  hairColor: '#2b2118',
  outfit: 'camiseta',
  outfitColor: '#f59e0b',
  armor: null,
  accessory: null,
  aura: null,
  pet: null,
};

let avatarSequence = 0;

function parseHex(hex: string): [number, number, number] {
  const clean = String(hex ?? '').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value)) return [248, 217, 192];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function blend(hex: string, target: number, amount: number): string {
  const [r, g, b] = parseHex(hex);
  const mix = (channel: number) => Math.round(channel + (target - channel) * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

function shade(hex: string, amount: number): string {
  return blend(hex, 0, amount);
}

function lighten(hex: string, amount: number): string {
  return blend(hex, 255, amount);
}

/**
 * Héroe dibujado en SVG con proporciones de shonen clásico: hombros anchos,
 * cintura estrecha, mirada afilada, pelo en picos y armadura luminosa.
 * Inspirado en Dragon Ball Z y Saint Seiya, no en un muñeco genérico.
 */
@Component({
  selector: 'app-avatar-figure',
  standalone: true,
  template: `
    @if (hero(); as hero) {
      <svg
        viewBox="0 0 200 260"
        role="img"
        aria-label="Tu héroe personalizado"
        class="avatar-svg h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient [attr.id]="uid + '-skin'" x1="0.1" y1="0" x2="0.4" y2="1">
            <stop offset="0%" [attr.stop-color]="palette().skinLight" />
            <stop offset="58%" [attr.stop-color]="hero.skin" />
            <stop offset="100%" [attr.stop-color]="palette().skinShade" />
          </linearGradient>
          <linearGradient [attr.id]="uid + '-hair'" x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" [attr.stop-color]="palette().hairLight" />
            <stop offset="42%" [attr.stop-color]="hero.hairColor" />
            <stop offset="100%" [attr.stop-color]="palette().hairShade" />
          </linearGradient>
          <linearGradient [attr.id]="uid + '-outfit'" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0%" [attr.stop-color]="palette().outfitLight" />
            <stop offset="50%" [attr.stop-color]="hero.outfitColor" />
            <stop offset="100%" [attr.stop-color]="palette().outfitShade" />
          </linearGradient>
          <radialGradient [attr.id]="uid + '-iris'" cx="36%" cy="28%" r="80%">
            <stop offset="0%" stop-color="#f0f9ff" />
            <stop offset="22%" stop-color="#a5f3fc" />
            <stop offset="55%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#1d4ed8" />
          </radialGradient>
          <linearGradient [attr.id]="uid + '-steel'" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="46%" stop-color="#cbd5e1" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
          <linearGradient [attr.id]="uid + '-gold'" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fffbeb" />
            <stop offset="42%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
          <linearGradient [attr.id]="uid + '-bronze'" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fde68a" />
            <stop offset="48%" stop-color="#d97706" />
            <stop offset="100%" stop-color="#7c2d12" />
          </linearGradient>
          <radialGradient [attr.id]="uid + '-crystal'" cx="35%" cy="25%" r="85%">
            <stop offset="0%" stop-color="#ecfeff" />
            <stop offset="45%" stop-color="#67e8f9" />
            <stop offset="100%" stop-color="#0e7490" />
          </radialGradient>
          <radialGradient [attr.id]="uid + '-glow'" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stop-color="#fde68a" stop-opacity="0.75" />
            <stop offset="42%" stop-color="#f59e0b" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
          </radialGradient>
        </defs>

        <!-- Halo de energía siempre encendido. -->
        <ellipse
          class="hero-glow"
          cx="100"
          cy="126"
          rx="92"
          ry="118"
          [attr.fill]="'url(#' + uid + '-glow)'"
        />

        <!-- Aura elegida por el jugador -->
        @if (hero.aura) {
          <g class="avatar-aura">
            @switch (hero.aura) {
              @case ('chispas') {
                <circle cx="100" cy="130" r="92" fill="#fde68a" opacity="0.18" />
                <path class="avatar-spark" d="M34 60l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#fbbf24" />
                <path class="avatar-spark" d="M168 74l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#f472b6" style="animation-delay: 0.4s" />
                <path class="avatar-spark" d="M40 190l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#38bdf8" style="animation-delay: 0.8s" />
                <circle cx="156" cy="50" r="4" fill="#fef08a" class="avatar-spark" style="animation-delay: 0.2s" />
              }
              @case ('fuego') {
                <circle cx="100" cy="134" r="94" fill="#fb923c" opacity="0.18" />
                <path class="aura-flame" d="M40 200c-18-18-6-42 6-54 2 15 10 20 14 20-2-20 10-39 22-50 0 17 10 26 16 32 10-11 14-26 12-39 18 15 28 41 18 63-6 15-18 26-32 30z" fill="#f97316" opacity="0.7" />
                <path class="aura-flame" d="M154 196c12-11 10-30 0-41 0 11-6 15-10 16 1-13-5-26-12-32 1 12-5 18-10 24-5-7-7-15-6-24-10 11-15 26-9 40 4 11 13 18 22 20z" fill="#fbbf24" opacity="0.78" style="animation-delay: 0.5s" />
              }
              @case ('hielo') {
                <circle cx="100" cy="132" r="94" fill="#bae6fd" opacity="0.24" />
                <path class="avatar-spark" d="M36 64l7 20 20 7-20 7-7 20-7-20-20-7 20-7z" fill="#7dd3fc" opacity="0.9" />
                <path class="avatar-spark" d="M166 94l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="#e0f2fe" style="animation-delay: 0.5s" />
                <path class="avatar-spark" d="M52 196l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#38bdf8" opacity="0.85" style="animation-delay: 0.9s" />
              }
              @case ('cosmos') {
                <circle cx="100" cy="132" r="96" fill="#4c1d95" opacity="0.22" />
                <ellipse class="aura-orbit" cx="100" cy="134" rx="94" ry="38" fill="none" stroke="#c084fc" stroke-width="4" opacity="0.65" transform="rotate(-18 100 134)" />
                <ellipse class="aura-orbit-reverse" cx="100" cy="134" rx="84" ry="30" fill="none" stroke="#f0abfc" stroke-width="2" opacity="0.8" transform="rotate(22 100 134)" />
                <circle cx="40" cy="70" r="4" fill="#fef08a" class="avatar-spark" />
                <circle cx="162" cy="82" r="3" fill="#f0abfc" class="avatar-spark" style="animation-delay: 0.4s" />
                <circle cx="156" cy="196" r="4" fill="#7dd3fc" class="avatar-spark" style="animation-delay: 0.8s" />
                <circle cx="48" cy="178" r="3" fill="#fef08a" class="avatar-spark" style="animation-delay: 1.2s" />
              }
            }
          </g>
        }

        <!-- Sombra en el suelo -->
        <ellipse cx="100" cy="248" rx="58" ry="10" fill="#000000" opacity="0.28" />

        <!-- Pelo largo / afro por detrás del cuerpo -->
        @if (hero.hair === 'largo') {
          <path d="M68 52 C52 88 52 126 58 158 L80 158 C72 124 74 86 82 62 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
          <path d="M132 52 C148 88 148 126 142 158 L120 158 C128 124 126 86 118 62 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
        }
        @if (hero.hair === 'afro') {
          <circle cx="100" cy="44" r="46" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" />
          <circle cx="60" cy="58" r="24" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" />
          <circle cx="140" cy="58" r="24" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" />
          <circle cx="100" cy="8" r="22" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" />
        }

        <!-- Piernas con pantalón de gi -->
        <path d="M88 148 Q72 176 74 208 L94 208 Q98 176 100 152 Z" [attr.fill]="palette().outfitShade" stroke="#1a1433" stroke-width="4.5" stroke-linejoin="round" />
        <path d="M112 148 Q128 176 126 208 L106 208 Q102 176 100 152 Z" [attr.fill]="palette().outfitShade" stroke="#1a1433" stroke-width="4.5" stroke-linejoin="round" />
        <path d="M86 160 Q78 180 79 200M114 160 Q122 180 121 200" fill="none" stroke="#000000" stroke-width="3" opacity="0.14" stroke-linecap="round" />
        <path d="M82 152 Q76 176 77 200M118 152 Q124 176 123 200" fill="none" [attr.stroke]="palette().outfitLight" stroke-width="3" opacity="0.2" stroke-linecap="round" />

        <!-- Botas de combate -->
        <path d="M66 204 Q64 222 70 238 L92 238 Q96 220 92 204 Z" fill="#1e3a8a" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
        <path d="M134 204 Q136 222 130 238 L108 238 Q104 220 108 204 Z" fill="#1e3a8a" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
        <path d="M68 216 L92 216M108 216 L132 216" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" opacity="0.85" />
        <path d="M70 226 L92 226M108 226 L130 226" stroke="#0f172a" stroke-width="3" stroke-linecap="round" opacity="0.5" />

        <!-- Torso heroico: hombros anchos, cintura estrecha -->
        <path
          d="M76 100 Q60 104 56 120 L64 150 Q66 158 76 160 L124 160 Q134 158 136 150 L144 120 Q140 104 124 100 Q100 92 76 100 Z"
          [attr.fill]="'url(#' + uid + '-outfit)'"
          stroke="#1a1433"
          stroke-width="5"
          stroke-linejoin="round"
        />
        <path d="M76 100 Q60 104 56 120 L64 150 Q66 158 76 160 L84 160 Q78 130 84 102 Z" [attr.fill]="palette().outfitShade" opacity="0.3" />
        <path d="M124 100 Q140 104 144 120 L136 150 Q134 158 124 160 L116 160 Q122 130 116 102 Z" [attr.fill]="palette().outfitLight" opacity="0.22" />

        <!-- Cinturón -->
        <rect x="68" y="148" width="64" height="15" rx="5" fill="#1e3a8a" stroke="#1a1433" stroke-width="3.5" />
        <rect x="90" y="148" width="20" height="15" rx="4" fill="#0f172a" stroke="#1a1433" stroke-width="2.5" />
        <circle cx="100" cy="155.5" r="4" fill="#fbbf24" stroke="#b45309" stroke-width="1.6" />

        <!-- Detalles según la ropa -->
        @switch (hero.outfit) {
          @case ('sudadera') {
            <path d="M80 100 Q100 118 120 100 Q114 94 100 94 Q86 94 80 100 Z" [attr.fill]="palette().outfitShade" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
            <path d="M90 106 L88 126M110 106 L112 126" stroke="#f8fafc" stroke-width="3" stroke-linecap="round" opacity="0.8" />
            <circle cx="88" cy="128" r="2.5" fill="#f8fafc" />
            <circle cx="112" cy="128" r="2.5" fill="#f8fafc" />
            <path d="M76 132 L124 132" stroke="#000000" stroke-width="3" opacity="0.12" />
          }
          @case ('tunica') {
            <path d="M80 100 L100 134 L120 100 Z" fill="#1e3a8a" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
            <path d="M80 100 L100 134M120 100 L100 134" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" />
            <path d="M100 134 L100 148" stroke="#1e3a8a" stroke-width="6" opacity="0.7" />
            <path d="M72 118 L84 140M128 118 L116 140" stroke="#000000" stroke-width="3" opacity="0.14" />
          }
          @case ('chaqueta') {
            <path d="M100 100 L100 160" stroke="#1a1433" stroke-width="4" opacity="0.4" />
            <path d="M78 104 L98 124M122 104 L102 124" stroke="#f8fafc" stroke-width="5" opacity="0.5" stroke-linecap="round" />
            <path d="M84 102 L100 120 L116 102" fill="none" stroke="#f8fafc" stroke-width="4" opacity="0.45" />
            <circle cx="100" cy="138" r="3" fill="#fbbf24" />
          }
          @case ('traje-espacial') {
            <rect x="80" y="126" width="40" height="26" rx="8" fill="#0f172a" stroke="#1a1433" stroke-width="3" />
            <circle cx="90" cy="139" r="4" fill="#22d3ee" class="avatar-spark" />
            <circle cx="110" cy="139" r="4" fill="#f472b6" class="avatar-spark" style="animation-delay: 0.4s" />
            <path d="M70 108 L86 122M130 108 L114 122" stroke="#67e8f9" stroke-width="4" opacity="0.7" stroke-linecap="round" />
            <circle cx="100" cy="104" r="5" fill="#38bdf8" stroke="#1a1433" stroke-width="2" />
          }
          @case ('ninja') {
            <path d="M68 112 L132 112" stroke="#0f172a" stroke-width="13" opacity="0.9" />
            <path d="M74 106 L100 124 L126 106" fill="none" stroke="#f8fafc" stroke-width="4" opacity="0.45" />
            <path d="M80 156 L76 168M120 156 L124 168" stroke="#0f172a" stroke-width="6" stroke-linecap="round" opacity="0.6" />
            <circle cx="100" cy="136" r="4" fill="#ef4444" />
          }
          @default {
            <!-- Gi clásico naranja: cuello en V azul, cinturón y emblema -->
            <path d="M80 100 L100 138 L120 100 Z" fill="#1e3a8a" stroke="#1a1433" stroke-width="3.5" stroke-linejoin="round" />
            <path d="M80 100 L100 138M120 100 L100 138" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" />
            <path d="M100 138 L100 148" stroke="#1e3a8a" stroke-width="6" opacity="0.65" />
            <path d="M100 112 l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2" />
            <path d="M74 126 Q100 142 126 126" fill="none" stroke="#000000" stroke-width="3" opacity="0.12" />
          }
        }

        <!-- Brazos musculosos con contorno -->
        <g class="avatar-arm avatar-arm-left" style="transform-origin: 64px 108px">
          <path d="M66 104 Q52 112 49 132" fill="none" stroke="#1a1433" stroke-width="26" stroke-linecap="round" />
          <path d="M66 104 Q52 112 49 132" fill="none" [attr.stroke]="hero.outfitColor" stroke-width="20" stroke-linecap="round" />
          <path d="M66 104 Q52 112 49 132" fill="none" [attr.stroke]="palette().outfitLight" stroke-width="6" stroke-linecap="round" opacity="0.35" />
          <path d="M49 132 Q46 144 45 152" fill="none" stroke="#1a1433" stroke-width="22" stroke-linecap="round" />
          <path d="M49 132 Q46 144 45 152" fill="none" [attr.stroke]="hero.skin" stroke-width="16" stroke-linecap="round" />
          <path d="M45 150 Q42 166 44 182" fill="none" stroke="#1a1433" stroke-width="20" stroke-linecap="round" />
          <path d="M45 150 Q42 166 44 182" fill="none" [attr.stroke]="hero.skin" stroke-width="14" stroke-linecap="round" />
          <path d="M45 150 Q42 166 44 182" fill="none" [attr.stroke]="palette().skinShade" stroke-width="4" stroke-linecap="round" opacity="0.2" />
          <rect x="33" y="174" width="22" height="10" rx="4" fill="#1e3a8a" stroke="#1a1433" stroke-width="2.5" />
          <path d="M34 188 Q34 202 44 202 Q54 202 54 190 Q54 182 44 182 Q35 182 34 188 Z" [attr.fill]="hero.skin" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
          <path d="M36 188 L36 196M41 186 L41 198M46 186 L46 198" stroke="#1a1433" stroke-width="1.4" opacity="0.35" stroke-linecap="round" />
        </g>
        <g class="avatar-arm avatar-arm-right" style="transform-origin: 136px 108px">
          <path d="M134 104 Q148 112 151 132" fill="none" stroke="#1a1433" stroke-width="26" stroke-linecap="round" />
          <path d="M134 104 Q148 112 151 132" fill="none" [attr.stroke]="hero.outfitColor" stroke-width="20" stroke-linecap="round" />
          <path d="M134 104 Q148 112 151 132" fill="none" [attr.stroke]="palette().outfitLight" stroke-width="6" stroke-linecap="round" opacity="0.35" />
          <path d="M151 132 Q154 144 155 152" fill="none" stroke="#1a1433" stroke-width="22" stroke-linecap="round" />
          <path d="M151 132 Q154 144 155 152" fill="none" [attr.stroke]="hero.skin" stroke-width="16" stroke-linecap="round" />
          <path d="M155 150 Q158 166 156 182" fill="none" stroke="#1a1433" stroke-width="20" stroke-linecap="round" />
          <path d="M155 150 Q158 166 156 182" fill="none" [attr.stroke]="hero.skin" stroke-width="14" stroke-linecap="round" />
          <path d="M155 150 Q158 166 156 182" fill="none" [attr.stroke]="palette().skinShade" stroke-width="4" stroke-linecap="round" opacity="0.2" />
          <rect x="145" y="174" width="22" height="10" rx="4" fill="#1e3a8a" stroke="#1a1433" stroke-width="2.5" />
          <path d="M166 188 Q166 202 156 202 Q146 202 146 190 Q146 182 156 182 Q165 182 166 188 Z" [attr.fill]="hero.skin" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
          <path d="M164 188 L164 196M159 186 L159 198M154 186 L154 198" stroke="#1a1433" stroke-width="1.4" opacity="0.35" stroke-linecap="round" />
        </g>

        <!-- Armadura brillante -->
        @switch (hero.armor) {
          @case ('peto') {
            <path d="M74 100 Q60 106 58 122 L64 152 Q70 160 82 162 L100 166 L118 162 Q130 160 136 152 L142 122 Q140 106 126 100 Q114 94 100 94 Q86 94 74 100 Z" [attr.fill]="'url(#' + uid + '-bronze)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
            <path d="M100 96 L100 162" stroke="#7c2d12" stroke-width="3" opacity="0.55" />
            <path d="M78 108 L86 122" stroke="#fde68a" stroke-width="4" opacity="0.6" stroke-linecap="round" />
            <circle cx="100" cy="128" r="6" fill="#fde68a" stroke="#7c2d12" stroke-width="2" />
            <path d="M60 104 Q44 110 42 128 L60 136 Q68 118 70 106 Z" [attr.fill]="'url(#' + uid + '-bronze)'" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
            <path d="M140 104 Q156 110 158 128 L140 136 Q132 118 130 106 Z" [attr.fill]="'url(#' + uid + '-bronze)'" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
          }
          @case ('hierro') {
            <path d="M72 98 Q58 104 56 122 L62 154 Q70 164 82 166 L100 170 L118 166 Q130 164 138 154 L144 122 Q142 104 128 98 Q114 92 100 92 Q86 92 72 98 Z" [attr.fill]="'url(#' + uid + '-steel)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
            <path d="M100 94 L100 166" stroke="#475569" stroke-width="3" opacity="0.65" />
            <path d="M76 106 L84 120" stroke="#ffffff" stroke-width="5" opacity="0.7" stroke-linecap="round" />
            <circle cx="100" cy="128" r="7" fill="#f8fafc" stroke="#475569" stroke-width="2" />
            <path d="M58 102 Q42 108 40 130 L58 138 Q66 118 68 104 Z" [attr.fill]="'url(#' + uid + '-steel)'" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
            <path d="M142 102 Q158 108 160 130 L142 138 Q134 118 132 104 Z" [attr.fill]="'url(#' + uid + '-steel)'" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
            <path d="M48 114 L58 126M152 114 L142 126" stroke="#ffffff" stroke-width="4" opacity="0.6" stroke-linecap="round" />
          }
          @case ('dorada') {
            <path d="M72 98 Q58 104 56 122 L62 154 Q70 164 82 166 L100 170 L118 166 Q130 164 138 154 L144 122 Q142 104 128 98 Q114 92 100 92 Q86 92 72 98 Z" [attr.fill]="'url(#' + uid + '-gold)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
            <path d="M100 94 L100 166" stroke="#b45309" stroke-width="3" opacity="0.55" />
            <path d="M76 106 L84 120" stroke="#fffbeb" stroke-width="5" opacity="0.75" stroke-linecap="round" />
            <circle cx="100" cy="128" r="9" fill="#dc2626" stroke="#7f1d1d" stroke-width="2" />
            <circle cx="97" cy="125" r="3" fill="#fecaca" opacity="0.85" />
            <path d="M58 102 Q40 106 38 130 Q44 142 60 142 Q68 122 70 104 Z" [attr.fill]="'url(#' + uid + '-gold)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
            <path d="M142 102 Q160 106 162 130 Q156 142 140 142 Q132 122 130 104 Z" [attr.fill]="'url(#' + uid + '-gold)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
            <path d="M50 114 L60 126M150 114 L140 126" stroke="#fffbeb" stroke-width="4" opacity="0.65" stroke-linecap="round" />
            <path d="M56 110 Q36 94 30 110 Q42 116 54 118 Z" fill="#fbbf24" stroke="#1a1433" stroke-width="3" />
            <path d="M144 110 Q164 94 170 110 Q158 116 146 118 Z" fill="#fbbf24" stroke="#1a1433" stroke-width="3" />
          }
          @case ('cristal') {
            <path d="M72 98 Q58 104 56 122 L62 154 Q70 164 82 166 L100 170 L118 166 Q130 164 138 154 L144 122 Q142 104 128 98 Q114 92 100 92 Q86 92 72 98 Z" [attr.fill]="'url(#' + uid + '-crystal)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" opacity="0.95" />
            <path d="M82 100 L100 132 L118 100M100 132 L100 166" stroke="#ffffff" stroke-width="3" opacity="0.7" />
            <circle cx="100" cy="128" r="5" fill="#f0f9ff" class="avatar-spark" />
            <path d="M58 102 Q42 108 40 130 L58 138 Q66 118 68 104 Z" fill="#a5f3fc" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" opacity="0.9" />
            <path d="M142 102 Q158 108 160 130 L142 138 Q134 118 132 104 Z" fill="#a5f3fc" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" opacity="0.9" />
            <path d="M48 114 L58 126M152 114 L142 126" stroke="#ffffff" stroke-width="3" opacity="0.65" />
          }
        }

        <!-- Cabeza -->
        <g class="avatar-head" style="transform-origin: 100px 108px">
          <!-- Cuello -->
          <path d="M88 82 L112 82 L112 104 Q100 110 88 104 Z" [attr.fill]="palette().skinShade" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />

          <!-- Orejas -->
          <circle cx="66" cy="60" r="8" [attr.fill]="hero.skin" stroke="#1a1433" stroke-width="3.5" />
          <circle cx="134" cy="60" r="8" [attr.fill]="hero.skin" stroke="#1a1433" stroke-width="3.5" />
          <path d="M63 58 q3 -3 6 0" fill="none" stroke="#1a1433" stroke-width="2" stroke-linecap="round" opacity="0.45" />
          <path d="M131 58 q3 -3 6 0" fill="none" stroke="#1a1433" stroke-width="2" stroke-linecap="round" opacity="0.45" />

          <!-- Cara con mandíbula afilada -->
          <path
            d="M100 22 C80 22 66 36 66 55 C66 70 76 83 88 89 C93 92 96 93 100 93 C104 93 107 92 112 89 C124 83 134 70 134 55 C134 36 120 22 100 22 Z"
            [attr.fill]="'url(#' + uid + '-skin)'"
            stroke="#1a1433"
            stroke-width="4.5"
            stroke-linejoin="round"
          />
          <path d="M72 70 Q84 87 100 91 Q116 87 128 70" fill="none" stroke="#000000" stroke-width="3" opacity="0.08" />

          <!-- Pelo base -->
          @if (hero.hair !== 'afro') {
            <path
              d="M66 56 C62 30 78 14 100 14 C122 14 138 30 134 56 C128 46 120 40 114 38 C108 44 104 48 100 48 C96 48 92 44 86 38 C80 40 72 46 66 56 Z"
              [attr.fill]="'url(#' + uid + '-hair)'"
              stroke="#1a1433"
              stroke-width="4"
              stroke-linejoin="round"
            />
          }

          <!-- Estilos de pelo -->
          @switch (hero.hair) {
            @case ('corto') {
              <path d="M64 58 L52 32 L70 44 L68 14 L84 38 L92 6 L102 36 L112 6 L116 38 L132 16 L130 44 L148 32 L136 58 C130 48 122 42 116 40 C110 46 106 50 100 50 C94 50 90 46 84 40 C78 42 70 48 64 58 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
              <path d="M70 44 L66 22M92 32 L94 12M112 32 L114 12M130 42 L134 22" [attr.stroke]="palette().hairLight" stroke-width="3" opacity="0.45" stroke-linecap="round" />
            }
            @case ('largo') {
              <path d="M66 56 C62 30 78 14 100 14 C122 14 138 30 134 56 C128 46 120 40 114 38 C108 44 104 48 100 48 C96 48 92 44 86 38 C80 40 72 46 66 56 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
              <path d="M72 38 Q100 20 128 38" fill="none" [attr.stroke]="palette().hairLight" stroke-width="4" opacity="0.4" stroke-linecap="round" />
              <path d="M68 84 C64 108 66 132 70 152M132 84 C136 108 134 132 130 152" fill="none" [attr.stroke]="palette().hairShade" stroke-width="5" opacity="0.5" stroke-linecap="round" />
            }
            @case ('picos') {
              <path d="M64 58 L54 40 L64 44 L62 18 L76 34 L82 8 L92 30 L100 4 L108 30 L118 8 L124 34 L138 18 L136 44 L146 40 L136 58 C130 48 122 42 116 40 C110 46 106 50 100 50 C94 50 90 46 84 40 C78 42 70 48 64 58 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
              <path d="M64 40 L58 18M88 32 L86 8M112 32 L114 8M136 40 L142 18" stroke="#fef08a" stroke-width="3" opacity="0.65" stroke-linecap="round" />
            }
            @case ('mono') {
              <path d="M66 56 C62 30 78 14 100 14 C122 14 138 30 134 56 C128 46 120 40 114 38 C108 44 104 48 100 48 C96 48 92 44 86 38 C80 40 72 46 66 56 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
              <circle cx="100" cy="12" r="14" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" />
              <path d="M86 30 Q100 22 114 30" fill="none" stroke="#1a1433" stroke-width="3" />
              <path d="M92 6 Q100 2 108 6" fill="none" [attr.stroke]="palette().hairLight" stroke-width="3" opacity="0.6" stroke-linecap="round" />
            }
            @case ('afro') {
              <path d="M68 54 C72 36 84 28 100 28 C116 28 128 36 132 54 C126 46 116 42 100 42 C84 42 74 46 68 54 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
            }
            @case ('rayos') {
              <path d="M64 58 L54 40 L64 44 L62 18 L76 34 L82 8 L92 30 L100 4 L108 30 L118 8 L124 34 L138 18 L136 44 L146 40 L136 58 C130 48 122 42 116 40 C110 46 106 50 100 50 C94 50 90 46 84 40 C78 42 70 48 64 58 Z" [attr.fill]="'url(#' + uid + '-hair)'" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
              <path d="M56 42 l6 -18 4 12 8 -16 -2 20M118 28 l8 -16 -2 18 8 -12 -2 20" fill="none" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
            }
          }

          <!-- Cejas decididas -->
          <path d="M68 43 Q80 42 93 48" fill="none" stroke="#1a1433" stroke-width="4.5" stroke-linecap="round" />
          <path d="M132 43 Q120 42 107 48" fill="none" stroke="#1a1433" stroke-width="4.5" stroke-linecap="round" />

          <!-- Ojos shonen: iris grande, párpado grueso -->
          <g class="avatar-eye">
            <path d="M71 60 Q75 51 84 52 Q92 53 92 61 Q89 70 80 69 Q73 67 71 60 Z" fill="#ffffff" stroke="#1a1433" stroke-width="2" stroke-linejoin="round" />
            <ellipse cx="82.5" cy="61" rx="7.6" ry="8.8" [attr.fill]="'url(#' + uid + '-iris)'" stroke="#1a1433" stroke-width="1" />
            <ellipse cx="82.5" cy="62" rx="3" ry="4" fill="#111827" />
            <circle cx="79.5" cy="56.5" r="2.6" fill="#ffffff" />
            <circle cx="86" cy="65" r="1.1" fill="#ffffff" opacity="0.9" />
            <path d="M70 58 Q79 48 93 53" fill="none" stroke="#1a1433" stroke-width="4.2" stroke-linecap="round" />
            <path d="M73 66 Q80 71 89 67" fill="none" stroke="#1a1433" stroke-width="1.4" opacity="0.5" stroke-linecap="round" />
          </g>
          <g class="avatar-eye avatar-eye-right">
            <path d="M129 60 Q125 51 116 52 Q108 53 108 61 Q111 70 120 69 Q127 67 129 60 Z" fill="#ffffff" stroke="#1a1433" stroke-width="2" stroke-linejoin="round" />
            <ellipse cx="117.5" cy="61" rx="7.6" ry="8.8" [attr.fill]="'url(#' + uid + '-iris)'" stroke="#1a1433" stroke-width="1" />
            <ellipse cx="117.5" cy="62" rx="3" ry="4" fill="#111827" />
            <circle cx="120.5" cy="56.5" r="2.6" fill="#ffffff" />
            <circle cx="114" cy="65" r="1.1" fill="#ffffff" opacity="0.9" />
            <path d="M130 58 Q121 48 107 53" fill="none" stroke="#1a1433" stroke-width="4.2" stroke-linecap="round" />
            <path d="M127 66 Q120 71 111 67" fill="none" stroke="#1a1433" stroke-width="1.4" opacity="0.5" stroke-linecap="round" />
          </g>

          <!-- Nariz y sonrisa pícara -->
          <path d="M100 66 L97 76 L102 76" fill="none" stroke="#1a1433" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />
          <path d="M87 82 Q97 89 111 80" fill="none" stroke="#1a1433" stroke-width="3" stroke-linecap="round" />
          <path d="M91 84 Q98 88 105 82" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.4" stroke-linecap="round" />

          <!-- Mejillas cálidas -->
          <ellipse cx="76" cy="74" rx="7" ry="4" fill="#f97316" opacity="0.14" />
          <ellipse cx="124" cy="74" rx="7" ry="4" fill="#f97316" opacity="0.14" />

          <!-- Brillo del pelo -->
          <path d="M76 32 Q90 20 108 24" fill="none" [attr.stroke]="palette().hairLight" stroke-width="4" opacity="0.5" stroke-linecap="round" />
          <path d="M118 26 Q130 36 132 48" fill="none" [attr.stroke]="palette().hairLight" stroke-width="3" opacity="0.35" stroke-linecap="round" />
        </g>

        <!-- Accesorios -->
        @switch (hero.accessory) {
          @case ('gafas') {
            <circle cx="83" cy="61" r="12" fill="none" stroke="#0f172a" stroke-width="4" />
            <circle cx="117" cy="61" r="12" fill="none" stroke="#0f172a" stroke-width="4" />
            <path d="M95 61 L105 61M71 61 L66 61M129 61 L134 61" stroke="#0f172a" stroke-width="4" />
            <path d="M77 56 Q81 53 85 55M111 56 Q115 53 119 55" stroke="#ffffff" stroke-width="2" opacity="0.55" stroke-linecap="round" />
          }
          @case ('auriculares') {
            <path d="M60 60 C60 28 80 10 100 10 C120 10 140 28 140 60" fill="none" stroke="#0f172a" stroke-width="6" />
            <rect x="46" y="54" width="16" height="28" rx="8" fill="#38bdf8" stroke="#1a1433" stroke-width="3" />
            <rect x="138" y="54" width="16" height="28" rx="8" fill="#38bdf8" stroke="#1a1433" stroke-width="3" />
            <circle cx="54" cy="68" r="3" fill="#e0f2fe" class="avatar-spark" />
            <circle cx="146" cy="68" r="3" fill="#e0f2fe" class="avatar-spark" style="animation-delay: 0.4s" />
          }
          @case ('mascara') {
            <path d="M64 48 h72 v8 c0 12-9 18-20 18 H84 c-11 0-20-6-20-18 z" fill="#7c3aed" stroke="#1a1433" stroke-width="4" />
            <path d="M76 52 l10 10M124 52 l-10 10" stroke="#a78bfa" stroke-width="3" opacity="0.6" stroke-linecap="round" />
            <circle cx="82" cy="58" r="5" fill="#fef08a" />
            <circle cx="118" cy="58" r="5" fill="#fef08a" />
          }
          @case ('corona') {
            <!-- Corona de rey guerrero, apoyada sobre el pelo. -->
            <path d="M76 22 L80 4 L90 16 L100 0 L110 16 L120 4 L124 22 Z" [attr.fill]="'url(#' + uid + '-gold)'" stroke="#1a1433" stroke-width="3.5" stroke-linejoin="round" />
            <rect x="74" y="19" width="52" height="10" rx="4" [attr.fill]="'url(#' + uid + '-gold)'" stroke="#1a1433" stroke-width="3.5" />
            <path d="M84 21 L86 25 L90 21M110 21 L114 21 L116 25" fill="none" stroke="#b45309" stroke-width="1.6" opacity="0.7" />
            <circle cx="100" cy="24" r="3.4" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.4" class="avatar-spark" />
            <circle cx="100" cy="11" r="2.4" fill="#f0f9ff" stroke="#b45309" stroke-width="1" />
          }
          @case ('gafas-sol') {
            <path d="M66 50 h32 v14 H72 l-6-14zM134 50 h-32 v14 h26 l6-14z" fill="#0f172a" stroke="#1a1433" stroke-width="3" />
            <path d="M98 56 h4M66 53 h-8M134 53 h8" stroke="#0f172a" stroke-width="4" />
            <path d="M72 54 l9 6M110 54 l9 6" stroke="#67e8f9" stroke-width="2" opacity="0.65" stroke-linecap="round" />
          }
        }

        <!-- Mascota -->
        @if (hero.pet) {
          <g class="avatar-pet">
            @switch (hero.pet) {
              @case ('gato') {
                <ellipse cx="162" cy="232" rx="24" ry="15" fill="#fbbf24" stroke="#1a1433" stroke-width="4" />
                <circle cx="162" cy="210" r="16" fill="#fbbf24" stroke="#1a1433" stroke-width="4" />
                <path d="M150 200l4-12 9 8M174 200l-4-12-9 8" fill="#fbbf24" stroke="#1a1433" stroke-width="4" stroke-linejoin="round" />
                <ellipse cx="156" cy="210" rx="3" ry="4" fill="#1a1433" />
                <ellipse cx="168" cy="210" rx="3" ry="4" fill="#1a1433" />
                <circle cx="157" cy="208" r="1.4" fill="#ffffff" />
                <circle cx="169" cy="208" r="1.4" fill="#ffffff" />
                <path d="M159 217q3 3 6 0" fill="none" stroke="#1a1433" stroke-width="2" stroke-linecap="round" />
                <path d="M152 220l-8-3M172 220l8-3" stroke="#1a1433" stroke-width="2" stroke-linecap="round" />
              }
              @case ('dragon') {
                <path d="M142 230c-8-18 2-38 20-42 16-4 28 8 24 24-3 13-16 20-28 19z" fill="#34d399" stroke="#1a1433" stroke-width="4" />
                <path d="M148 234l-14 12 4-18M174 232l16 12-6-18" fill="#10b981" stroke="#1a1433" stroke-width="3" />
                <path d="M156 198l-4-16 12 10 10-14v20" fill="#6ee7b7" stroke="#1a1433" stroke-width="3" stroke-linejoin="round" />
                <ellipse cx="160" cy="214" rx="3" ry="4" fill="#1a1433" />
                <circle cx="161" cy="212" r="1.2" fill="#ffffff" />
                <path d="M146 226q-8-2-10 6 10 4 14-2" fill="#fbbf24" opacity="0.9" />
              }
              @case ('robot') {
                <rect x="138" y="196" width="46" height="40" rx="12" fill="#93c5fd" stroke="#1a1433" stroke-width="4" />
                <rect x="146" y="206" width="30" height="14" rx="7" fill="#0f172a" />
                <circle cx="154" cy="213" r="3" fill="#22d3ee" class="avatar-spark" />
                <circle cx="168" cy="213" r="3" fill="#22d3ee" class="avatar-spark" style="animation-delay: 0.4s" />
                <path d="M161 196v-10M153 186h16" fill="none" stroke="#1a1433" stroke-width="3" stroke-linecap="round" />
                <circle cx="161" cy="180" r="4" fill="#f472b6" stroke="#1a1433" stroke-width="2" />
              }
            }
          </g>
        }
      </svg>
    }
  `,
})
export class AvatarFigure {
  readonly config = input<AvatarConfig | null>(null);

  /** Identificador único para que los degradados no choquen entre avatares. */
  readonly uid = `avatar-${++avatarSequence}`;

  /** Configuración segura incluso cuando el usuario todavía no personalizó su héroe. */
  protected readonly hero = computed<AvatarConfig>(() => this.config() ?? DEFAULT_CONFIG);

  /** Sombras y luces derivadas de los colores elegidos por el jugador. */
  protected readonly palette = computed(() => {
    const hero = this.hero();
    return {
      skinLight: lighten(hero.skin, 0.22),
      skinShade: shade(hero.skin, 0.18),
      hairLight: lighten(hero.hairColor, 0.34),
      hairShade: shade(hero.hairColor, 0.3),
      outfitLight: lighten(hero.outfitColor, 0.26),
      outfitShade: shade(hero.outfitColor, 0.42),
    };
  });
}
