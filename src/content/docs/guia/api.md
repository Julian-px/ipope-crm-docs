---
title: API
description: Endpoints disponibles en la API de iPope CRM
---

## Autenticación

Todos los endpoints protegidos requieren un token JWT en el header:
```
Authorization: Bearer <token>
```
El token se obtiene haciendo login en `/api/auth/login`.

---

## Endpoints públicos

### Health check
```
GET /api/health
```
Verifica que el servidor y la base de datos estén funcionando. Devuelve `{ ok: true }` si todo está bien.

### Autenticación
```
POST /api/auth/login        → Iniciar sesión
POST /api/auth/logout       → Cerrar sesión
GET  /api/auth/me           → Obtener usuario actual
```
> Límite: 10 intentos fallidos cada 15 minutos por IP.

### Registro
```
POST /api/signup            → Registro público de nuevas empresas
```
### Webhook de WhatsApp
```
POST /api/webhook/{tenantSlug}/whatsapp   → Recibir mensajes entrantes
```
> Límite: 120 requests por minuto por IP.

### Pagos (Pagopar)
```
POST /api/pagopar/webhook   → Webhook de notificación de pago
GET  /api/pagopar/return    → URL de retorno después del checkout
```
---

## Endpoints de empresa (requieren autenticación)

### Facturación
```
GET  /api/billing                          → Ver plan, facturas y estado de la empresa
POST /api/billing/invoices/:id/checkout    → Generar URL de pago para una factura
POST /api/billing/activate                 → Activar plan desde trial
POST /api/billing/invoices/:id/sync        → Sincronizar estado de pago con Pagopar
```
### Soporte
```
GET  /api/support           → Ver tickets de soporte de la empresa
POST /api/support           → Crear ticket de soporte
```
---

## Endpoints de producto (requieren autenticación + billing activo)

Estos endpoints quedan bloqueados si la empresa tiene pagos vencidos fuera del período de gracia.

### Usuarios
```
GET    /api/users           → Listar usuarios de la empresa
POST   /api/users           → Crear usuario
PATCH  /api/users/:id       → Editar usuario
DELETE /api/users/:id       → Eliminar usuario
```
### Contactos
```
GET    /api/contacts        → Listar contactos
POST   /api/contacts        → Crear contacto
PATCH  /api/contacts/:id    → Editar contacto
DELETE /api/contacts/:id    → Eliminar contacto
```
### Conversaciones
```
GET    /api/conversations           → Listar conversaciones
GET    /api/conversations/:id       → Ver conversación
PATCH  /api/conversations/:id       → Editar conversación (asignar, resolver, etc.)
```
### Mensajes
```
GET    /api/messages                → Listar mensajes de una conversación
POST   /api/messages                → Enviar mensaje
```
### Tags
```
GET    /api/tags            → Listar tags
POST   /api/tags            → Crear tag
PATCH  /api/tags/:id        → Editar tag
DELETE /api/tags/:id        → Eliminar tag
```
### Templates
```
GET    /api/templates       → Listar templates
POST   /api/templates       → Crear template
PATCH  /api/templates/:id   → Editar template
DELETE /api/templates/:id   → Eliminar template
```
### Departamentos
```
GET    /api/departments      → Listar departamentos
POST   /api/departments      → Crear departamento
PATCH  /api/departments/:id  → Editar departamento
DELETE /api/departments/:id  → Eliminar departamento
```
### Pipeline
```
GET    /api/pipeline                → Listar etapas y deals
POST   /api/pipeline/deals          → Crear deal
PATCH  /api/pipeline/deals/:id      → Editar deal
DELETE /api/pipeline/deals/:id      → Eliminar deal
```
### Reglas del bot
```
GET    /api/bot-rules        → Listar reglas del bot
POST   /api/bot-rules        → Crear regla
PATCH  /api/bot-rules/:id    → Editar regla
DELETE /api/bot-rules/:id    → Eliminar regla
```
### Configuración de la empresa
```
GET    /api/settings         → Ver configuración
PATCH  /api/settings         → Actualizar configuración
```
### Estadísticas y reportes
```
GET    /api/stats            → Estadísticas generales del día
GET    /api/reports          → Reportes de conversaciones y agentes
```
### Archivos
```
POST   /api/upload           → Subir archivo (máx. 25MB)
```
---

## Endpoints de plataforma (solo SUPERADMIN)
```
GET    /api/platform/stats                          → Estadísticas globales
GET    /api/platform/tenants                        → Listar todos los tenants
POST   /api/platform/tenants                        → Crear tenant
PATCH  /api/platform/tenants/:id                    → Editar tenant
DELETE /api/platform/tenants/:id                    → Eliminar tenant
POST   /api/platform/tenants/:id/rotate-secret      → Rotar webhook secret
GET    /api/platform/tenants/:id/invoices           → Ver facturas de un tenant
POST   /api/platform/tenants/:id/invoices           → Crear factura manualmente
POST   /api/platform/invoices/:id/pay               → Marcar factura como pagada
POST   /api/platform/invoices/:id/cancel            → Cancelar factura
POST   /api/platform/invoices/generate              → Generar facturas del mes
GET    /api/platform/settings                       → Ver configuración de plataforma
PATCH  /api/platform/settings                       → Actualizar configuración
POST   /api/platform/settings/test-email            → Probar configuración SMTP
GET    /api/platform/reports/revenue                → Reporte de ingresos por mes
GET    /api/platform/reports/tenants                → Reporte por tenant
GET    /api/platform/reports/collection             → Reporte de cobranza
GET    /api/platform/plans                          → Listar planes
POST   /api/platform/plans                          → Crear plan
PATCH  /api/platform/plans/:id                      → Editar plan
GET    /api/platform/support                        → Ver tickets de soporte
GET    /api/platform/support/categories             → Ver categorías de soporte
```
---

## Formato de errores

Todos los errores siguen este formato:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "path": "email", "message": "Invalid email" }
    ]
  }
}
```

| Código | HTTP | Descripción |
|--------|------|-------------|
| `VALIDATION_ERROR` | 400 | Datos inválidos |
| `UNAUTHORIZED` | 401 | Sin autenticación o token inválido |
| `FORBIDDEN` | 403 | Sin permisos suficientes |
| `NOT_FOUND` | 404 | Recurso no encontrado |
| `CONFLICT` | 409 | Conflicto de unicidad |
| `UNPROCESSABLE` | 422 | Regla de negocio violada |
| `TOO_MANY_REQUESTS` | 429 | Rate limit excedido |
| `INTERNAL_ERROR` | 500 | Error del servidor |