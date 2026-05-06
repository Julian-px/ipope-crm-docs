---
title: Integración WhatsApp
description: Cómo conectar iPope CRM con un proveedor de WhatsApp
---

# Guía de Integración WhatsApp

Esta guía explica cómo conectar una empresa (tenant) de este CRM con un proveedor de WhatsApp. El sistema es **multi-empresa**: cada empresa tiene su propia URL de webhook, secret, credenciales de API y reglas de bot.

## Tabla de contenidos

1. [Conceptos](#conceptos)
2. [Arquitectura del flujo](#arquitectura-del-flujo)
3. [Obtener credenciales del CRM](#obtener-credenciales-del-crm)
4. [Webhook entrante (recibir mensajes)](#webhook-entrante-recibir-mensajes)
   - [URL y secret](#url-y-secret)
   - [Verificación por token](#verificación-por-token-simple)
   - [Verificación por firma HMAC](#verificación-por-firma-hmac-recomendado)
   - [Payload](#payload)
   - [Respuestas](#respuestas)
5. [Envío saliente (mensajes del agente)](#envío-saliente-mensajes-del-agente)
   - [Proveedor Log (desarrollo)](#proveedor-log-desarrollo)
   - [Meta Cloud API](#meta-cloud-api)
   - [Twilio](#twilio)
   - [360dialog](#360dialog)
6. [Rate limits](#rate-limits)
7. [Errores](#errores)
8. [Ejemplos de prueba (curl)](#ejemplos-de-prueba-curl)
9. [Troubleshooting](#troubleshooting)

---

## Conceptos

- **Tenant / Empresa**: cada organización que usa el CRM. Tiene un `slug` único, un `webhookSecret` propio y su propia configuración de proveedor.
- **Webhook entrante**: endpoint HTTP que tu proveedor (Meta, Twilio, 360dialog, n8n, Make, etc.) va a llamar cuando un cliente envíe un mensaje.
- **Envío saliente**: cuando un agente responde desde el CRM, el backend reenvía el mensaje al proveedor configurado en la pestaña "WhatsApp" de Configuración.

## Arquitectura del flujo

```
Cliente final (WhatsApp)
         │
         ▼  (mensaje entrante)
Proveedor (Meta / Twilio / 360dialog)
         │   ─── HTTPS + firma ───▶  POST /api/webhook/{tenantSlug}/whatsapp
         ▼                            (CRM valida token o HMAC,
                                       crea contacto + conversación,
                                       ejecuta bot si no hay agente,
                                       emite evento por Socket.IO)
                                             │
                                             ▼
                                     Agentes en el CRM
                                             │
                                             ▼ (respuesta del agente)
                           POST /api/messages  ─── el backend
                                                   llama al proveedor
                                                   configurado del tenant
                                             │
                                             ▼
                                     Proveedor envía mensaje
                                             │
                                             ▼
                                     Cliente final (WhatsApp)
```

## Obtener credenciales del CRM

1. Entrá como **ADMIN** de tu empresa (no superadmin) al CRM.
2. Menú → **Configuración** → pestaña **Integración**.
3. Vas a ver:
   - **Webhook URL**: `https://tu-dominio/api/webhook/{tu-slug}/whatsapp`
   - **Webhook Secret**: string hex de 64 caracteres
4. Copiá ambos y guardalos en un gestor de secretos. El secret se muestra siempre; podés rotarlo desde esa misma pantalla (botón "Rotar").

> ⚠️ Al rotar el secret, el valor anterior queda invalidado. Actualizá tu proveedor inmediatamente para no perder mensajes.

## Webhook entrante (recibir mensajes)

### URL y secret

```
POST https://tu-dominio/api/webhook/{tenantSlug}/whatsapp
Content-Type: application/json
```

Donde `{tenantSlug}` es el identificador de tu empresa (por ejemplo `empresa-acme`).

Si el tenant tiene `webhookSecret` configurado (siempre, por default), **todos los requests deben autenticarse** por uno de los dos métodos siguientes:

### Verificación por token simple

Agregá el header:

```
X-Webhook-Token: <webhookSecret>
```

Útil para integraciones rápidas con Zapier, Make o n8n donde no podés calcular HMAC.

### Verificación por firma HMAC (recomendado)

Calculá `HMAC-SHA256(secret, raw_body)` en hexadecimal y pasalo en:

```
X-Webhook-Signature: <hex>
```

Ejemplo en Node.js:

```js
import crypto from 'crypto'
const body = JSON.stringify({ phone: '595981234567', message: 'hola' })
const signature = crypto.createHmac('sha256', secret).update(body).digest('hex')

fetch(`${webhookUrl}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Webhook-Signature': signature },
  body,
})
```

La comparación es **timing-safe** (usa `crypto.timingSafeEqual`). Si la firma es inválida o el header falta, la respuesta es `401 UNAUTHORIZED`.

### Payload

```json
{
  "phone": "595981234567",
  "message": "Hola, necesito información",
  "name": "Juan Pérez"
}
```

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `phone` | string | sí | Número del cliente. Solo dígitos opcionalmente precedido de `+`. Longitud 5–30. |
| `message` | string | sí | Texto del mensaje. Máx. 4096 caracteres. |
| `name` | string | no | Nombre visible del cliente. Si el contacto ya existe y pasás `name`, se actualiza. |

### Respuestas

| Código | Cuerpo | Cuándo |
|---|---|---|
| `200` | `{"status":"ok","conversationId":12}` | Procesado correctamente |
| `400` | `{"error":{"code":"VALIDATION_ERROR","details":[...]}}` | Payload inválido |
| `401` | `{"error":{"code":"UNAUTHORIZED","message":"Invalid webhook signature"}}` | Firma/token incorrecto |
| `403` | `{"error":{"code":"FORBIDDEN","message":"Tenant disabled"}}` | Empresa desactivada por el superadmin |
| `404` | `{"error":{"code":"NOT_FOUND","message":"Tenant not found"}}` | Slug inexistente |
| `429` | `{"error":{"code":"TOO_MANY_REQUESTS"}}` | Más de 120 req/min |

**Comportamiento de dedupe:** si recibís múltiples webhooks del mismo número dentro de 24h, el CRM reutiliza la conversación abierta en vez de crear una nueva.

**Bot / Horario:** si la conversación no tiene agente asignado:
1. Si estás fuera del horario de atención y "Respuesta fuera de horario" está activa → se responde con el mensaje fuera de horario.
2. Si no, y alguna regla del bot hace match, se responde con la regla (ordenadas por `priority` desc).

## Envío saliente (mensajes del agente)

Cuando un agente responde desde el CRM, el backend usa el proveedor configurado en **Configuración → WhatsApp**. Estas credenciales son **por empresa** (viven en `Setting` con tenant scope).

### Proveedor Log (desarrollo)

No envía nada de verdad; solo escribe en los logs del backend. Útil para testear el flujo del CRM sin un proveedor real.

```
whatsapp_provider = log
```

### Meta Cloud API

```
whatsapp_provider = meta
whatsapp_meta_token = EAAG...               # System User token con permiso whatsapp_business_messaging
whatsapp_meta_url   = https://graph.facebook.com/v18.0/{PHONE_NUMBER_ID}/messages
```

**Configurar webhook en Meta Developers:**
1. En la app de Meta, agregá el producto "WhatsApp" y configurá el Phone Number ID.
2. En "Webhooks" → "WhatsApp Business Account":
   - **Callback URL**: `https://tu-dominio/api/webhook/{tu-slug}/whatsapp`
   - **Verify token**: usá el webhook secret del CRM
3. Suscribite al evento `messages`.
4. Meta envía un `GET` de verificación y luego `POST` con el payload. Como Meta usa un formato propio (con arrays anidados), **necesitás un adapter**: un pequeño worker que transforme el payload de Meta al shape `{phone, message, name}` antes de POSTear al CRM. Ejemplo mínimo (Cloudflare Worker / Vercel Edge):

```js
export default {
  async fetch(req, env) {
    if (req.method === 'GET') {
      // Meta verification
      const url = new URL(req.url)
      if (url.searchParams.get('hub.verify_token') === env.VERIFY_TOKEN) {
        return new Response(url.searchParams.get('hub.challenge'))
      }
      return new Response('forbidden', { status: 403 })
    }
    const data = await req.json()
    const change = data.entry?.[0]?.changes?.[0]?.value
    const msg = change?.messages?.[0]
    if (!msg || msg.type !== 'text') return new Response('ok')
    const phone = msg.from
    const name = change.contacts?.[0]?.profile?.name
    const body = JSON.stringify({ phone, message: msg.text.body, name })
    await fetch(env.CRM_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Webhook-Token': env.CRM_SECRET },
      body,
    })
    return new Response('ok')
  }
}
```

### Twilio

```
whatsapp_provider            = twilio
whatsapp_twilio_account_sid  = ACxxxxxxxxxxxx
whatsapp_twilio_auth_token   = xxxxxxxxxxxx
whatsapp_twilio_from         = +14155238886
```

**Webhook en Twilio:**
1. En la consola, Messaging → Settings → WhatsApp sandbox (o número productivo).
2. **When a message comes in** → `https://tu-dominio/api/webhook/{tu-slug}/whatsapp`
3. Twilio envía `application/x-www-form-urlencoded` con campos `From`, `To`, `Body`, etc. Como el CRM espera JSON con `phone`/`message`, necesitás un adapter (igual que Meta). Ejemplo en un worker:

```js
const params = await req.formData()
const phone = params.get('From').replace('whatsapp:', '').replace('+', '')
const message = params.get('Body')
const name = params.get('ProfileName') || undefined
```

### 360dialog

```
whatsapp_provider              = 360dialog
whatsapp_360dialog_api_key     = D360-xxxxxxxx
```

360dialog envía webhooks con el mismo formato que Meta Cloud API. Usá el mismo adapter que describí en la sección de Meta.

## Rate limits

| Endpoint | Límite | Ventana |
|---|---|---|
| `POST /api/webhook/{slug}/whatsapp` | 120 requests | por minuto por IP |
| `POST /api/auth/login` | 10 requests | 15 min por IP |

Las respuestas rate-limited devuelven headers `RateLimit-Limit`, `RateLimit-Remaining` y `RateLimit-Reset`. Si tu proveedor hace bursts más grandes, contactanos para subir el límite del plan.

## Errores

El formato de error es consistente en toda la API:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [
      { "path": "phone", "message": "phone must be digits" }
    ]
  }
}
```

Códigos comunes:

| Code | HTTP | Significado |
|---|---|---|
| `VALIDATION_ERROR` | 400 | payload inválido (ver `details`) |
| `UNAUTHORIZED` | 401 | token/firma inválidos o ausentes |
| `FORBIDDEN` | 403 | autenticado pero sin permisos / tenant desactivado |
| `NOT_FOUND` | 404 | recurso inexistente (slug, id…) |
| `CONFLICT` | 409 | violación de unicidad |
| `UNPROCESSABLE` | 422 | regla de negocio violada |
| `TOO_MANY_REQUESTS` | 429 | rate limit excedido |
| `FILE_TOO_LARGE` | 413 | upload superior al límite |
| `INTERNAL_ERROR` | 500 | error del servidor |

## Ejemplos de prueba (curl)

### Probar el webhook con token simple

```bash
SLUG="default"
SECRET="pegar-aquí-el-webhook-secret"
URL="https://tu-dominio/api/webhook/$SLUG/whatsapp"

curl -X POST "$URL" \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Token: $SECRET" \
  -d '{"phone":"595981234567","message":"hola","name":"Cliente de prueba"}'
```

Respuesta esperada:
```json
{"status":"ok","conversationId":42}
```

### Probar con firma HMAC

```bash
SLUG="default"
SECRET="pegar-aquí-el-webhook-secret"
URL="https://tu-dominio/api/webhook/$SLUG/whatsapp"
BODY='{"phone":"595981234567","message":"hola","name":"Cliente de prueba"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$SECRET" -hex | awk '{print $2}')

curl -X POST "$URL" \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Signature: $SIG" \
  -d "$BODY"
```

### Login + consulta de conversaciones

```bash
# 1. Login
TOKEN=$(curl -s -X POST https://tu-dominio/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.com","password":"admin123"}' | jq -r .token)

# 2. Listar conversaciones abiertas
curl -s https://tu-dominio/api/conversations?status=OPEN \
  -H "Authorization: Bearer $TOKEN" | jq .
```

### Enviar mensaje como agente

```bash
curl -X POST https://tu-dominio/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"conversation_id": 42, "message": "Hola, ¿en qué puedo ayudarte?"}'
```

## Troubleshooting

**El webhook devuelve 404 "Tenant not found"**
→ el `slug` de la URL no coincide con ningún tenant. Ver el slug exacto en *Configuración → Integración*.

**401 "Invalid webhook signature"**
→ el `X-Webhook-Token` o `X-Webhook-Signature` no match. Si rotaste el secret hace poco, actualizá el proveedor.

**400 "VALIDATION_ERROR" en `phone`**
→ el teléfono tiene caracteres no numéricos. Limpiá el `from` del proveedor antes de reenviarlo (`.replace(/\D/g, '')`).

**No veo mensajes entrantes en la UI**
→ 1) verificá que el webhook esté devolviendo 200 en los logs del proveedor; 2) abrí DevTools → Network → WS y confirmá que el Socket.IO está conectado (status 101); 3) mirá los logs del backend con `docker compose logs -f backend`.

**El bot no responde**
→ el bot solo responde cuando la conversación **no tiene agente asignado**. Si vos tomaste la conversación ya no se dispara. Además, verificá que la regla esté `enabled=true` y que `bot_enabled=true` en settings.

**Envío saliente falla silenciosamente**
→ los errores del proveedor quedan en los logs del backend (`pino`). Filtralos con:
```bash
docker compose logs backend | grep "WhatsApp send error"
```
Revisá que las credenciales del proveedor estén completas en la pestaña "WhatsApp".

---

## Soporte

Para ampliar límites, agregar proveedores o reportar bugs, abrí un issue en el repositorio o contactá al equipo de plataforma.
