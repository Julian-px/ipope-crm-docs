---
title: Configuración
description: Variables de entorno necesarias para configurar iPope CRM
---

## Archivo principal (.env)

El archivo `.env` de la raíz del proyecto configura todos los servicios. Copiá el `.env.example` y completá los valores:

```bash
cp .env.example .env
```

---

## Base de datos

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `POSTGRES_USER` | Usuario de PostgreSQL | `crm` |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL | `password-seguro` |
| `POSTGRES_DB` | Nombre de la base de datos | `crm` |

---

## Backend

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `JWT_SECRET` | Clave secreta para tokens JWT, mínimo 32 caracteres | `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | Tiempo de vida del token | `7d` |
| `BCRYPT_ROUNDS` | Factor de trabajo para bcrypt (10-14) | `12` |
| `NODE_ENV` | Entorno de ejecución | `production` |
| `UPLOAD_MAX_BYTES` | Tamaño máximo de archivos subidos en bytes | `26214400` (25MB) |
| `CORS_ORIGINS` | Orígenes permitidos para CORS | `https://crm.tudominio.com` |
| `TRUST_PROXY` | Cantidad de proxies de confianza | `1` |
| `WEBHOOK_SECRET` | Secret para validar webhooks entrantes | `string-aleatorio` |

---

## Admin inicial

Estos valores solo se usan la primera vez que se levanta el sistema, para crear el primer administrador.

| Variable | Descripción |
|----------|-------------|
| `ADMIN_EMAIL` | Email del primer administrador |
| `ADMIN_PASSWORD` | Contraseña del primer administrador |
| `ADMIN_NAME` | Nombre del primer administrador |

---

## Superadmin

| Variable | Descripción |
|----------|-------------|
| `SUPERADMIN_EMAIL` | Email del superadministrador de la plataforma |
| `SUPERADMIN_PASSWORD` | Contraseña del superadministrador |
| `SUPERADMIN_NAME` | Nombre del superadministrador |

---

## Facturación (Pagopar)

| Variable | Descripción |
|----------|-------------|
| `PAGOPAR_PUBLIC_KEY` | Clave pública de Pagopar |
| `PAGOPAR_PRIVATE_KEY` | Clave privada de Pagopar |
| `PAGOPAR_BASE_URL` | URL base de la API de Pagopar |
| `PAGOPAR_CHECKOUT_BASE` | URL base del checkout de Pagopar |

---

## Email (SMTP)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `SMTP_HOST` | Servidor de correo | `smtp.gmail.com` |
| `SMTP_PORT` | Puerto del servidor | `587` |
| `SMTP_USER` | Usuario del correo | `tu@email.com` |
| `SMTP_PASSWORD` | Contraseña del correo | `password` |
| `SMTP_FROM` | Dirección de envío | `noreply@tudominio.com` |
| `SMTP_SECURE` | Usar SSL/TLS | `false` |

---

## Frontend

El frontend tiene su propio `.env` con una sola variable:

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL base del backend. Si se deja vacío usa el proxy de Vite apuntando a `localhost:8000` |

---

## Seguridad

- Nunca subas el archivo `.env` al repositorio
- El `JWT_SECRET` debe tener mínimo 32 caracteres — generalo con `openssl rand -hex 32`
- Cambiá todas las contraseñas de ejemplo antes de salir a producción