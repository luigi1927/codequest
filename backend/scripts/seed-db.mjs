// Importa el contenido inicial (database/seed.sql) solo si la base está vacía.
// Pensado para el arranque en producción: es idempotente y seguro de reejecutar.
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Falta DATABASE_URL.');
  process.exit(1);
}

const url = new URL(databaseUrl);
const database = url.pathname.replace(/^\//, '');
if (!database) {
  console.error('DATABASE_URL no incluye el nombre de la base de datos.');
  process.exit(1);
}

// TiDB Cloud y otros MySQL gestionados exigen TLS (sslaccept=strict).
const sslMode = url.searchParams.get('sslaccept') ?? url.searchParams.get('sslmode');
const useSsl = sslMode === 'strict' || sslMode === 'require' || sslMode === 'required';

const connection = await mysql.createConnection({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database,
  charset: 'utf8mb4',
  multipleStatements: true,
  connectTimeout: 20_000,
  ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}),
});

try {
  // Evita que dos instancias siembren a la vez durante un despliegue.
  await connection.query("SELECT GET_LOCK('codequest_seed', 60)");

  const [tables] = await connection.query("SHOW TABLES LIKE 'languages'");
  if (tables.length === 0) {
    console.error('La tabla "languages" no existe. Ejecuta antes: npx prisma db push');
    process.exitCode = 1;
  } else {
    const [[row]] = await connection.query('SELECT COUNT(*) AS total FROM languages');
    if (Number(row.total) > 0) {
      console.log('La base ya tiene contenido; no se vuelve a sembrar.');
    } else {
      const seedPath = path.resolve(
        path.dirname(fileURLToPath(import.meta.url)),
        '../../database/seed.sql',
      );
      const sql = await readFile(seedPath, 'utf8');
      console.log('Importando contenido inicial...');
      await connection.query(sql);
      console.log('Contenido inicial importado correctamente.');
    }
  }
} catch (error) {
  console.error('No se pudo preparar el contenido inicial:', error.message);
  process.exitCode = 1;
} finally {
  try {
    await connection.query("SELECT RELEASE_LOCK('codequest_seed')");
  } catch {
    // Sin conexión ya cerrada.
  }
  await connection.end();
}
