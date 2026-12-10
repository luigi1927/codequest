import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(currentDir, '../../frontend/dist/frontend/browser');
const indexFile = path.join(frontendDir, 'index.html');
const hasFrontend = existsSync(indexFile);

const apiPrefixes = [
  '/auth',
  '/languages',
  '/paths',
  '/modules',
  '/levels',
  '/challenges',
  '/users',
  '/avatars',
  '/avatar-studio',
];

export const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) =>
  res.json({ status: 'ok', service: 'curso-desarrollo-api', frontend: hasFrontend }),
);

// En producción el mismo servicio entrega el build de Angular.
if (hasFrontend) {
  // El service worker y su manifiesto deben revalidarse en cada visita para
  // que una nueva versión de la app llegue sin esperar a la caché.
  app.get(['/ngsw-worker.js', '/ngsw.json'], (req, res) => {
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(frontendDir, path.basename(req.path)));
  });

  app.use(
    express.static(frontendDir, {
      index: false,
      maxAge: '1h',
    }),
  );
  app.get('/', (_req, res) => res.sendFile(indexFile));

  // Navegación del navegador (Accept: text/html) → app de Angular.
  // Las llamadas de la API usan Accept: application/json y siguen su curso.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!(req.headers.accept ?? '').includes('text/html')) return next();
    return res.sendFile(indexFile);
  });
} else {
  app.get('/', (_req, res) => res.json({ status: 'ok', service: 'curso-desarrollo-api' }));
}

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

// Las rutas de API desconocidas responden JSON, no el index.html.
app.use((req, res, next) => {
  const isApi = apiPrefixes.some(
    (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`),
  );
  if (isApi) return res.status(404).json({ error: 'Ruta no encontrada' });
  next();
});

// Fallback de Angular para rutas del cliente (/dashboard, /levels/4, etc.).
if (hasFrontend) {
  app.get(/.*/, (_req, res) => res.sendFile(indexFile));
}

app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use((error, _req, res, _next) => {
  if (error.code === 'P2025' || error.code === 'P2003') {
    return res.status(401).json({ error: 'Sesión expirada. Vuelve a iniciar sesión.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
});
