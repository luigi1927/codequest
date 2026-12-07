import { prisma } from '../db.js';

export const DAILY_MISSIONS = [
  {
    key: 'retos',
    title: 'Resuelve 3 retos',
    description: 'Acierta 3 retos hoy para ganar una recompensa extra.',
    icon: '🧠',
    target: 3,
    xp: 30,
    coins: 40,
  },
  {
    key: 'nivel',
    title: 'Completa un nivel',
    description: 'Termina todos los retos de un nivel hoy.',
    icon: '🏆',
    target: 1,
    xp: 40,
    coins: 60,
  },
  {
    key: 'cofre',
    title: 'Abre el cofre diario',
    description: 'Reclama el cofre de hoy y mantén tu racha.',
    icon: '🎁',
    target: 1,
    xp: 10,
    coins: 20,
  },
];

export function isoDay(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function dateOnly(iso) {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function startOfUtcDay() {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return start;
}

export async function missionProgress(userId, key, user) {
  if (key === 'retos') {
    return prisma.userChallenge.count({
      where: { userId, isCorrect: true, answeredAt: { gte: startOfUtcDay() } },
    });
  }
  if (key === 'nivel') {
    return prisma.userProgress.count({
      where: { userId, status: 'completed', completedAt: { gte: startOfUtcDay() } },
    });
  }
  if (key === 'cofre') {
    return user?.lastChestDate && isoDay(user.lastChestDate) === isoDay() ? 1 : 0;
  }
  return 0;
}
