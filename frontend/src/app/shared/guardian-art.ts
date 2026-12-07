import { Component, computed, input } from '@angular/core';

type GuardianKind = 'glitch' | 'insect' | 'kraken' | 'dragon' | 'oni' | 'robot';

const KIND_BY_ICON: Record<string, GuardianKind> = {
  '👾': 'glitch',
  '🦠': 'glitch',
  '🌀': 'glitch',
  '🐛': 'insect',
  '🕷️': 'insect',
  '🐙': 'kraken',
  '🦑': 'kraken',
  '🐲': 'dragon',
  '👹': 'oni',
  '💀': 'oni',
  '🧟': 'oni',
  '🤖': 'robot',
};

/**
 * Ilustración anime del guardián de la región.
 * Se dibuja en SVG para que escale sin perder nitidez y combine con los avatares.
 */
@Component({
  selector: 'app-guardian-art',
  standalone: true,
  template: `
    <svg
      viewBox="0 0 200 200"
      role="img"
      [attr.aria-label]="'Guardián ' + kind()"
      class="guardian-svg h-full w-full overflow-visible"
    >
      <!-- Aura y sombra flotante -->
      <ellipse cx="100" cy="178" rx="52" ry="12" fill="#000" opacity="0.35" />
      <circle class="guardian-aura" cx="100" cy="104" r="78" [attr.fill]="palette().aura" opacity="0.16" />
      <circle class="guardian-aura" cx="100" cy="104" r="60" [attr.fill]="palette().aura" opacity="0.14" />

      @switch (kind()) {
        @case ('glitch') {
          <!-- Fantasma glitch: masa pixelada con un ojo anime enorme -->
          <path
            d="M58 96c0-26 18-46 42-46s42 20 42 46v34l-14-10-14 14-14-12-14 12-14-14-14 10z"
            [attr.fill]="palette().body"
            stroke="#170d2e"
            stroke-width="6"
            stroke-linejoin="round"
          />
          <path
            d="M58 112c8 6 16 6 24 0 8 6 16 6 24 0 8 6 16 6 24 0v18l-14-10-14 14-14-12-14 12-14-14-14 10z"
            [attr.fill]="palette().shade"
            opacity="0.7"
          />
          <ellipse cx="86" cy="92" rx="19" ry="24" fill="#ffffff" stroke="#170d2e" stroke-width="5" />
          <ellipse cx="86" cy="95" rx="12" ry="16" class="guardian-eye" [attr.fill]="palette().eye" />
          <circle cx="81" cy="86" r="5" fill="#ffffff" />
          <circle cx="91" cy="102" r="2.5" fill="#ffffff" opacity="0.7" />
          <path d="M68 66q18-10 36 0" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M120 96q14 6 16 20" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M64 128l-8 12M136 124l10 10M100 146l-4 12" stroke="#170d2e" stroke-width="5" stroke-linecap="round" />
          <rect x="46" y="108" width="10" height="6" [attr.fill]="palette().eye" opacity="0.85" />
          <rect x="146" y="96" width="8" height="6" [attr.fill]="palette().eye" opacity="0.6" />
          <rect x="40" y="124" width="6" height="4" [attr.fill]="palette().eye" opacity="0.5" />
        }
        @case ('insect') {
          <!-- Arácnido/larva con ojos múltiples y patas afiladas -->
          <g stroke="#170d2e" stroke-width="6" stroke-linecap="round" fill="none">
            <path d="M62 96q-22-10-28-30M64 112q-24 2-34 20M70 126q-16 12-18 30" />
            <path d="M138 96q22-10 28-30M136 112q24 2 34 20M130 126q16 12 18 30" />
          </g>
          <ellipse cx="100" cy="112" rx="46" ry="38" [attr.fill]="palette().body" stroke="#170d2e" stroke-width="6" />
          <path d="M56 112q44 26 88 0v18q-44 22-88 0z" [attr.fill]="palette().shade" opacity="0.75" />
          <ellipse cx="100" cy="88" rx="34" ry="30" [attr.fill]="palette().head" stroke="#170d2e" stroke-width="6" />
          <path d="M82 66l-6-16M118 66l6-16" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <circle cx="76" cy="62" r="6" [attr.fill]="palette().eye" stroke="#170d2e" stroke-width="3" />
          <circle cx="124" cy="62" r="6" [attr.fill]="palette().eye" stroke="#170d2e" stroke-width="3" />
          <ellipse cx="86" cy="88" rx="12" ry="15" fill="#ffffff" stroke="#170d2e" stroke-width="4" />
          <ellipse cx="114" cy="88" rx="12" ry="15" fill="#ffffff" stroke="#170d2e" stroke-width="4" />
          <circle cx="86" cy="90" r="7" class="guardian-eye" [attr.fill]="palette().eye" />
          <circle cx="114" cy="90" r="7" class="guardian-eye" [attr.fill]="palette().eye" />
          <circle cx="83" cy="86" r="2.5" fill="#ffffff" />
          <circle cx="111" cy="86" r="2.5" fill="#ffffff" />
          <path d="M88 112q12 10 24 0" fill="none" stroke="#170d2e" stroke-width="5" stroke-linecap="round" />
          <path d="M94 118l6 8 6-8" fill="#fff" stroke="#170d2e" stroke-width="3" stroke-linejoin="round" />
        }
        @case ('kraken') {
          <!-- Pulpo abisal con tentáculos curvados y ojo brillante -->
          <g [attr.fill]="palette().shade" stroke="#170d2e" stroke-width="5" stroke-linejoin="round">
            <path d="M70 126q-30 6-34 34 20-6 26-18 2 18 14 26 4-20 0-30z" />
            <path d="M130 126q30 6 34 34-20-6-26-18-2 18-14 26-4-20 0-30z" />
            <path d="M84 138q-10 24-2 40 10-12 12-28z" />
            <path d="M116 138q10 24 2 40-10-12-12-28z" />
          </g>
          <ellipse cx="100" cy="98" rx="52" ry="44" [attr.fill]="palette().body" stroke="#170d2e" stroke-width="6" />
          <path d="M52 100q48 30 96 0v16q-48 26-96 0z" [attr.fill]="palette().shade" opacity="0.6" />
          <ellipse cx="100" cy="94" rx="26" ry="28" fill="#ffffff" stroke="#170d2e" stroke-width="5" />
          <ellipse cx="100" cy="97" rx="15" ry="19" class="guardian-eye" [attr.fill]="palette().eye" />
          <circle cx="94" cy="87" r="5" fill="#ffffff" />
          <circle cx="105" cy="106" r="2.5" fill="#ffffff" opacity="0.8" />
          <path d="M74 68q26-16 52 0" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M78 128q10 8 22 8t22-8" fill="none" stroke="#170d2e" stroke-width="5" stroke-linecap="round" />
          <circle cx="62" cy="118" r="4" [attr.fill]="palette().eye" opacity="0.8" />
          <circle cx="138" cy="118" r="4" [attr.fill]="palette().eye" opacity="0.8" />
        }
        @case ('dragon') {
          <!-- Dragón anime: cuernos, colmillo y ojo rasgado -->
          <path d="M56 132q-26-18-24-48 16 10 22 24 4-22 22-34-2 20 8 32z" [attr.fill]="palette().shade" stroke="#170d2e" stroke-width="5" stroke-linejoin="round" />
          <path d="M144 132q26-18 24-48-16 10-22 24-4-22-22-34 2 20-8 32z" [attr.fill]="palette().shade" stroke="#170d2e" stroke-width="5" stroke-linejoin="round" />
          <path
            d="M100 48c30 0 50 22 50 50 0 30-22 50-50 50s-50-20-50-50c0-28 20-50 50-50z"
            [attr.fill]="palette().body"
            stroke="#170d2e"
            stroke-width="6"
          />
          <path d="M56 104q44 34 88 0v14q-44 30-88 0z" [attr.fill]="palette().shade" opacity="0.65" />
          <path d="M70 72l-14-26 26 12M130 72l14-26-26 12" [attr.fill]="palette().horn" stroke="#170d2e" stroke-width="5" stroke-linejoin="round" />
          <path d="M78 86q22-14 44 0-6 18-22 18t-22-18z" fill="#ffffff" stroke="#170d2e" stroke-width="5" stroke-linejoin="round" />
          <ellipse cx="100" cy="92" rx="7" ry="12" class="guardian-eye" [attr.fill]="palette().eye" />
          <circle cx="97" cy="87" r="2.5" fill="#ffffff" />
          <path d="M78 74q22-12 44 0" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M84 124q16 12 32 0" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M90 126l4 12 5-10M110 126l-4 12-5-10" fill="#ffffff" stroke="#170d2e" stroke-width="3" stroke-linejoin="round" />
          <path d="M64 118q-8 6-8 16M136 118q8 6 8 16" stroke="#170d2e" stroke-width="5" stroke-linecap="round" />
        }
        @case ('oni') {
          <!-- Oni/demonio con cuernos, colmillos y ojos encendidos -->
          <path d="M58 96q-18-18-12-44 18 8 24 28zM142 96q18-18 12-44-18 8-24 28z" [attr.fill]="palette().horn" stroke="#170d2e" stroke-width="5" stroke-linejoin="round" />
          <path
            d="M100 44c30 0 48 22 48 50 0 32-20 54-48 54s-48-22-48-54c0-28 18-50 48-50z"
            [attr.fill]="palette().body"
            stroke="#170d2e"
            stroke-width="6"
          />
          <path d="M54 96q46 30 92 0v20q-46 26-92 0z" [attr.fill]="palette().shade" opacity="0.6" />
          <path d="M74 86q10-10 22 0-6 12-22 0zM126 86q-10-10-22 0 6 12 22 0z" class="guardian-eye" [attr.fill]="palette().eye" stroke="#170d2e" stroke-width="4" stroke-linejoin="round" />
          <circle cx="84" cy="88" r="3" fill="#fff7ed" />
          <circle cx="116" cy="88" r="3" fill="#fff7ed" />
          <path d="M74 74q12-8 24-2M126 74q-12-8-24-2" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M82 122q18 14 36 0" fill="none" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <path d="M88 124l4 14 6-12M112 124l-4 14-6-12" fill="#ffffff" stroke="#170d2e" stroke-width="3" stroke-linejoin="round" />
          <path d="M100 62l6 8-6 8-6-8z" [attr.fill]="palette().eye" opacity="0.8" />
        }
        @case ('robot') {
          <!-- Mecha con visor luminoso y antena -->
          <path d="M100 30v22" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <circle cx="100" cy="26" r="8" [attr.fill]="palette().eye" stroke="#170d2e" stroke-width="4" />
          <path d="M56 74h88l10 30-12 44H58L46 104z" [attr.fill]="palette().body" stroke="#170d2e" stroke-width="6" stroke-linejoin="round" />
          <path d="M52 110h96l-6 38H58z" [attr.fill]="palette().shade" opacity="0.7" />
          <rect x="62" y="86" width="76" height="30" rx="14" fill="#0b1020" stroke="#170d2e" stroke-width="5" />
          <rect x="70" y="94" width="60" height="12" rx="6" class="guardian-eye" [attr.fill]="palette().eye" />
          <rect x="74" y="96" width="18" height="4" rx="2" fill="#ffffff" opacity="0.85" />
          <path d="M76 132h48" stroke="#170d2e" stroke-width="5" stroke-linecap="round" />
          <path d="M82 132v10M100 132v12M118 132v10" stroke="#170d2e" stroke-width="4" stroke-linecap="round" />
          <path d="M46 96l-14 10M154 96l14 10" stroke="#170d2e" stroke-width="6" stroke-linecap="round" />
          <circle cx="46" cy="132" r="5" [attr.fill]="palette().eye" opacity="0.8" />
          <circle cx="154" cy="132" r="5" [attr.fill]="palette().eye" opacity="0.8" />
        }
      }
    </svg>
  `,
})
export class GuardianArt {
  readonly icon = input('👾');

  readonly kind = computed<GuardianKind>(() => KIND_BY_ICON[this.icon()] ?? 'glitch');

  readonly palette = computed(() => {
    switch (this.kind()) {
      case 'insect':
        return { body: '#84cc16', head: '#bef264', shade: '#4d7c0f', eye: '#f0fdf4', horn: '#a3e635', aura: '#a3e635' };
      case 'kraken':
        return { body: '#d946ef', head: '#e879f9', shade: '#86198f', eye: '#fdf4ff', horn: '#f0abfc', aura: '#e879f9' };
      case 'dragon':
        return { body: '#fb7185', head: '#fda4af', shade: '#9f1239', eye: '#fef08a', horn: '#fbbf24', aura: '#fb7185' };
      case 'oni':
        return { body: '#f97316', head: '#fb923c', shade: '#9a3412', eye: '#fde047', horn: '#fca5a5', aura: '#fb923c' };
      case 'robot':
        return { body: '#94a3b8', head: '#cbd5e1', shade: '#475569', eye: '#22d3ee', horn: '#38bdf8', aura: '#38bdf8' };
      default:
        return { body: '#818cf8', head: '#a5b4fc', shade: '#4338ca', eye: '#22d3ee', horn: '#c4b5fd', aura: '#818cf8' };
    }
  });
}
