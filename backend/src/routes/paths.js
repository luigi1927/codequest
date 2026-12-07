import { Router } from 'express';
import { prisma } from '../db.js';
import { getStatusesForLevels } from '../lib/progress.js';

export const pathsRouter = Router();

function pathSummary(path) {
  const levelsCount = path.modules.reduce(
    (total, link) => total + link.module.levels.length,
    0,
  );
  return {
    id: path.id,
    title: path.title,
    description: path.description,
    architecture: path.architecture,
    icon: path.icon,
    orderIndex: path.orderIndex,
    language: path.language,
    modulesCount: path.modules.length,
    levelsCount,
  };
}

pathsRouter.get('/', async (_req, res) => {
  const paths = await prisma.learningPath.findMany({
    orderBy: [{ orderIndex: 'asc' }, { id: 'asc' }],
    include: {
      language: true,
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: {
          module: {
            include: { levels: { select: { id: true } } },
          },
        },
      },
    },
  });

  res.json(paths.map(pathSummary));
});

pathsRouter.get('/:id/journey', async (req, res) => {
  const pathId = Number(req.params.id);
  if (!Number.isInteger(pathId)) return res.status(400).json({ error: 'Id inválido' });

  const path = await prisma.learningPath.findUnique({
    where: { id: pathId },
    include: {
      language: true,
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: {
          module: {
            include: {
              levels: {
                orderBy: { orderIndex: 'asc' },
                include: {
                  _count: { select: { lessons: true } },
                  lessons: { select: { _count: { select: { challenges: true } } } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!path) return res.status(404).json({ error: 'Ruta no encontrada' });

  const allLevels = path.modules.flatMap((link) => link.module.levels);
  const statuses = await getStatusesForLevels(req.userId, allLevels);

  res.json({
    path: pathSummary(path),
    modules: path.modules.map((link) => ({
      id: link.module.id,
      title: link.module.title,
      description: link.module.description,
      kind: link.module.kind,
      orderIndex: link.orderIndex,
      levels: link.module.levels.map((level) => {
        const info = statuses.get(level.id);
        return {
          id: level.id,
          title: level.title,
          description: level.description,
          orderIndex: level.orderIndex,
          xpReward: level.xpReward,
          coinReward: level.coinReward,
          lessonsCount: level._count.lessons,
          challengesCount: level.lessons.reduce(
            (total, lesson) => total + lesson._count.challenges,
            0,
          ),
          requiredLevelId: level.requiredLevelId,
          status: info.status,
          score: info.score,
          attempts: info.attempts,
        };
      }),
    })),
  });
});
