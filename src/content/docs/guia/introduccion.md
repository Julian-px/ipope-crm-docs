---
title: Introducción
description: Qué es iPope CRM y para qué sirve
---

## ¿Qué es iPope CRM?

iPope CRM es una plataforma SaaS que permite a empresas gestionar conversaciones de WhatsApp con sus clientes desde un panel web. En vez de que cada empleado atienda desde su celular, todos los mensajes llegan a un solo lugar y los agentes los responden desde la computadora.

## Partes del sistema

| Parte | Tecnología | Descripción |
|-------|-----------|-------------|
| Frontend | Vue 3 | Interfaz web que usan los agentes |
| Backend principal | Node.js + Express | Lógica del sistema, API, webhooks |
| Backend secundario | Laravel (PHP) | Manejo puntual de WhatsApp |
| Base de datos | PostgreSQL | Guarda conversaciones, usuarios, contactos |

## ¿Cómo fluye un mensaje?

1. Un cliente manda un WhatsApp
2. El proveedor (Meta, Twilio, etc.) lo reenvía al CRM via webhook
3. El backend recibe el mensaje y crea el contacto si no existe
4. Si no hay agente disponible, el bot responde automáticamente
5. Un agente toma la conversación y responde desde el panel
6. El backend envía la respuesta al proveedor, que se la manda al cliente

## Roles del sistema

| Rol | Descripción |
|-----|-------------|
| **SUPERADMIN** | Gestiona toda la plataforma y crea empresas |
| **ADMIN** | Gestiona su empresa, usuarios y configuración |
| **SUPERVISOR** | Supervisa agentes y conversaciones |
| **AGENT** | Atiende conversaciones de clientes |
| **SUPPORT** | Soporte de la plataforma hacia las empresas |

## Multi-tenant

El sistema está diseñado para que múltiples empresas usen la misma instalación. Cada empresa es un **tenant** con sus propios usuarios, contactos, conversaciones y configuración, completamente separados de las demás.