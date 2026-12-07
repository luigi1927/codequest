import { Router } from 'express';
import { prisma } from '../db.js';
import { CHALLENGE_COINS, CHALLENGE_XP, getLevelStatus, isLevelInUserPath } from '../lib/progress.js';
import { serializeUser, userInclude } from '../lib/serializers.js';

export const challengesRouter = Router();
const HINT_COST = 20;

function normalize(value) {
  return String(value ?? '')
    .replace(/`/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/;+$/, '')
    .toLowerCase();
}

function isCorrectAnswer(challenge, answer) {
  const expected = normalize(challenge.correctAnswer);
  const given = normalize(answer);

  if (challenge.type === 'multiple_choice') {
    if (/^\d+$/.test(given)) return given === expected;
    const options = Array.isArray(challenge.optionsJson) ? challenge.optionsJson : [];
    const index = options.findIndex((option) => normalize(option) === given);
    return index !== -1 && String(index) === expected;
  }

  return expected.split('|').map(normalize).includes(given);
}

challengesRouter.post('/:id/hint', async (req, res) => {
  const challengeId = Number(req.params.id);
  if (!Number.isInteger(challengeId)) return res.status(400).json({ error: 'Id inválido' });

  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) return res.status(404).json({ error: 'Challenge no encontrado' });

  const user = await prisma.user.findUnique({ where: { id: req.userId }, include: userInclude });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  if (user.coins < HINT_COST) {
    return res.status(400).json({ error: 'No tienes monedas suficientes para esta pista' });
  }

  const updated = await prisma.user.update({
    where: { id: req.userId },
    data: { coins: { decrement: HINT_COST } },
    include: userInclude,
  });

  res.json({ user: serializeUser(updated), cost: HINT_COST });
});

challengesRouter.post('/:id/attempt', async (req, res) => {
  const challengeId = Number(req.params.id);
  if (!Number.isInteger(challengeId)) return res.status(400).json({ error: 'Id inválido' });

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { lesson: { include: { level: true } } },
  });
  if (!challenge) return res.status(404).json({ error: 'Challenge no encontrado' });

  const level = challenge.lesson.level;
  if (!(await isLevelInUserPath(req.userId, level.id))) {
    return res.status(403).json({ error: 'Este nivel no pertenece a tu ruta actual. Elige otra ruta.' });
  }
  const status = await getLevelStatus(req.userId, level);
  if (status === 'locked') {
    return res.status(403).json({ error: 'Este nivel está bloqueado' });
  }

  if (req.body?.answer == null || String(req.body.answer).trim() === '') {
    return res.status(400).json({ error: 'Debes enviar una respuesta' });
  }

  const answer = Array.isArray(req.body.answer) ? req.body.answer.join(',') : req.body.answer;
  const correct = isCorrectAnswer(challenge, answer);

  const outcome = await prisma.$transaction(async (tx) => {
    const previous = await tx.userChallenge.findUnique({
      where: { userId_challengeId: { userId: req.userId, challengeId } },
    });
    const firstCorrect = correct && !previous?.isCorrect;

    await tx.userChallenge.upsert({
      where: { userId_challengeId: { userId: req.userId, challengeId } },
      create: { userId: req.userId, challengeId, isCorrect: correct },
      update: { isCorrect: previous?.isCorrect || correct, answeredAt: new Date() },
    });

    const progress =
      (await tx.userProgress.findUnique({
        where: { userId_levelId: { userId: req.userId, levelId: level.id } },
      })) ??
      (await tx.userProgress.create({
        data: { userId: req.userId, levelId: level.id, status },
      }));

    await tx.userProgress.update({
      where: { id: progress.id },
      data: { attempts: { increment: 1 } },
    });

    let xpGained = 0;
    let coinsGained = 0;
    let levelCompleted = false;

    if (firstCorrect) {
      const [correctCount, totalChallenges] = await Promise.all([
        tx.userChallenge.count({
          where: {
            userId: req.userId,
            isCorrect: true,
            challenge: { lesson: { levelId: level.id } },
          },
        }),
        tx.challenge.count({ where: { lesson: { levelId: level.id } } }),
      ]);

      levelCompleted = totalChallenges > 0 && correctCount >= totalChallenges;
      xpGained = CHALLENGE_XP + (levelCompleted ? level.xpReward : 0);
      coinsGained = CHALLENGE_COINS + (levelCompleted ? level.coinReward : 0);

      await tx.userProgress.update({
        where: { id: progress.id },
        data: {
          score: correctCount,
          status: levelCompleted ? 'completed' : progress.status === 'completed' ? 'completed' : 'available',
          completedAt: levelCompleted ? new Date() : progress.completedAt,
        },
      });

      if (levelCompleted) {
        const followingLevels = await tx.level.findMany({
          where: { requiredLevelId: level.id },
          select: { id: true },
        });
        if (followingLevels.length > 0) {
          await tx.userProgress.updateMany({
            where: {
              userId: req.userId,
              levelId: { in: followingLevels.map((next) => next.id) },
              status: 'locked',
            },
            data: { status: 'available' },
          });
        }
      }
    }

    const user = await tx.user.update({
      where: { id: req.userId },
      data: {
        xpTotal: { increment: xpGained },
        coins: { increment: coinsGained },
      },
      include: userInclude,
    });

    return { xpGained, coinsGained, levelCompleted, user };
  });

  res.json({
    correct,
    explanation: challenge.explanation,
    levelStatus: outcome.levelCompleted ? 'completed' : status,
    ...outcome,
    user: serializeUser(outcome.user),
  });
});
