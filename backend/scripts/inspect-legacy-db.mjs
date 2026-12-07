import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const url = new URL(process.env.DATABASE_URL);
url.pathname = '/curso_desarrollo';
const prisma = new PrismaClient({ datasourceUrl: url.toString() });

const tables = await prisma.$queryRawUnsafe(
  `SELECT TABLE_NAME, TABLE_ROWS FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'curso_desarrollo' ORDER BY TABLE_NAME`,
);

if (!tables.length) {
  console.log('La base curso_desarrollo no tiene tablas.');
} else {
  for (const row of tables) {
    const name = row.TABLE_NAME;
    const count = await prisma.$queryRawUnsafe(`SELECT COUNT(*) AS c FROM \`${name}\``);
    console.log(`${name}: ${count[0].c} filas`);
  }
}

await prisma.$disconnect();
