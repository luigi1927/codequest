// Añade la columna users.recovery_key si aún no existe (migración aditiva).
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const existing = await prisma.$queryRawUnsafe(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'recovery_key'`,
  );

  if (existing.length > 0) {
    console.log('La columna users.recovery_key ya existe.');
  } else {
    await prisma.$executeRawUnsafe(
      'ALTER TABLE `users` ADD COLUMN `recovery_key` VARCHAR(40) NULL',
    );
    console.log('Columna users.recovery_key añadida.');
  }
} catch (error) {
  console.error('No se pudo aplicar la migración:', error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
