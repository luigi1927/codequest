import { Router } from 'express';
import { prisma } from '../db.js';
import {
  configForUser,
  normalizeConfig,
  validateConfig,
} from '../lib/avatar.js';
import { serializeUser, userInclude } from '../lib/serializers.js';

export const avatarStudioRouter = Router();

async function loadStudio(userId) {
  const [items, owned, user] = await Promise.all([
    prisma.avatarItem.findMany({ orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }] }),
    prisma.userAvatarItem.findMany({
      where: { userId },
      select: { item: { select: { slug: true } } },
    }),
    prisma.user.findUnique({ where: { id: userId }, include: userInclude }),
  ]);

  const ownedSlugs = new Set([
    ...items.filter((item) => item.priceCoins === 0).map((item) => item.slug),
    ...owned.map((row) => row.item.slug),
  ]);

  return { items, ownedSlugs, user };
}

avatarStudioRouter.get('/', async (req, res) => {
  const { items, ownedSlugs, user } = await loadStudio(req.userId);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  res.json({
    coins: user.coins,
    config: configForUser(user),
    items: items.map((item) => ({
      id: item.id,
      slug: item.slug,
      category: item.category,
      name: item.name,
      priceCoins: item.priceCoins,
      icon: item.icon,
      owned: ownedSlugs.has(item.slug),
    })),
  });
});

avatarStudioRouter.put('/config', async (req, res) => {
  const { items, ownedSlugs, user } = await loadStudio(req.userId);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const config = normalizeConfig(req.body?.config ?? req.body);
  const problem = validateConfig(config, items, ownedSlugs);
  if (problem) return res.status(400).json({ error: problem });

  const updated = await prisma.user.update({
    where: { id: req.userId },
    data: { avatarConfig: config },
    include: userInclude,
  });

  res.json({ config, user: serializeUser(updated) });
});

avatarStudioRouter.post('/items/:slug/buy', async (req, res) => {
  const slug = String(req.params.slug);
  const item = await prisma.avatarItem.findUnique({ where: { slug } });
  if (!item) return res.status(404).json({ error: 'Pieza no encontrada' });

  const owned = await prisma.userAvatarItem.findUnique({
    where: { userId_itemId: { userId: req.userId, itemId: item.id } },
  });
  if (owned || item.priceCoins === 0) {
    return res.status(400).json({ error: 'Ya tienes esta pieza' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  if (user.coins < item.priceCoins) {
    return res.status(400).json({ error: 'No tienes monedas suficientes. ¡Resuelve más retos!' });
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.userAvatarItem.create({ data: { userId: req.userId, itemId: item.id } });
    return tx.user.update({
      where: { id: req.userId },
      data: { coins: { decrement: item.priceCoins } },
      include: userInclude,
    });
  });

  res.json({
    item: { ...item, owned: true },
    user: serializeUser(updated),
  });
});
