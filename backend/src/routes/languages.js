import { Router } from 'express';
import { prisma } from '../db.js';

export const languagesRouter = Router();

languagesRouter.get('/', async (_req, res) => {
  const languages = await prisma.language.findMany({ orderBy: { name: 'asc' } });
  res.json(languages);
});

languagesRouter.get('/:slug/modules', async (req, res) => {
  const language = await prisma.language.findUnique({
    where: { slug: req.params.slug },
    include: {
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: { _count: { select: { levels: true } } },
      },
    },
  });

  if (!language) return res.status(404).json({ error: 'Lenguaje no encontrado' });

  res.json({
    id: language.id,
    name: language.name,
    slug: language.slug,
    modules: language.modules.map((module) => ({
      id: module.id,
      title: module.title,
      description: module.description,
      orderIndex: module.orderIndex,
      levelsCount: module._count.levels,
    })),
  });
});
