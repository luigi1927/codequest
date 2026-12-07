import { Router } from 'express';
import { prisma } from '../db.js';
import { getPathLevelIds, getStatusesForLevels } from '../lib/progress.js';
import {
  DAILY_MISSIONS,
  dateOnly,
  isoDay,
  missionProgress,
} from '../lib/missions.js';
import { configForUser } from '../lib/avatar.js';
import { serializeUser, userInclude } from '../lib/serializers.js';

export const usersRouter = Router();

usersRouter.get('/leaderboard', async (req, res) => {
  const [top, me] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ xpTotal: 'desc' }, { id: 'asc' }],
      take: 10,
      include: { avatar: true },
    }),
    prisma.user.findUnique({ where: { id: req.userId }, include: { avatar: true } }),
  ]);

  if (!me) return res.status(404).json({ error: 'Usuario no encontrado' });

  const higher = await prisma.user.count({ where: { xpTotal: { gt: me.xpTotal } } });
  const serializeRow = (user) => ({
    id: user.id,
    username: user.username,
    xpTotal: user.xpTotal,
    avatar: user.avatar ? { assetUrl: user.avatar.assetUrl } : null,
    avatarConfig: configForUser(user),
  });

  res.json({
    top: top.map(serializeRow),
    me: { rank: higher + 1, ...serializeRow(me) },
  });
});

usersRouter.get('/me', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    include: {
      ...userInclude,
      progress: {
        include: { level: { include: { module: { select: { title: true } } } } },
      },
    },
  });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const pathLevelIds = await getPathLevelIds(req.userId);
  const pathLevels = pathLevelIds
    ? await prisma.level.findMany({
        where: { id: { in: [...pathLevelIds] } },
        include: { module: { select: { title: true } } },
        orderBy: { id: 'asc' },
      })
    : [];
  const statuses = await getStatusesForLevels(req.userId, pathLevels);
  const rowsByLevel = new Map(user.progress.map((row) => [row.levelId, row]));
  const progress = pathLevels.map((level) => {
    const row = rowsByLevel.get(level.id);
    return {
      levelId: level.id,
      levelTitle: level.title,
      moduleTitle: level.module.title,
      status: statuses.get(level.id).status,
      score: row?.score ?? 0,
      attempts: row?.attempts ?? 0,
    };
  });
  const scopedLevelIds = pathLevelIds ? [...pathLevelIds] : [];
  const [challengesSolved, labsCompleted] = await Promise.all([
    prisma.userChallenge.count({
      where: {
        userId: req.userId,
        isCorrect: true,
        challenge: { lesson: { levelId: { in: scopedLevelIds } } },
      },
    }),
    prisma.userLab.count({
      where: { userId: req.userId, lab: { levelId: { in: scopedLevelIds } } },
    }),
  ]);

  res.json({
    ...serializeUser(user),
    progress,
    stats: {
      levelsCompleted: progress.filter((item) => item.status === 'completed').length,
      levelsTotal: pathLevelIds ? pathLevelIds.size : 0,
      challengesSolved,
      labsCompleted,
      streakDays: user.streakDays,
    },
    chestAvailable: (user.lastChestDate ? isoDay(user.lastChestDate) : null) !== isoDay(),
  });
});

usersRouter.put('/me/path', async (req, res) => {
  const pathId = Number(req.body?.pathId);
  if (!Number.isInteger(pathId)) return res.status(400).json({ error: 'pathId inválido' });

  const path = await prisma.learningPath.findUnique({ where: { id: pathId } });
  if (!path) return res.status(404).json({ error: 'Ruta no encontrada' });

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { pathId },
    include: userInclude,
  });
  res.json(serializeUser(user));
});

usersRouter.post('/me/daily-chest', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const today = isoDay();
  const last = user.lastChestDate ? isoDay(user.lastChestDate) : null;
  if (last === today) {
    return res.status(400).json({ error: 'Ya abriste el cofre de hoy. Vuelve mañana.' });
  }

  const yesterday = isoDay(new Date(Date.now() - 86_400_000));
  const streak = last === yesterday ? user.streakDays + 1 : 1;
  const bonus = Math.min(streak, 7);
  const xp = 10 + bonus * 5;
  const coins = 25 + bonus * 5;

  const updated = await prisma.user.update({
    where: { id: req.userId },
    data: {
      xpTotal: { increment: xp },
      coins: { increment: coins },
      streakDays: streak,
      lastChestDate: dateOnly(today),
    },
    include: userInclude,
  });

  res.json({
    reward: { xp, coins, streak },
    user: serializeUser(updated),
    chestAvailable: false,
  });
});

usersRouter.get('/me/missions', async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const claims = await prisma.userDailyClaim.findMany({
    where: { userId: req.userId, claimDate: dateOnly(isoDay()) },
  });
  const claimedKeys = new Set(claims.map((claim) => claim.claimKey));

  const missions = await Promise.all(
    DAILY_MISSIONS.map(async (mission) => {
      const progress = await missionProgress(req.userId, mission.key, user);
      const claimed = claimedKeys.has(mission.key);
      return {
        ...mission,
        progress: Math.min(progress, mission.target),
        claimed,
        claimable: progress >= mission.target && !claimed,
      };
    }),
  );

  res.json(missions);
});

usersRouter.post('/me/missions/:key/claim', async (req, res) => {
  const key = String(req.params.key);
  const mission = DAILY_MISSIONS.find((item) => item.key === key);
  if (!mission) return res.status(404).json({ error: 'Misión no encontrada' });

  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const progress = await missionProgress(req.userId, key, user);
  if (progress < mission.target) {
    return res.status(400).json({ error: 'Todavía no completaste esta misión' });
  }

  const claimDate = dateOnly(isoDay());
  const existing = await prisma.userDailyClaim.findUnique({
    where: {
      userId_claimDate_claimKey: { userId: req.userId, claimDate, claimKey: key },
    },
  });
  if (existing) return res.status(400).json({ error: 'Ya reclamaste esta misión hoy' });

  const updated = await prisma.$transaction(async (tx) => {
    await tx.userDailyClaim.create({
      data: {
        userId: req.userId,
        claimDate,
        claimKey: key,
        xpReward: mission.xp,
        coinReward: mission.coins,
      },
    });
    return tx.user.update({
      where: { id: req.userId },
      data: {
        xpTotal: { increment: mission.xp },
        coins: { increment: mission.coins },
      },
      include: userInclude,
    });
  });

  res.json({
    mission: { ...mission, progress: mission.target, claimed: true, claimable: false },
    reward: { xp: mission.xp, coins: mission.coins },
    user: serializeUser(updated),
  });
});

usersRouter.put('/me/avatar', async (req, res) => {
  const avatarId = Number(req.body?.avatarId);
  if (!Number.isInteger(avatarId)) return res.status(400).json({ error: 'avatarId inválido' });

  const avatar = await prisma.avatar.findUnique({ where: { id: avatarId } });
  if (!avatar) return res.status(404).json({ error: 'Avatar no encontrado' });

  const owned = await prisma.userAvatar.findUnique({
    where: { userId_avatarId: { userId: req.userId, avatarId } },
  });

  if (!owned) {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (user.coins < avatar.priceCoins) {
      return res.status(400).json({ error: 'No tienes monedas suficientes para este avatar' });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: req.userId },
        data: { coins: { decrement: avatar.priceCoins }, avatarId },
      }),
      prisma.userAvatar.create({ data: { userId: req.userId, avatarId } }),
    ]);
  } else {
    await prisma.user.update({ where: { id: req.userId }, data: { avatarId } });
  }

  const updated = await prisma.user.findUnique({
    where: { id: req.userId },
    include: userInclude,
  });
  res.json(serializeUser(updated));
});
