---
title: Facturación
description: Cómo funciona el sistema de facturación y pagos en iPope CRM
---

## Visión general

iPope CRM usa un sistema de facturación mensual por suscripción. Los pagos se procesan a través de **Pagopar**, un procesador de pagos paraguayo. Cada empresa (tenant) tiene su propio historial de facturas y plan asignado.

---

## Estados de una empresa según facturación

| Estado | Descripción |
|--------|-------------|
| `ACTIVE` | La empresa está al día con los pagos |
| `PENDING_PAYMENT` | Tiene una factura pendiente de pago |
| `SUSPENDED` | Fue suspendida por falta de pago |

Cuando una empresa está en `PENDING_PAYMENT` o `SUSPENDED`, el sistema redirige automáticamente a todos sus usuarios a la página de facturación hasta que se regularice el pago.

---

## Estados de una factura

| Estado | Descripción |
|--------|-------------|
| `PENDING` | Pendiente de pago |
| `PAID` | Pagada |

---

## Planes

Cada empresa tiene un plan asignado con un precio mensual. Los planes se gestionan desde el panel del SUPERADMIN en **Platform Plans**.

Un tenant puede estar en modo **trial** cuando el precio mensual es 0 pero el plan tiene un precio mayor a 0. En ese caso puede activar el plan pagando la primera factura.

---

## Flujo de pago

### Pago de factura existente

1. El ADMIN va a **Facturación** en el menú
2. Ve la lista de facturas con su estado
3. En una factura `PENDING` hace click en **Pagar**
4. El sistema crea una orden en Pagopar y redirige al checkout
5. El usuario paga en el checkout de Pagopar
6. Pagopar notifica al CRM via webhook
7. La factura se marca como `PAID` automáticamente

### Activación desde trial

1. El ADMIN va a **Facturación**
2. Hace click en **Activar plan**
3. El sistema crea la primera factura y una orden en Pagopar
4. El usuario paga en el checkout
5. Al confirmar el pago, la empresa pasa a estado `ACTIVE` y el precio mensual se actualiza automáticamente

---

## Configuración de Pagopar

Para que el sistema de pagos funcione, el SUPERADMIN debe configurar estas variables en el `.env`:

| Variable | Descripción |
|----------|-------------|
| `PAGOPAR_PUBLIC_KEY` | Clave pública de Pagopar |
| `PAGOPAR_PRIVATE_KEY` | Clave privada de Pagopar |
| `PAGOPAR_BASE_URL` | URL base de la API de Pagopar |
| `PAGOPAR_CHECKOUT_BASE` | URL base del checkout de Pagopar |

Si Pagopar no está configurado, el botón de pago no estará disponible y el sistema mostrará un mensaje indicando que hay que contactar al administrador de la plataforma.

---

## Webhook de Pagopar

Pagopar notifica al CRM cuando un pago cambia de estado enviando un `POST` a: