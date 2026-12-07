import { prisma } from '../db.js';

export const CHALLENGE_XP = 20;
export const CHALLENGE_COINS = 10;

// El estado real de un nivel se deriva del progreso del nivel anterior.
// Así, si un nivel se completó antes de crear las filas de los siguientes,
// igual se desbloquean.
function deriveStatus(level, row, rowsByLevel) {
  if (row?.status === 'completed') return 'completed';
  if (level.requiredLevelId == null) return 'available';
  const required = rowsByLevel.get(level.requiredLevelId);
  return required?.status === 'completed' ? 'available' : 'locked';
}

export async function getStatusesForLevels(userId, levels) {
  const neededIds = new Set(levels.map((level) => level.id));
  for (const level of levels) {
    if (level.requiredLevelId != null) neededIds.add(level.requiredLevelId);
  }

  const rows = await prisma.userProgress.findMany({
    where: { userId, levelId: { in: [...neededIds] } },
  });
  const rowsByLevel = new Map(rows.map((row) => [row.levelId, row]));
  return new Map(
    levels.map((level) => [
      level.id,
      {
        status: deriveStatus(level, rowsByLevel.get(level.id), rowsByLevel),
        score: rowsByLevel.get(level.id)?.score ?? 0,
        attempts: rowsByLevel.get(level.id)?.attempts ?? 0,
      },
    ]),
  );
}

export async function getLevelStatus(userId, level) {
  const statuses = await getStatusesForLevels(userId, [
    { id: level.id, requiredLevelId: level.requiredLevelId },
  ]);
  return statuses.get(level.id).status;
}

// Una ruta agrupa módulos. El usuario solo puede jugar niveles de su ruta.
export async function getPathLevelIds(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { pathId: true },
  });
  if (!user?.pathId) return null;

  const links = await prisma.pathModule.findMany({
    where: { pathId: user.pathId },
    select: { moduleId: true },
  });
  if (links.length === 0) return new Set();

  const levels = await prisma.level.findMany({
    where: { moduleId: { in: links.map((link) => link.moduleId) } },
    select: { id: true },
  });
  return new Set(levels.map((level) => level.id));
}

export async function isLevelInUserPath(userId, levelId) {
  const ids = await getPathLevelIds(userId);
  return ids !== null && ids.has(levelId);
}

export async function isModuleInUserPath(userId, moduleId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { pathId: true },
  });
  if (!user?.pathId) return false;
  const link = await prisma.pathModule.findUnique({
    where: { pathId_moduleId: { pathId: user.pathId, moduleId } },
  });
  return Boolean(link);
}
