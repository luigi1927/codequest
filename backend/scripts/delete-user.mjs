// Borra un usuario y sus datos asociados. Uso: node scripts/delete-user.mjs <username>
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const username = process.argv[2];

if (!username) {
  console.error('Uso: node scripts/delete-user.mjs <username>');
  process.exit(1);
}

const prisma = new PrismaClient();

try {
  const user = await prisma.user.findUnique({ where: { username } });

  if (!user) {
    console.log(`No existe el usuario "${username}".`);
  } else {
    await prisma.$transaction([
      prisma.userChallenge.deleteMany({ where: { userId: user.id } }),
      prisma.userLab.deleteMany({ where: { userId: user.id } }),
      prisma.userDailyClaim.deleteMany({ where: { userId: user.id } }),
      prisma.userAvatarItem.deleteMany({ where: { userId: user.id } }),
      prisma.userAvatar.deleteMany({ where: { userId: user.id } }),
      prisma.userProgress.deleteMany({ where: { userId: user.id } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);
    console.log(`Usuario "${username}" eliminado.`);
  }
} catch (error) {
  console.error('No se pudo borrar el usuario:', error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
