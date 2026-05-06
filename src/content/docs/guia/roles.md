---
title: Roles y Permisos
description: Roles de usuario disponibles en iPope CRM y qué puede hacer cada uno
---

## Roles disponibles

iPope CRM tiene cinco roles. Cada usuario tiene asignado uno solo y define a qué partes del sistema puede acceder.

---

## SUPERADMIN

Es el administrador de toda la plataforma. No pertenece a ninguna empresa en particular.

**Puede:**
- Ver y gestionar todas las empresas (tenants)
- Crear y eliminar empresas
- Ver reportes globales de la plataforma
- Gestionar planes y precios
- Configurar ajustes globales de la plataforma
- Gestionar el staff de soporte

---

## ADMIN

Es el administrador de su propia empresa. Solo ve los datos de su tenant.

**Puede:**
- Gestionar usuarios de su empresa
- Configurar la integración con WhatsApp
- Ver todos los reportes de su empresa
- Gestionar departamentos, templates y tags
- Configurar el bot automático
- Ver y gestionar la facturación de su empresa

---

## SUPERVISOR

Supervisa el trabajo de los agentes dentro de su empresa.

**Puede:**
- Ver todas las conversaciones de su empresa
- Reasignar conversaciones entre agentes
- Ver reportes de su empresa
- Gestionar contactos

---

## AGENT

Es el rol base. Atiende las conversaciones de los clientes.

**Puede:**
- Ver y responder conversaciones asignadas a él
- Gestionar contactos
- Usar templates de respuesta
- Ver su propio pipeline

---

## SUPPORT

Es el staff de soporte de la plataforma. No pertenece a ninguna empresa.

**Puede:**
- Ver y gestionar tickets de soporte de todas las empresas
- No tiene acceso a las conversaciones ni datos de los tenants

---

## Resumen de accesos

| Sección | SUPERADMIN | ADMIN | SUPERVISOR | AGENT | SUPPORT |
|---------|-----------|-------|-----------|-------|---------|
| Panel de plataforma | ✅ | ❌ | ❌ | ❌ | ❌ |
| Gestión de tenants | ✅ | ❌ | ❌ | ❌ | ❌ |
| Usuarios de empresa | ✅ | ✅ | ❌ | ❌ | ❌ |
| Conversaciones | ✅ | ✅ | ✅ | ✅ | ❌ |
| Reportes | ✅ | ✅ | ✅ | ❌ | ❌ |
| Configuración | ✅ | ✅ | ❌ | ❌ | ❌ |
| Facturación | ✅ | ✅ | ❌ | ❌ | ❌ |
| Tickets de soporte | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## Estados de usuario

Además del rol, cada usuario tiene un estado que indica su disponibilidad:

| Estado | Descripción |
|--------|-------------|
| **ONLINE** | Disponible para recibir conversaciones |
| **AWAY** | Ausente temporalmente |
| **OFFLINE** | Desconectado |