# syntax=docker/dockerfile:1

# ---------- Build del frontend ----------
FROM node:22-bookworm-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---------- Backend + frontend servido por Express ----------
FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app/backend

# Python para los laboratorios de Python; Mono para C# 5; OpenJDK para Java.
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    openssl \
    python3 \
    mono-runtime \
    mono-mcs \
    libmono-system-web-extensions4.0-cil \
    openjdk-17-jdk-headless \
  && rm -rf /var/lib/apt/lists/*

ENV JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
ENV CSC_BIN=/usr/bin/mcs

COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/ ./
RUN npx prisma generate

COPY --from=frontend /app/frontend/dist/frontend/browser /app/frontend/dist/frontend/browser
COPY database/seed.sql /app/database/seed.sql

EXPOSE 3000
CMD ["npm", "run", "start:prod"]
