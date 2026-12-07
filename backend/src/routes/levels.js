import { Router } from 'express';
import { prisma } from '../db.js';
import { getLevelStatus, isLevelInUserPath } from '../lib/progress.js';

export const levelsRouter = Router();

levelsRouter.get('/:id/lessons', async (req, res) => {
  const levelId = Number(req.params.id);
  if (!Number.isInteger(levelId)) return res.status(400).json({ error: 'Id inválido' });

  const level = await prisma.level.findUnique({
    where: { id: levelId },
    include: {
      module: { select: { id: true, title: true } },
      lessons: {
        orderBy: { orderIndex: 'asc' },
        include: {
          challenges: {
            orderBy: { id: 'asc' },
            select: { id: true, type: true, question: true, optionsJson: true },
          },
        },
      },
    },
  });

  if (!level) return res.status(404).json({ error: 'Nivel no encontrado' });

  if (!(await isLevelInUserPath(req.userId, level.id))) {
    return res.status(403).json({ error: 'Este nivel no pertenece a tu ruta actual. Elige otra ruta.' });
  }

  const status = await getLevelStatus(req.userId, level);
  if (status === 'locked') {
    return res.status(403).json({ error: 'Completa el nivel anterior para desbloquear este nivel' });
  }

  const challengeIds = level.lessons.flatMap((lesson) => lesson.challenges.map((challenge) => challenge.id));
  const solved = await prisma.userChallenge.findMany({
    where: { userId: req.userId, challengeId: { in: challengeIds }, isCorrect: true },
    select: { challengeId: true },
  });

  res.json({
    id: level.id,
    title: level.title,
    description: level.description,
    xpReward: level.xpReward,
    coinReward: level.coinReward,
    status,
    module: level.module,
    correctChallengeIds: solved.map((item) => item.challengeId),
    lessons: level.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      contentMarkdown: lesson.contentMarkdown,
      orderIndex: lesson.orderIndex,
      challenges: lesson.challenges,
    })),
  });
});
