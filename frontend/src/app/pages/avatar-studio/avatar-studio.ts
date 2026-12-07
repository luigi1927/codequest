import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { GameService, errorMessage } from '../../core/game.service';
import { SoundService } from '../../core/sound.service';
import {
  AvatarCategory,
  AvatarConfig,
  AvatarStudio,
  AvatarStudioItem,
} from '../../core/models';
import { AvatarFigure } from '../../shared/avatar-figure';
import { Confetti } from '../../shared/confetti';

const SKIN_COLORS = [
  '#f8d9c0',
  '#eab38c',
  '#c98a5b',
  '#8d5a3b',
  '#5f3b26',
  '#b8e0a8',
  '#b5d8f6',
];
const HAIR_COLORS = [
  '#2b2118',
  '#5a3a22',
  '#8b5a2b',
  '#d9a441',
  '#c2410c',
  '#6d28d9',
  '#0ea5e9',
  '#e11d48',
  '#f8fafc',
];
const OUTFIT_COLORS = [
  '#7c3aed',
  '#2563eb',
  '#059669',
  '#e11d48',
  '#f59e0b',
  '#0f172a',
  '#f8fafc',
];

const CATEGORIES: {
  key: AvatarCategory;
  label: string;
  icon: string;
  slot: keyof AvatarConfig;
}[] = [
  { key: 'hair', label: 'Pelo', icon: '💇', slot: 'hair' },
  { key: 'outfit', label: 'Ropa', icon: '👕', slot: 'outfit' },
  { key: 'armor', label: 'Armadura', icon: '🛡️', slot: 'armor' },
  { key: 'accessory', label: 'Accesorio', icon: '👓', slot: 'accessory' },
  { key: 'aura', label: 'Aura', icon: '✨', slot: 'aura' },
  { key: 'pet', label: 'Mascota', icon: '🐲', slot: 'pet' },
];

@Component({
  selector: 'app-avatar-studio',
  standalone: true,
  imports: [RouterLink, AvatarFigure, Confetti],
  template: `
    <a
      routerLink="/dashboard"
      class="inline-flex items-center gap-1 font-display text-sm font-extrabold text-indigo-200/60 transition hover:text-white"
    >
      ← Volver al mapa
    </a>

    <section class="card mt-4 overflow-hidden">
      <div class="gradient-flow bg-gradient-to-r from-brand via-indigo-600 to-sky p-5 text-white sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-xs font-extrabold uppercase tracking-widest text-white/60">Estudio de héroe</p>
            <h1 class="text-3xl">🎨 Crea tu leyenda</h1>
            <p class="mt-1 max-w-xl text-sm font-semibold text-white/75">
              Cambia el pelo, la ropa, la armadura y hasta tu mascota. Todo lo que ganas en los retos se puede lucir.
            </p>
          </div>
          <span class="chip border-2 border-white/40 bg-white/20 text-base text-white">
            🪙 {{ auth.user()?.coins ?? 0 }} monedas
          </span>
        </div>
      </div>

      @if (notice(); as note) {
        <div
          class="pop-in mx-5 mt-4 rounded-2xl border-[3px] px-4 py-3 text-sm font-bold"
          [class]="
            note.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-rose-300 bg-rose-50 text-rose-800'
          "
        >
          {{ note.type === 'ok' ? '✅' : '⚠️' }} {{ note.text }}
        </div>
      }

      @if (loading()) {
        <div class="grid gap-5 p-5 lg:grid-cols-[320px_1fr]">
          <div class="h-80 animate-pulse rounded-3xl bg-indigo-100"></div>
          <div class="h-80 animate-pulse rounded-3xl bg-indigo-50"></div>
        </div>
      } @else if (studio(); as data) {
        <div class="grid gap-5 p-5 lg:grid-cols-[320px_1fr]">
          <div
            class="dojo-stage relative overflow-hidden rounded-3xl border-[3px] border-amber-300/60 p-4 shadow-[inset_0_0_60px_rgba(251,191,36,0.35)]"
          >
            <span class="dojo-rays pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"></span>
            <span class="pointer-events-none absolute left-1/2 top-10 h-52 w-52 -translate-x-1/2 rounded-full bg-amber-200/70 blur-3xl"></span>
            <span class="pointer-events-none absolute -left-6 top-8 h-24 w-24 rounded-full bg-cyan-300/50 blur-2xl"></span>
            <span class="pointer-events-none absolute -right-4 bottom-24 h-28 w-28 rounded-full bg-fuchsia-300/40 blur-2xl"></span>
            <span class="dojo-platform pointer-events-none absolute inset-x-6 bottom-16 h-8 rounded-full"></span>
            <div class="relative mx-auto h-80 w-full max-w-72">
              <app-avatar-figure
                [config]="config()"
                class="bob relative block h-full w-full drop-shadow-[0_14px_24px_rgba(180,83,9,0.35)]"
              />
            </div>

            <div class="mt-3 grid grid-cols-2 gap-2">
              <button type="button" class="btn btn-primary text-sm" [disabled]="saving()" (click)="save()">
                @if (saving()) {
                  <span class="animate-pulse">Guardando…</span>
                } @else {
                  💾 Guardar
                }
              </button>
              <a routerLink="/dashboard" class="btn btn-ghost text-sm">Ver en el mapa</a>
            </div>
            <p class="mt-2 text-center text-[11px] font-bold uppercase tracking-wide text-ink/40">
              Se guarda en tu cuenta para siempre
            </p>
          </div>

          <div>
            <div class="flex flex-wrap gap-2">
              @for (category of categories; track category.key) {
                <button
                  type="button"
                  class="chip border-2 transition"
                  [class]="
                    activeCategory() === category.key
                      ? 'border-brand bg-brand text-white'
                      : 'border-ink/10 bg-white text-ink/60 hover:border-brand/40'
                  "
                  (click)="activeCategory.set(category.key)"
                >
                  {{ category.icon }} {{ category.label }}
                </button>
              }
            </div>

            <div class="rise-stagger mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              @for (item of itemsFor(activeCategory()); track item.slug) {
                <button
                  type="button"
                  class="hover-lift group relative flex items-center gap-2 rounded-2xl border-[3px] p-2.5 text-left transition disabled:cursor-not-allowed"
                  [class]="tileClasses(item)"
                  [disabled]="busyItem() !== null"
                  (click)="chooseItem(item)"
                >
                  <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm">
                    {{ item.icon }}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-display text-sm font-extrabold">{{ item.name }}</span>
                    @if (item.owned) {
                      <span class="text-[11px] font-bold uppercase tracking-wide text-emerald-600">Disponible</span>
                    } @else {
                      <span class="text-[11px] font-bold uppercase tracking-wide text-amber-600">
                        🪙 {{ item.priceCoins }} monedas
                      </span>
                    }
                  </span>
                  @if (isEquipped(item)) {
                    <span class="text-lg">✅</span>
                  } @else if (busyItem() === item.slug) {
                    <span class="animate-pulse text-lg">⏳</span>
                  } @else if (!item.owned) {
                    <span class="text-lg">🔒</span>
                  }
                </button>
              } @empty {
                <p class="col-span-full py-6 text-center text-sm font-semibold text-ink/45">
                  No hay piezas en esta categoría.
                </p>
              }

              @if (canClear(activeCategory())) {
                <button
                  type="button"
                  class="flex items-center gap-2 rounded-2xl border-[3px] border-dashed border-ink/15 bg-white/60 p-2.5 text-left transition hover:border-rose-300 hover:bg-rose-50"
                  (click)="clearSlot(activeCategory())"
                >
                  <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm">🚫</span>
                  <span>
                    <span class="block font-display text-sm font-extrabold">Quitar</span>
                    <span class="text-[11px] font-bold uppercase tracking-wide text-ink/40">Sin pieza</span>
                  </span>
                </button>
              }
            </div>

            <div class="mt-5 grid gap-4 sm:grid-cols-3">
              <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-3">
                <p class="text-xs font-extrabold uppercase tracking-widest text-ink/45">Color de piel</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (color of skinColors; track color) {
                    <button
                      type="button"
                      class="h-8 w-8 rounded-full border-[3px] transition hover:scale-110"
                      [class]="config().skin === color ? 'border-brand ring-2 ring-brand/30' : 'border-white shadow'"
                      [style.background]="color"
                      [attr.aria-label]="'Piel ' + color"
                      (click)="setColor('skin', color)"
                    ></button>
                  }
                </div>
              </div>

              <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-3">
                <p class="text-xs font-extrabold uppercase tracking-widest text-ink/45">Color de pelo</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (color of hairColors; track color) {
                    <button
                      type="button"
                      class="h-8 w-8 rounded-full border-[3px] transition hover:scale-110"
                      [class]="config().hairColor === color ? 'border-brand ring-2 ring-brand/30' : 'border-white shadow'"
                      [style.background]="color"
                      [attr.aria-label]="'Pelo ' + color"
                      (click)="setColor('hairColor', color)"
                    ></button>
                  }
                </div>
              </div>

              <div class="rounded-2xl border-[3px] border-ink/10 bg-white p-3">
                <p class="text-xs font-extrabold uppercase tracking-widest text-ink/45">Color de ropa</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (color of outfitColors; track color) {
                    <button
                      type="button"
                      class="h-8 w-8 rounded-full border-[3px] transition hover:scale-110"
                      [class]="config().outfitColor === color ? 'border-brand ring-2 ring-brand/30' : 'border-white shadow'"
                      [style.background]="color"
                      [attr.aria-label]="'Ropa ' + color"
                      (click)="setColor('outfitColor', color)"
                    ></button>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      } @else {
        <div class="p-8 text-center">
          <p class="font-bold text-rose-600">⚠️ {{ loadError() }}</p>
          <button type="button" class="btn btn-primary mt-4" (click)="load()">Reintentar</button>
        </div>
      }
    </section>

    @if (party()) {
      <app-confetti />
    }
  `,
})
export class AvatarStudioPage implements OnInit, OnDestroy {
  private readonly game = inject(GameService);
  private readonly sound = inject(SoundService);
  protected readonly auth = inject(AuthService);

  readonly categories = CATEGORIES;
  readonly skinColors = SKIN_COLORS;
  readonly hairColors = HAIR_COLORS;
  readonly outfitColors = OUTFIT_COLORS;

  readonly studio = signal<AvatarStudio | null>(null);
  readonly config = signal<AvatarConfig>({
    skin: '#f8d9c0',
    hair: 'corto',
    hairColor: '#2b2118',
    outfit: 'camiseta',
    outfitColor: '#7c3aed',
    armor: null,
    accessory: null,
    aura: null,
    pet: null,
  });
  readonly activeCategory = signal<AvatarCategory>('hair');
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly saving = signal(false);
  readonly busyItem = signal<string | null>(null);
  readonly notice = signal<{ type: 'ok' | 'error'; text: string } | null>(null);
  readonly party = signal(false);

  private noticeTimer?: ReturnType<typeof setTimeout>;
  private partyTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    if (this.partyTimer) clearTimeout(this.partyTimer);
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.game.getAvatarStudio().subscribe({
      next: (studio) => {
        this.studio.set(studio);
        this.config.set({ ...studio.config });
        this.loading.set(false);
      },
      error: (error) => {
        this.loadError.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  itemsFor(category: AvatarCategory): AvatarStudioItem[] {
    return (this.studio()?.items ?? []).filter((item) => item.category === category);
  }

  isEquipped(item: AvatarStudioItem): boolean {
    return (this.config() as unknown as Record<string, string | null>)[item.category] === item.slug;
  }

  canClear(category: AvatarCategory): boolean {
    const slot = CATEGORIES.find((entry) => entry.key === category)?.slot;
    return slot != null && ['armor', 'accessory', 'aura', 'pet'].includes(String(slot));
  }

  chooseItem(item: AvatarStudioItem): void {
    if (this.busyItem()) return;

    if (item.owned) {
      this.equip(item);
      return;
    }

    this.busyItem.set(item.slug);
    this.game.buyAvatarItem(item.slug).subscribe({
      next: ({ item: bought }) => {
        this.studio.update((studio) =>
          studio
            ? {
                ...studio,
                items: studio.items.map((entry) =>
                  entry.slug === bought.slug ? { ...entry, owned: true } : entry,
                ),
              }
            : studio,
        );
        this.busyItem.set(null);
        this.sound.play('coin');
        this.party.set(true);
        if (this.partyTimer) clearTimeout(this.partyTimer);
        this.partyTimer = setTimeout(() => this.party.set(false), 1800);
        this.showNotice('ok', `¡Compraste ${item.name}! Ahora puedes equiparla.`);
        this.equip(item);
      },
      error: (error) => {
        this.busyItem.set(null);
        this.showNotice('error', errorMessage(error));
      },
    });
  }

  equip(item: AvatarStudioItem): void {
    this.config.update((config) => ({ ...config, [item.category]: item.slug }));
    this.sound.play('click');
  }

  clearSlot(category: AvatarCategory): void {
    const slot = CATEGORIES.find((entry) => entry.key === category)?.slot;
    if (!slot) return;
    this.config.update((config) => ({ ...config, [slot]: null }));
    this.sound.play('click');
  }

  setColor(key: 'skin' | 'hairColor' | 'outfitColor', color: string): void {
    this.config.update((config) => ({ ...config, [key]: color }));
    this.sound.play('click');
  }

  save(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.game.saveAvatarConfig(this.config()).subscribe({
      next: () => {
        this.saving.set(false);
        this.sound.play('level');
        this.showNotice('ok', '¡Tu héroe quedó guardado! Aparecerá en el mapa y en el ranking.');
      },
      error: (error) => {
        this.saving.set(false);
        this.showNotice('error', errorMessage(error));
      },
    });
  }

  tileClasses(item: AvatarStudioItem): string {
    if (this.isEquipped(item)) return 'border-brand bg-brand/10';
    if (!item.owned) return 'border-ink/10 bg-indigo-50/40 hover:border-amber-300 hover:bg-amber-50';
    return 'border-ink/10 bg-white hover:border-brand/40 hover:bg-indigo-50';
  }

  private showNotice(type: 'ok' | 'error', text: string): void {
    if (this.noticeTimer) clearTimeout(this.noticeTimer);
    this.notice.set({ type, text });
    this.noticeTimer = setTimeout(() => this.notice.set(null), 3400);
  }
}
