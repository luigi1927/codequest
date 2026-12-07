export const XP_PER_RANK = 300;

const RANK_TITLES = ['Aprendiz', 'Mago', 'Caballero', 'Archimago', 'Leyenda', 'Semidiós'];

export function rankFor(xp: number): number {
  return Math.floor(xp / XP_PER_RANK) + 1;
}

export function rankTitle(rank: number): string {
  return RANK_TITLES[Math.min(rank - 1, RANK_TITLES.length - 1)];
}
