import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_TTL = '7d';

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return res.status(401).json({ error: 'Token requerido' });

  let userId;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    userId = Number(payload.sub);
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }

  // Un token válido puede apuntar a un usuario borrado. Sin esta comprobación
  // las escrituras fallarían con un error de clave foránea (500).
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) {
    return res.status(401).json({ error: 'Sesión expirada. Vuelve a iniciar sesión.' });
  }

  req.userId = userId;
  next();
}
