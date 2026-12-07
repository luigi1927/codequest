import { User } from '../core/models';

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: (user: User) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'primer-paso',
    icon: '🌱',
    title: 'Primer paso',
    description: 'Completa tu primer nivel.',
    unlocked: (user) => (user.stats?.levelsCompleted ?? 0) >= 1,
  },
  {
    id: 'cazador',
    icon: '🎯',
    title: 'Cazador de retos',
    description: 'Acierta 10 retos.',
    unlocked: (user) => (user.stats?.challengesSolved ?? 0) >= 10,
  },
  {
    id: 'racha',
    icon: '🔥',
    title: 'En llamas',
    description: 'Mantén una racha de 3 días.',
    unlocked: (user) => (user.streakDays ?? 0) >= 3,
  },
  {
    id: 'coleccionista',
    icon: '🎨',
    title: 'Coleccionista',
    description: 'Consigue 2 avatares.',
    unlocked: (user) => (user.ownedAvatarIds?.length ?? 0) >= 2,
  },
  {
    id: 'arquitecto',
    icon: '🏰',
    title: 'Arquitecto',
    description: 'Completa 8 niveles en una ruta con arquitectura.',
    unlocked: (user) =>
      Boolean(user.path?.architecture) && (user.stats?.levelsCompleted ?? 0) >= 8,
  },
  {
    id: 'leyenda',
    icon: '🌟',
    title: 'Leyenda',
    description: 'Alcanza 2000 XP.',
    unlocked: (user) => (user.xpTotal ?? 0) >= 2000,
  },
];
