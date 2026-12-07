import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { signToken } from '../lib/auth.js';
import { serializeUser, userInclude } from '../lib/serializers.js';

export const authRouter = Router();

const DEFAULT_AVATAR_ID = 1;

function generateRecoveryKey() {
  return `KQ-${randomBytes(3).toString('hex').toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`;
}

function normalizeRecoveryKey(value) {
  return String(value ?? '').trim().toUpperCase();
}

function isValidUsername(value) {
  return /^[\p{L}\p{N}_]{3,40}$/u.test(String(value ?? '').trim());
}

authRouter.post('/register', async (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!isValidUsername(username)) {
    return res.status(400).json({ error: 'El usuario debe tener entre 3 y 40 caracteres: letras, números, _ o acentos.' });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: 'Email inválido' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { username, email, passwordHash, avatarId: DEFAULT_AVATAR_ID },
      });
      await tx.userAvatar.create({
        data: { userId: created.id, avatarId: DEFAULT_AVATAR_ID },
      });

      const levels = await tx.level.findMany({
        select: { id: true, requiredLevelId: true },
      });
      await tx.userProgress.createMany({
        data: levels.map((level) => ({
          userId: created.id,
          levelId: level.id,
          status: level.requiredLevelId === null ? 'available' : 'locked',
        })),
      });

      return tx.user.findUnique({ where: { id: created.id }, include: userInclude });
    });

    const recoveryKey = generateRecoveryKey();
    await prisma.user.update({
      where: { id: user.id },
      data: { recoveryKey },
    });
    user.recoveryKey = recoveryKey;

    res.status(201).json({ token: signToken(user.id), user: serializeUser(user), recoveryKey });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ese usuario o email ya está registrado' });
    }
    throw error;
  }
});

authRouter.post('/login', async (req, res) => {
  const identifier = String(req.body?.identifier ?? req.body?.email ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Usuario/email y contraseña son obligatorios' });
  }

  const user = await prisma.user.findFirst({
    where: { OR: [{ email: identifier.toLowerCase() }, { username: identifier }] },
    include: userInclude,
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }

  let recoveryKey = user.recoveryKey;

  if (!recoveryKey) {
    recoveryKey = generateRecoveryKey();
    await prisma.user.update({
      where: { id: user.id },
      data: { recoveryKey },
    });
    user.recoveryKey = recoveryKey;
  }

  return res.json({ token: signToken(user.id), user: serializeUser(user), recoveryKey });
});

authRouter.post('/recovery/key', async (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const recoveryKey = normalizeRecoveryKey(req.body?.recoveryKey);

  if (!username || !email || !recoveryKey) {
    return res.status(400).json({ error: 'Usuario, email y clave de recuperación son obligatorios.' });
  }

  const user = await prisma.user.findFirst({
    where: { AND: [{ username }, { email }] },
  });

  if (!user) {
    return res.status(404).json({ error: 'El usuario y el email no coinciden con ninguna cuenta.' });
  }

  if (!user.recoveryKey || normalizeRecoveryKey(user.recoveryKey) !== recoveryKey) {
    return res.status(400).json({ error: 'La clave de recuperación no es válida.' });
  }

  return res.json({
    message: 'Clave verificada. Ahora puedes cambiar tu contraseña.',
    userId: user.id,
  });
});

authRouter.post('/recovery/reset-with-key', async (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const recoveryKey = normalizeRecoveryKey(req.body?.recoveryKey);
  const newPassword = String(req.body?.newPassword ?? '');

  if (!username || !email || !recoveryKey || newPassword.length < 6) {
    return res.status(400).json({
      error: 'Faltan datos o la nueva contraseña debe tener al menos 6 caracteres.',
    });
  }

  const user = await prisma.user.findFirst({
    where: { AND: [{ username }, { email }] },
  });

  if (!user) {
    return res.status(404).json({ error: 'El usuario y el email no coinciden con ninguna cuenta.' });
  }

  if (!user.recoveryKey || normalizeRecoveryKey(user.recoveryKey) !== recoveryKey) {
    return res.status(400).json({ error: 'La clave de recuperación no es válida.' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  const nextRecoveryKey = generateRecoveryKey();
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, recoveryKey: nextRecoveryKey },
  });

  return res.json({
    message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.',
    recoveryKey: nextRecoveryKey,
  });
});
