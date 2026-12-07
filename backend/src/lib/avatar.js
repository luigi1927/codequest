// Paletas y reglas del estudio de avatar. El cliente pinta el héroe por capas
// usando estos mismos valores; el servidor valida que no se pueda equipar algo
// que el usuario no haya comprado.
export const SKIN_COLORS = ['#f8d9c0', '#eab38c', '#c98a5b', '#8d5a3b', '#5f3b26', '#b8e0a8', '#b5d8f6'];
export const HAIR_COLORS = ['#2b2118', '#5a3a22', '#8b5a2b', '#d9a441', '#c2410c', '#6d28d9', '#0ea5e9', '#e11d48', '#f8fafc'];
export const OUTFIT_COLORS = ['#7c3aed', '#2563eb', '#059669', '#e11d48', '#f59e0b', '#0f172a', '#f8fafc'];

export const DEFAULT_AVATAR_CONFIG = {
  skin: '#f8d9c0',
  hair: 'corto',
  hairColor: '#2b2118',
  outfit: 'camiseta',
  outfitColor: '#7c3aed',
  armor: null,
  accessory: null,
  aura: null,
  pet: null,
};

const ITEM_SLOTS = {
  hair: 'hair',
  outfit: 'outfit',
  armor: 'armor',
  accessory: 'accessory',
  aura: 'aura',
  pet: 'pet',
};

export function normalizeConfig(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    skin: SKIN_COLORS.includes(source.skin) ? source.skin : DEFAULT_AVATAR_CONFIG.skin,
    hair: typeof source.hair === 'string' ? source.hair : DEFAULT_AVATAR_CONFIG.hair,
    hairColor: HAIR_COLORS.includes(source.hairColor)
      ? source.hairColor
      : DEFAULT_AVATAR_CONFIG.hairColor,
    outfit: typeof source.outfit === 'string' ? source.outfit : DEFAULT_AVATAR_CONFIG.outfit,
    outfitColor: OUTFIT_COLORS.includes(source.outfitColor)
      ? source.outfitColor
      : DEFAULT_AVATAR_CONFIG.outfitColor,
    armor: typeof source.armor === 'string' ? source.armor : null,
    accessory: typeof source.accessory === 'string' ? source.accessory : null,
    aura: typeof source.aura === 'string' ? source.aura : null,
    pet: typeof source.pet === 'string' ? source.pet : null,
  };
}

export function configForUser(user) {
  return normalizeConfig(user?.avatarConfig);
}

// Devuelve un error legible o null si la configuración es válida.
export function validateConfig(config, items, ownedSlugs) {
  if (!SKIN_COLORS.includes(config.skin)) return 'Color de piel inválido';
  if (!HAIR_COLORS.includes(config.hairColor)) return 'Color de pelo inválido';
  if (!OUTFIT_COLORS.includes(config.outfitColor)) return 'Color de ropa inválido';

  const bySlug = new Map(items.map((item) => [item.slug, item]));

  for (const [slot, category] of Object.entries(ITEM_SLOTS)) {
    const slug = config[slot];
    if (slug == null) continue;
    const item = bySlug.get(slug);
    if (!item) return `La pieza "${slug}" no existe`;
    if (item.category !== category) return `La pieza "${item.name}" no va en esa ranura`;
    if (item.priceCoins > 0 && !ownedSlugs.has(item.slug)) {
      return `Todavía no tienes "${item.name}"`;
    }
  }

  return null;
}
