// Prueba end-to-end del flujo de autenticación y recuperación.
// Crea un usuario temporal, valida todo y lo borra al terminar.
import 'dotenv/config';
import { app } from '../src/app.js';
import { prisma } from '../src/db.js';

const PORT = 3456;
const BASE = `http://localhost:${PORT}`;
const suffix = Date.now().toString(36);
const username = `e2e_${suffix}`;
const email = `e2e_${suffix}@example.com`;
const password = 'secreto123';
const newPassword = 'nuevo456';

const server = app.listen(PORT);
const results = [];

function check(name, ok, extra = '') {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${extra ? ` — ${extra}` : ''}`);
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

let userId = null;

try {
  const register = await post('/auth/register', { username, email, password });
  check('registro', register.status === 201, `status ${register.status}`);
  check('registro devuelve clave de recuperación', Boolean(register.data.recoveryKey), register.data.recoveryKey);
  userId = register.data.user?.id ?? null;

  if (userId) {
    const progress = await prisma.userProgress.count({ where: { userId } });
    check('progreso inicial creado', progress > 0, `${progress} niveles`);
  }

  const login = await post('/auth/login', { identifier: username, password });
  check('login con usuario', login.status === 200, `status ${login.status}`);

  const me = await fetch(`${BASE}/users/me`, {
    headers: { Authorization: `Bearer ${login.data.token}` },
  });
  const meData = await me.json().catch(() => ({}));
  check(
    'perfil incluye clave de recuperación',
    me.status === 200 && Boolean(meData.recoveryKey),
    meData.recoveryKey ?? `status ${me.status}`,
  );

  const loginEmail = await post('/auth/login', { identifier: email, password });
  check('login con email', loginEmail.status === 200, `status ${loginEmail.status}`);

  const badLogin = await post('/auth/login', { identifier: username, password: 'incorrecta' });
  check('login rechaza contraseña incorrecta', badLogin.status === 401, `status ${badLogin.status}`);

  const key = register.data.recoveryKey;
  const badKey = await post('/auth/recovery/key', { username, email, recoveryKey: 'KQ-0000-0000' });
  check('clave incorrecta rechazada', badKey.status === 400, `status ${badKey.status}`);

  const goodKey = await post('/auth/recovery/key', { username, email, recoveryKey: key });
  check('clave correcta aceptada', goodKey.status === 200, `status ${goodKey.status}`);

  const reset = await post('/auth/recovery/reset-with-key', {
    username,
    email,
    recoveryKey: key,
    newPassword,
  });
  check('cambio de contraseña', reset.status === 200, `status ${reset.status}`);
  check('cambio devuelve clave nueva', Boolean(reset.data.recoveryKey), reset.data.recoveryKey);

  const rotatedKey = reset.data.recoveryKey;

  const oldKeyAfterReset = await post('/auth/recovery/key', { username, email, recoveryKey: key });
  check('clave anterior invalidada', oldKeyAfterReset.status === 400, `status ${oldKeyAfterReset.status}`);

  const newKeyAfterReset = await post('/auth/recovery/key', {
    username,
    email,
    recoveryKey: rotatedKey,
  });
  check('clave nueva válida', newKeyAfterReset.status === 200, `status ${newKeyAfterReset.status}`);

  const oldLogin = await post('/auth/login', { identifier: username, password });
  check('contraseña vieja ya no sirve', oldLogin.status === 401, `status ${oldLogin.status}`);

  const newLogin = await post('/auth/login', { identifier: username, password: newPassword });
  check('login con contraseña nueva', newLogin.status === 200, `status ${newLogin.status}`);

  const reuseKey = await post('/auth/recovery/key', { username, email, recoveryKey: key });
  check('clave usada queda invalidada', reuseKey.status === 400, `status ${reuseKey.status}`);
} catch (error) {
  console.error('Error inesperado:', error);
  process.exitCode = 1;
} finally {
  if (userId) {
    await prisma.userChallenge.deleteMany({ where: { userId } }).catch(() => {});
    await prisma.userLab.deleteMany({ where: { userId } }).catch(() => {});
    await prisma.userDailyClaim.deleteMany({ where: { userId } }).catch(() => {});
    await prisma.userAvatarItem.deleteMany({ where: { userId } }).catch(() => {});
    await prisma.userAvatar.deleteMany({ where: { userId } }).catch(() => {});
    await prisma.userProgress.deleteMany({ where: { userId } }).catch(() => {});
    await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    const left = await prisma.user.count({ where: { id: userId } });
    console.log(left === 0 ? 'Usuario de prueba eliminado.' : 'No se pudo eliminar el usuario de prueba.');
  }

  await prisma.$disconnect();
  server.close();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} comprobaciones correctas.`);
  if (failed.length) process.exitCode = 1;
}
