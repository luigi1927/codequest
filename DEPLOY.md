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

## Opción A — Render (recomendada)

Render no ofrece MySQL gratuito, así que se usa **TiDB Cloud Starter** (MySQL compatible, 5 GiB gratis, sin tarjeta).

### 1. Crear la base de datos gratis

1. Entra en <https://tidbcloud.com> y crea un cluster **Starter**.
2. En **Connect**, elige *Public endpoint* y *Prisma*. Copia la cadena `DATABASE_URL`; debe terminar en `?sslaccept=strict`.
3. Guarda la contraseña que genera TiDB.

### 2. Desplegar la app

1. Entra en <https://dashboard.render.com> con GitHub.
2. **New → Blueprint**, selecciona el repo `luigi1927/codequest`.
3. Render leerá `render.yaml` y pedirá `DATABASE_URL`: pega la cadena de TiDB.
4. `JWT_SECRET` se genera solo. Pulsa **Approve**.
5. Cuando el deploy termine, abre la URL `https://codequest-xxxx.onrender.com`.

La primera puesta en marcha ejecuta `prisma db push` e importa `database/seed.sql`. Si la base ya tiene contenido, no vuelve a sembrar.

> El plan free de Render duerme el servicio tras 15 minutos sin visitas. La primera visita después tarda ~1 minuto en despertar. Para evitarlo, sube el servicio al plan Starter.

### Si prefieres MySQL de Render

Render puede ejecutar MySQL como **Private Service** con un disco persistente, pero es de pago (servicio + disco). En ese caso:

1. Crea un **Private Service** con imagen `docker.io/library/mysql:8.4`, disco en `/var/lib/mysql` y variables `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`.
2. Usa como `DATABASE_URL`: `mysql://USUARIO:CLAVE@NOMBRE-DEL-SERVICIO:3306/curso_desarrollo`.
3. El servicio web debe estar en la misma región y workspace.

## Opción B — Railway

1. Entra en <https://railway.app> con GitHub y crea **New Project → Deploy from GitHub repo**.
2. Añade **MySQL** al proyecto.
3. En el servicio de la app define `DATABASE_URL`, `JWT_SECRET` y `NODE_ENV=production`.
4. Genera un dominio público en **Settings → Networking**.

Railway tiene plan free con crédito mensual; para uso continuo puede requerir plan de pago.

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
- Para actualizar: haz `git push`; Render reconstruye solo. En VPS: `git pull && docker compose --env-file production.env -f docker-compose.prod.yml up -d --build`.
