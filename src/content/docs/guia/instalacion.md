---
title: Instalación
description: Cómo instalar y levantar iPope CRM con Docker
---

## Requisitos previos

- Docker 24 o superior
- Docker Compose
- Git

## Pasos

### 1 — Clonar el repositorio

```bash
git clone https://bitbucket.org/proyecto12378/ipope-crm
cd ipope-crm
```

### 2 — Configurar las variables de entorno

Copiá el archivo de ejemplo y completá los valores:

```bash
cp .env.example .env
```

Abrí el `.env` y completá al menos estos valores obligatorios:

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `JWT_SECRET` — mínimo 32 caracteres, generalo con:

```bash
openssl rand -hex 32
```

### 3 — Levantar los servicios

```bash
docker-compose up -d
```

### 4 — Verificar que todo esté funcionando

```bash
docker-compose ps
```

Todos los servicios deben aparecer como `healthy`.

## URLs una vez levantado

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Documentación marketing | http://localhost:4321 |

## Primer acceso

Usá las credenciales que configuraste en el `.env`:

- **Email:** el valor de `ADMIN_EMAIL`
- **Contraseña:** el valor de `ADMIN_PASSWORD`