import { Router } from 'express';
import { prisma } from '../db.js';
import { getStatusesForLevels, isModuleInUserPath } from '../lib/progress.js';

export const modulesRouter = Router();

modulesRouter.get('/:id/levels', async (req, res) => {
  const moduleId = Number(req.params.id);
  if (!Number.isInteger(moduleId)) return res.status(400).json({ error: 'Id inválido' });

  const module = await prisma.module.findUnique({ where: { id: moduleId } });
  if (!module) return res.status(404).json({ error: 'Módulo no encontrado' });

  if (!(await isModuleInUserPath(req.userId, module.id))) {
    return res.status(403).json({ error: 'Este módulo no pertenece a tu ruta actual. Elige otra ruta.' });
  }

  const levels = await prisma.level.findMany({
    where: { moduleId },
    orderBy: { orderIndex: 'asc' },
    include: {
      _count: { select: { lessons: true } },
      lessons: { select: { _count: { select: { challenges: true } } } },
    },
  });

  const statuses = await getStatusesForLevels(req.userId, levels);

  res.json({
    module: {
      id: module.id,
      title: module.title,
      description: module.description,
      orderIndex: module.orderIndex,
    },
    levels: levels.map((level) => {
      const info = statuses.get(level.id);
      return {
        id: level.id,
        title: level.title,
        description: level.description,
        orderIndex: level.orderIndex,
        xpReward: level.xpReward,
        coinReward: level.coinReward,
        lessonsCount: level._count.lessons,
        challengesCount: level.lessons.reduce((total, lesson) => total + lesson._count.challenges, 0),
        requiredLevelId: level.requiredLevelId,
        status: info.status,
        score: info.score,
        attempts: info.attempts,
      };
    }),
  });
});
