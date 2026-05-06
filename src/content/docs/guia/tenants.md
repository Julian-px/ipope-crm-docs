---
title: Multi-tenant
description: Cómo funciona la gestión de múltiples empresas en iPope CRM
---

## ¿Qué es un tenant?

Un tenant es una empresa que usa la plataforma. Cada tenant tiene sus propios usuarios, contactos, conversaciones, configuración y facturación, completamente separados de los demás. El sistema puede tener múltiples tenants funcionando al mismo tiempo en una sola instalación.

---

## Estados de un tenant

| Estado | Descripción |
|--------|-------------|
| `ACTIVE` | La empresa está activa y operando normalmente |
| `PENDING_PAYMENT` | Tiene una factura de activación pendiente |
| `SUSPENDED` | Fue suspendida por falta de pago |

---

## Datos de un tenant

Cada tenant tiene los siguientes datos:

| Campo | Descripción |
|-------|-------------|
| `slug` | Identificador único en minúsculas, usado en la URL del webhook |
| `name` | Nombre de la empresa |
| `plan` | Plan contratado |
| `monthlyPrice` | Precio mensual |
| `billingDay` | Día del mes en que se genera la factura (1–28) |
| `currency` | Moneda de facturación |
| `graceDays` | Días de gracia después del vencimiento antes de suspender |
| `webhookSecret` | Secret para autenticar los webhooks de WhatsApp |

---

## Crear un tenant

Solo el **SUPERADMIN** puede crear tenants desde **Tenants** en el panel de plataforma. Al crear un tenant se generan automáticamente:

- El usuario ADMIN de la empresa con el email y contraseña indicados
- La configuración por defecto (mensaje de bienvenida, horario de atención, bot activado)
- Las etapas del pipeline (Nuevo lead, Contactado, Propuesta, Ganado, Perdido)
- Un webhook secret aleatorio

### Datos requeridos para crear un tenant

| Campo | Descripción |
|-------|-------------|
| `slug` | 4–50 caracteres, solo minúsculas, números y guiones |
| `name` | Nombre de la empresa, 2–120 caracteres |
| `adminEmail` | Email del administrador de la empresa |
| `adminPassword` | Contraseña del administrador, mínimo 8 caracteres |
| `adminName` | Nombre del administrador |

### Datos opcionales

| Campo | Descripción | Default |
|-------|-------------|---------|
| `plan` | Plan asignado | `FREE` |
| `monthlyPrice` | Precio mensual | `0` |
| `billingDay` | Día de facturación | `1` |
| `currency` | Moneda | `USD` |

---

## Gestionar un tenant

El SUPERADMIN puede editar estos campos de un tenant existente:

- Nombre
- Plan
- Estado activo/inactivo
- Precio mensual
- Día de facturación
- Moneda

### Desactivar un tenant

Cambiando `isActive` a `false` el tenant queda desactivado. Sus usuarios no pueden iniciar sesión y los webhooks de WhatsApp devuelven `403 FORBIDDEN`.

### Rotar el webhook secret

El SUPERADMIN puede rotar el webhook secret de un tenant desde el panel. Al rotar, el secret anterior queda invalidado inmediatamente.

---

## Facturas de un tenant

El SUPERADMIN puede desde el panel:

- Ver todas las facturas de un tenant
- Crear facturas manualmente
- Marcar una factura como pagada manualmente
- Cancelar una factura
- Generar facturas para todos los tenants activos de un período determinado

### Generación automática de facturas

El sistema genera facturas automáticamente cada mes para todos los tenants activos con precio mensual mayor a 0. Se puede también generar manualmente para un período específico con el formato `YYYY-MM`.

---

## Reportes de plataforma

El SUPERADMIN tiene acceso a reportes globales de la plataforma:

**Reporte de ingresos** — facturado, cobrado y pendiente por mes, hasta los últimos 36 meses.

**Reporte de tenants** — por cada tenant muestra usuarios, conversaciones, contactos, total pagado, total pendiente y tasa de cobranza.

**Reporte de cobranza** — resumen global de facturas por estado y tasa de cobranza general de la plataforma.