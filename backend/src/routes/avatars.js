import { Router } from 'express';
import { prisma } from '../db.js';

export const avatarsRouter = Router();

avatarsRouter.get('/', async (req, res) => {
  const [avatars, owned] = await Promise.all([
    prisma.avatar.findMany({ orderBy: { priceCoins: 'asc' } }),
    prisma.userAvatar.findMany({
      where: { userId: req.userId },
      select: { avatarId: true },
    }),
  ]);
  const ownedIds = new Set(owned.map((item) => item.avatarId));

  res.json(
    avatars.map((avatar) => ({
      id: avatar.id,
      name: avatar.name,
      priceCoins: avatar.priceCoins,
      assetUrl: avatar.assetUrl,
      owned: ownedIds.has(avatar.id),
    })),
  );
});
