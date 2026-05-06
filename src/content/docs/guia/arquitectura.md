---
title: Arquitectura
description: Cómo está estructurado iPope CRM y cómo se conectan sus servicios
---

## Visión general

iPope CRM está compuesto por cuatro servicios que se levantan juntos usando Docker. Cada servicio tiene una responsabilidad específica y se comunica con los demás a través de la red interna de Docker.

## Servicios

### Frontend
- **Tecnología:** Vue 3
- **Puerto:** 3000
- **Descripción:** Interfaz web que usan los agentes para atender conversaciones, gestionar contactos, ver reportes y configurar el sistema.

### Backend principal
- **Tecnología:** Node.js + Express + Prisma
- **Puerto:** 8000
- **Descripción:** Cerebro del sistema. Maneja toda la lógica de negocio, la API REST, los webhooks de WhatsApp, la autenticación, la facturación y las notificaciones en tiempo real via Socket.IO.

### Backend secundario
- **Tecnología:** Laravel (PHP)
- **Puerto:** interno
- **Descripción:** Backend legacy que maneja algunas integraciones puntuales de WhatsApp.

### Base de datos
- **Tecnología:** PostgreSQL 16
- **Puerto:** interno (no expuesto en producción)
- **Descripción:** Guarda toda la información del sistema — conversaciones, mensajes, contactos, usuarios, facturas, configuración.

## Diagrama de servicios

---
```
Cliente (WhatsApp)
→ Proveedor (Meta / Twilio / 360dialog)
→ POST /api/webhook/{tenantSlug}/whatsapp
→ Backend Node.js (puerto 8000)
   ├── PostgreSQL (base de datos)
   └── Socket.IO → Frontend Vue (puerto 3000)
                        └── Agente responde
                              → POST /api/messages
                              → Proveedor envía al cliente
```

---
## Infraestructura con Docker

Todos los servicios se orquestan con Docker Compose. Con un solo comando se levantan todos juntos:

```bash
docker-compose up -d
```

Los servicios dependen entre sí en este orden:

1. **Base de datos** — se levanta primero
2. **Backend Node.js** — espera a que la base de datos esté lista
3. **Frontend** — espera a que el backend esté listo
4. **Backend PHP** — espera a que el backend esté listo

## Almacenamiento

El sistema usa dos volúmenes persistentes de Docker:

- **`crm_pgdata`** — datos de PostgreSQL
- **`crm_uploads`** — archivos subidos por los usuarios