# CodeQuest Backend

## Requisitos

- Node.js 20+
- MySQL 8 en `localhost:3306` (XAMPP, MySQL Installer, Docker...)

## Configuración rápida

1. Copia `.env.example` a `.env` y ajusta `DATABASE_URL` con tu usuario y contraseña de MySQL.
2. Prepara la base de datos y las tablas:

```bash
cd backend
npm install
npm run db:setup
```

`db:setup` hace lo siguiente:

- crea la base de datos si no existe
- añade la columna `users.recovery_key` si falta
- sincroniza el esquema con Prisma
- regenera el cliente de Prisma

3. Arranca el backend:

```bash
npm run dev
```

## Recuperación de contraseña (sin email)

Cada cuenta tiene una **clave de recuperación** con el formato `KQ-XXXXXX-XXXX`.

- Se genera al registrarse o al iniciar sesión si la cuenta aún no tiene una.
- Se guarda en la base de datos, así que sobrevive a reinicios del backend.
- El usuario puede verla y copiarla desde **Perfil → Clave de recuperación**.
- Para recuperar la cuenta: `¿Olvidaste tu contraseña?` → usuario + email + clave → nueva contraseña.
- Al cambiar la contraseña se genera una clave nueva y la anterior deja de funcionar.

## Pruebas

```bash
npm run test:auth
```

Crea un usuario temporal, valida registro, login por usuario y email, recuperación por clave y rotación de la clave, y borra el usuario al terminar.

## Email opcional

El envío por correo con Nodemailer sigue disponible en `src/lib/mailer.js`, pero el flujo actual no lo usa. Si quieres activarlo, configura las variables `SMTP_*` en `.env`.
