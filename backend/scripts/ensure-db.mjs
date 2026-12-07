// Crea la base de datos del proyecto si no existe.
// Uso: node scripts/ensure-db.mjs
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const target = process.env.DATABASE_URL;

if (!target) {
  console.error('Falta DATABASE_URL en backend/.env');
  process.exit(1);
}

// Extrae el nombre de la base y construye una URL apuntando al esquema del sistema.
const url = new URL(target);
const dbName = url.pathname.replace(/^\//, '');

if (!dbName) {
  console.error('DATABASE_URL no incluye el nombre de la base de datos.');
  process.exit(1);
}

const adminUrl = new URL(target);
adminUrl.pathname = '/mysql';

const prisma = new PrismaClient({ datasourceUrl: adminUrl.toString() });

try {
  const rows = await prisma.$queryRawUnsafe(
    `SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = '${dbName.replace(/'/g, "''")}'`,
  );

  if (rows.length > 0) {
    console.log(`La base "${dbName}" ya existe.`);
  } else {
    await prisma.$executeRawUnsafe(
      `CREATE DATABASE \`${dbName.replace(/`/g, '``')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    console.log(`Base "${dbName}" creada correctamente.`);
  }
} catch (error) {
  console.error('No se pudo crear la base de datos.');
  console.error(error.message);
  console.error(
    '\nRevisa DATABASE_URL en backend/.env: usuario, contraseña y puerto deben coincidir con tu MySQL.',
  );
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
