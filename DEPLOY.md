# Despliegue en producción

CodeQuest se publica como **un único servicio**: Express sirve la API y el build de Angular en el mismo origen. Solo necesitas una base de datos MySQL.

```
Navegador  →  https://tu-dominio  →  Express (API + Angular)
                                        └── MySQL
```

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | `mysql://usuario:clave@host:3306/curso_desarrollo` |
| `JWT_SECRET` | Sí | Secreto largo y aleatorio para firmar sesiones |
| `PORT` | No | Puerto del servicio (por defecto `3000`) |
| `CORS_ORIGIN` | No | Origen permitido si frontend y API están separados |
| `NODE_ENV` | Recomendado | `production` |

Genera el secreto con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Opción A — Railway (recomendada)

1. Entra en <https://railway.app> con tu cuenta de GitHub.
2. **New Project → Deploy from GitHub repo → `luigi1927/codequest`**. Railway detecta el `Dockerfile`.
3. En el mismo proyecto pulsa **New → Database → MySQL**.
4. En el servicio de la app, pestaña **Variables**, añade:
   - `DATABASE_URL` = la cadena de conexión del MySQL de Railway (botón *Connect*).
   - `JWT_SECRET` = el secreto generado.
   - `NODE_ENV` = `production`.
5. En **Settings → Networking**, pulsa **Generate Domain**. Esa URL ya se abre desde cualquier dispositivo.
6. El primer arranque ejecuta `prisma db push` e importa `database/seed.sql` automáticamente. En los siguientes arranques detecta que ya hay contenido y no duplica nada.

## Opción B — Render

1. Crea un **Web Service** conectado a `luigi1927/codequest` con runtime **Docker**.
2. Añade un MySQL gestionado (Render, Aiven, Railway o tu proveedor) y define `DATABASE_URL`, `JWT_SECRET` y `NODE_ENV=production`.
3. Health check: `/health`.

## Opción C — VPS con Docker Compose

En un servidor con Docker:

```bash
git clone https://github.com/luigi1927/codequest.git
cd codequest
cp production.env.example production.env
# Edita production.env: claves de MySQL, JWT_SECRET y tu dominio
docker compose --env-file production.env -f docker-compose.prod.yml up -d --build
```

La app queda en `http://IP-del-servidor:3000`. Para HTTPS, coloca Nginx o Caddy delante apuntando al puerto `3000`.

## Comprobaciones

```bash
curl https://tu-dominio/health
# {"status":"ok","service":"curso-desarrollo-api","frontend":true}
```

- Abre la URL en el móvil: debe cargar el login y el dashboard.
- Crea una cuenta nueva y confirma que el progreso se guarda.
- Entra en un nivel y ejecuta un laboratorio de Python, C# o Java.

## Laboratorios

La imagen incluye Python 3, Mono (`mcs`, C# 5) y OpenJDK 17, así que los laboratorios ejecutables funcionan en Linux. Los laboratorios de frameworks (Spring, Angular, React, NestJS…) se validan comparando el proyecto, no ejecutando servidores.

> El runner de código es un sandbox educativo ligero, no un aislamiento multiinquilino endurecido. Para una exposición pública grande, ejecuta los laboratorios en un servicio aislado aparte.

## Notas

- No subas `backend/.env` ni `production.env`: están ignorados por Git.
- El contenedor aplica el esquema con `prisma db push` en cada arranque y siembra solo si la tabla `languages` está vacía.
- Para actualizar: haz `git push`; Railway/Render reconstruyen solos. En VPS: `git pull && docker compose --env-file production.env -f docker-compose.prod.yml up -d --build`.
