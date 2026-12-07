import express from 'express';
import cors from 'cors';
import { requireAuth } from './lib/auth.js';
import { authRouter } from './routes/auth.js';
import { languagesRouter } from './routes/languages.js';
import { pathsRouter } from './routes/paths.js';
import { modulesRouter } from './routes/modules.js';
import { levelsRouter } from './routes/levels.js';
import { challengesRouter } from './routes/challenges.js';
import { usersRouter } from './routes/users.js';
import { avatarsRouter } from './routes/avatars.js';
import { avatarStudioRouter } from './routes/avatar-studio.js';
import { labsRouter } from './routes/labs.js';

export const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ status: 'ok', service: 'curso-desarrollo-api' }));

app.use('/auth', authRouter);
app.use('/languages', requireAuth, languagesRouter);
app.use('/paths', requireAuth, pathsRouter);
app.use('/modules', requireAuth, modulesRouter);
app.use('/levels', requireAuth, levelsRouter);
app.use('/challenges', requireAuth, challengesRouter);
app.use('/users', requireAuth, usersRouter);
app.use('/avatars', requireAuth, avatarsRouter);
app.use('/avatar-studio', requireAuth, avatarStudioRouter);
app.use('/levels', requireAuth, labsRouter);

app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use((error, _req, res, _next) => {
  if (error.code === 'P2025' || error.code === 'P2003') {
    return res.status(401).json({ error: 'Sesión expirada. Vuelve a iniciar sesión.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
});
