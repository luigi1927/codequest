import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const url = new URL(process.env.DATABASE_URL);
url.pathname = '/mysql';
const prisma = new PrismaClient({ datasourceUrl: url.toString() });

const dbs = await prisma.$queryRawUnsafe('SHOW DATABASES');
console.log('Bases de datos:', dbs.map((row) => Object.values(row)[0]).join(', '));

const target = process.env.DATABASE_URL.split('/').pop().split('?')[0];
const tables = await prisma.$queryRawUnsafe(
  `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = '${target}'`,
);
console.log(`Tablas en ${target}: ${tables.length}`);
console.log(tables.map((row) => Object.values(row)[0]).join(', '));

await prisma.$disconnect();
