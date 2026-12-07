import { Router } from 'express';
import { prisma } from '../db.js';
import { getLevelStatus, isLevelInUserPath } from '../lib/progress.js';
import { outputMatches, runCode } from '../lib/runner.js';
import { serializeUser, userInclude } from '../lib/serializers.js';

export const labsRouter = Router();

export const LAB_XP = 30;
export const LAB_COINS = 15;

const VALIDATE_SLUGS = new Set([
  'spring-boot',
  'spring-security',
  'spring-data-jpa',
  'hibernate',
  'maven',
  'gradle',
  'angular',
  'angular-microfrontends',
  'react',
  'nestjs',
]);

function languageKind(slug) {
  if (slug?.startsWith('csharp')) return 'csharp';
  if (slug === 'java') return 'java';
  if (VALIDATE_SLUGS.has(slug)) return 'validate';
  return 'python';
}

async function loadLab(req, res) {
  const levelId = Number(req.params.id);
  if (!Number.isInteger(levelId)) {
    res.status(400).json({ error: 'Id inválido' });
    return null;
  }

  const level = await prisma.level.findUnique({
    where: { id: levelId },
    include: {
      module: { include: { language: true } },
      lab: true,
    },
  });
  if (!level?.lab) {
    res.status(404).json({ error: 'Este nivel todavía no tiene laboratorio' });
    return null;
  }
  if (!(await isLevelInUserPath(req.userId, level.id))) {
    res.status(403).json({ error: 'Este nivel no pertenece a tu ruta actual.' });
    return null;
  }
  if ((await getLevelStatus(req.userId, level)) === 'locked') {
    res.status(403).json({ error: 'Completa el nivel anterior para abrir este laboratorio.' });
    return null;
  }

  const completion = await prisma.userLab.findUnique({
    where: { userId_labId: { userId: req.userId, labId: level.lab.id } },
  });

  return { level, lab: level.lab, language: languageKind(level.module.language.slug), completion };
}

labsRouter.get('/:id/lab', async (req, res) => {
  const loaded = await loadLab(req, res);
  if (!loaded) return;

  res.json({
    id: loaded.lab.id,
    title: loaded.lab.title,
    instructions: loaded.lab.instructions,
    starterCode: loaded.lab.starterCode,
    expectedOutput: loaded.lab.expectedOutput,
    language: {
      slug: loaded.level.module.language.slug,
      name: loaded.level.module.language.name,
      icon: loaded.level.module.language.icon,
      runner: loaded.language,
    },
    completed: Boolean(loaded.completion),
    reward: { xp: LAB_XP, coins: LAB_COINS },
  });
});

labsRouter.post('/:id/lab/run', async (req, res) => {
  const loaded = await loadLab(req, res);
  if (!loaded) return;

  const result = await runCode(loaded.language, req.body?.code, { solution: loaded.lab.solutionCode });
  res.json({
    output: result.output,
    error: result.error,
    stage: result.stage,
    timedOut: result.timedOut,
    durationMs: result.durationMs,
  });
});

labsRouter.post('/:id/lab/check', async (req, res) => {
  const loaded = await loadLab(req, res);
  if (!loaded) return;

  const result = await runCode(loaded.language, req.body?.code, { solution: loaded.lab.solutionCode });
  const correct = outputMatches(result.output, loaded.lab.expectedOutput);

  if (!correct) {
    return res.json({
      correct: false,
      output: result.output,
      error: result.error,
      expectedOutput: loaded.lab.expectedOutput,
      reward: null,
    });
  }

  if (loaded.completion) {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: userInclude,
    });
    return res.json({
      correct: true,
      alreadyCompleted: true,
      output: result.output,
      reward: null,
      user: serializeUser(user),
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.userLab.create({
      data: { userId: req.userId, labId: loaded.lab.id },
    });
    return tx.user.update({
      where: { id: req.userId },
      data: {
        xpTotal: { increment: LAB_XP },
        coins: { increment: LAB_COINS },
      },
      include: userInclude,
    });
  });

  res.json({
    correct: true,
    alreadyCompleted: false,
    output: result.output,
    reward: { xp: LAB_XP, coins: LAB_COINS },
    user: serializeUser(updated),
  });
});
