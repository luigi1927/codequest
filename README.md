# CodeQuest

Plataforma para aprender a programar jugando: cursos de C#, Python, Java, Spring, Angular, React, NestJS y más, con niveles, retos, laboratorios ejecutables, avatares y una campaña narrativa.

## Stack

- **Frontend:** Angular 20 + Tailwind CSS 4 (standalone components, signals).
- **Backend:** Node.js + Express 5 + Prisma ORM.
- **Base de datos:** MySQL 8.
- **Autenticación:** JWT + bcrypt.

## Estructura

```
backend/    API REST, Prisma y runners de laboratorios
frontend/   Aplicación Angular
database/   Esquema, seed y generador del currículo
```

## Desarrollo local

### 1. Base de datos

Crea la base y carga el contenido (Windows, conservando UTF-8):

```bat
mysql -u root -p --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS curso_desarrollo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -u root -p --default-character-set=utf8mb4 curso_desarrollo < database/seed.sql
```

También puedes levantar MySQL con Docker:

```bat
cd backend
docker compose up -d
```

### 2. Backend

```bat
cd backend
copy .env.example .env
npm install
npx prisma generate
npm run dev
```

La API queda en `http://localhost:3000`.

### 3. Frontend

```bat
cd frontend
npm install
npm start
```

La app queda en `http://localhost:4200`.

## Variables de entorno

Copia `backend/.env.example` y ajusta:

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del backend |
| `DATABASE_URL` | Cadena de conexión MySQL |
| `JWT_SECRET` | Secreto para firmar tokens |
| `CORS_ORIGIN` | Origen permitido del frontend |

## Scripts útiles

```bat
cd backend
npm run db:setup      :: crea la base, aplica el esquema y genera Prisma
npm run test:auth     :: pruebas end-to-end de autenticación
```

```bat
cd frontend
npx ng build          :: build de producción
```

## Instalar como app (PWA)

CodeQuest se puede instalar en el móvil y abrir a pantalla completa, sin la barra del navegador.

- **iPhone / iPad:** abre la app en **Safari**, toca **Compartir** y elige **Añadir a pantalla de inicio**.
- **Android / escritorio:** usa el botón **Instalar app** del navegador (Chrome o Edge).

En producción funciona sobre HTTPS. El service worker cachea la interfaz y los iconos; los datos de la API siempre se piden a la red.

## Producción

La app está pensada para servirse como un único servicio: el backend de Express sirve el build de Angular y expone la API en el mismo origen. Consulta `DEPLOY.md` para las instrucciones de despliegue.
