# ANEXO TÉCNICO: ARQUITECTURA Y CONTRATO DEL WEBHOOK MULTI-TENANT

## Fábrica de Agentes ARM para WhatsApp

---

## 1. Contrato de la API del Webhook (Meta Cloud API)

### 1.1 Endpoint de Verificación: `GET /webhook`
El endpoint GET es invocado exclusivamente por los servidores de Meta al configurar o validar la suscripción del Webhook.

* **Parámetros recibidos (Query String):**
  * `hub.mode`: Debe ser exactamente `'subscribe'`.
  * `hub.verify_token`: Token de verificación configurado en el panel de Meta (`META_VERIFY_TOKEN`).
  * `hub.challenge`: Cadena numérica aleatoria generada por Meta.
* **Comportamiento y Validación:**
  * Si `hub.mode === 'subscribe'` y `hub.verify_token === process.env.META_VERIFY_TOKEN`, se responde con código HTTP `200` y el cuerpo de la respuesta contiene únicamente el valor de `hub.challenge`.
  * Si la coincidencia falla, se rechaza de inmediato con código HTTP `403 Forbidden`.

### 1.2 Endpoint de Eventos Entrantes: `POST /webhook`
Receptor de mensajes, estados de entrega y eventos en tiempo real enviados por Meta.

* **Cabecera de Seguridad Obligatoria:** `X-Hub-Signature-256`.
* **Validación Criptográfica HMAC SHA-256:**
  * Se calcula el hash HMAC con algoritmo SHA-256 sobre el cuerpo crudo de la petición (`rawBody` sin parsear) utilizando el `META_APP_SECRET`.
  * La comparación entre la firma recibida (`sha256=...`) y la calculada se realiza estrictamente en **tiempo constante** (`crypto.timingSafeEqual`) para prevenir ataques de temporización (timing attacks).
  * Si la firma es inválida o no está presente, se rechaza inmediatamente con `403 Forbidden`.
* **Procesamiento Asíncrono e Idempotencia:**
  * **Tiempo de Respuesta:** Meta exige respuesta en menos de 3 a 5 segundos. El servidor registra el evento, verifica duplicados y retorna inmediatamente `200 OK` (ACK) sin esperar a que el LLM o las APIs externas finalicen.
  * **Detección de Duplicados:** Se extrae el `id` único del mensaje (`entry[].changes[].value.messages[].id`). Se consulta la tabla/registro de mensajes procesados (`processed_messages`); si el ID ya existe, se descarta silenciosamente con `200 OK`.
  * **Ejecución Asíncrona:** La orquestación y llamadas a agentes se delegan en segundo plano (job queue / async worker). Jamás se bloquea el hilo HTTP.

---

## 2. Máquina de Estados por Agente Especializado

El flujo de conversación sigue una arquitectura determinística supervisada por agentes coordinados:

```
[Inbound Message]
       │
       ▼
┌─────────────────────────────────┐
│   Agente 1: Coordinador         │ ──(Confianza baja)──► [Pide Aclaración (Máx 2)]
│   (Triaje de Intención y Canal) │ ──(2 fallos)────────► [Handoff Humano]
└─────────────────────────────────┘
       │
       ├─────────────────────────┬─────────────────────────┬─────────────────────────┐
       ▼                         ▼                         ▼                         ▼
┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐      ┌──────────────────┐
│  Agente 2:       │      │  Agente 3:       │      │  Agente 4:       │      │  Agente 5:       │
│  Calificador     │      │  Agendador       │      │  RAG-FAQ         │      │  Sincronizador   │
│  BANT            │      │  (Scheduler)     │      │  Base Conocim.   │      │  CRM (Supabase)  │
└──────────────────┘      └──────────────────┘      └──────────────────┘      └──────────────────┘
```

1. **Agente Coordinador (Router):**
   * Realiza el triaje instantáneo de cada mensaje entrante.
   * Extrae el `tenant_id` a partir del `phone_number_id` receptor.
   * Clasifica la intención: (a) Duda de información/precios, (b) Calificación/interés en servicio, (c) Agendamiento/reprogramación de cita, (d) Urgencia o emergencia.
   * **Regla de Confianza:** Si la confianza de clasificación es inferior al umbral (0.75), solicita aclaración al usuario con opciones cerradas en lugar de adivinar. Tras 2 intentos fallidos de aclaración consecutivos, escala inmediatamente a un operador humano.

2. **Agente Calificador:**
   * Capta y perfila el prospecto mediante preguntas cortas y empáticas (BANT simplificado: Necesidad, Urgencia y Parámetros del servicio).
   * Actualiza el puntaje de calificación del lead y su estado en el CRM.

3. **Agente Agendador (Scheduler):**
   * Gestiona el ciclo completo de la cita: consulta de disponibilidad en tiempo real vía Google Calendar API, bloqueo atómico de espacio, reprogramación y cancelación.
   * Programa la cola de recordatorios automatizados: 24 horas antes (confirmación de asistencia) y 2 horas antes (instrucciones de llegada).

4. **Agente RAG-FAQ:**
   * Responde dudas específicas del negocio (ubicación, estacionamiento, formas de pago, preparación previa) consultando exclusivamente la base de conocimiento vectorial y documental del tenant correspondiente.
   * Sin alucinaciones: si un dato no está en la base, ofrece canalizar la consulta con recepción.

5. **Agente Sincronizador CRM:**
   * Escribe de forma atómica y persistente los estados de leads, conversaciones y citas en Supabase con esquema aislado.

---

## 3. Modelo de Datos Relacional Multi-Tenant (Supabase / PostgreSQL)

Las tablas utilizan identificadores estrictos con aislamiento obligatorio por `tenant_id`:

### 3.1 Tabla `tenants`
```sql
CREATE TABLE tenants (
    id VARCHAR(50) PRIMARY KEY,               -- Identificador único (ej: tenant_dental_anglo)
    name VARCHAR(100) NOT NULL,               -- Nombre comercial del negocio
    waba_id VARCHAR(50) NOT NULL,             -- WhatsApp Business Account ID de Meta
    phone_number_id VARCHAR(50) UNIQUE NOT NULL, -- ID del número telefónico en Meta Cloud API
    calendar_id VARCHAR(120) NOT NULL,        -- ID del calendario en Google Calendar API
    timezone VARCHAR(50) DEFAULT 'America/Mexico_City', -- Zona horaria del negocio
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3.2 Tabla `conversations`
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_phone VARCHAR(25) NOT NULL,      -- Número E.164 del cliente
    channel VARCHAR(20) DEFAULT 'WHATSAPP',   -- Canal de origen (WHATSAPP, WEB_SIMULATOR)
    status VARCHAR(30) DEFAULT 'ACTIVE',      -- ACTIVE, PAUSED_BY_HUMAN, CLOSED
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3.3 Tabla `leads`
```sql
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(120),                        -- Nombre proporcionado por el prospecto
    phone VARCHAR(25) NOT NULL,               -- Teléfono de contacto
    service VARCHAR(150),                     -- Servicio o especialidad de interés
    budget_range VARCHAR(80),                 -- Rango presupuestal o tipo de financiamiento
    source VARCHAR(50) DEFAULT 'ORGANIC_INBOUND', -- Origen (GOOGLE_MAPS, META_ADS, DIRECT)
    status VARCHAR(30) DEFAULT 'NEW',         -- NEW, QUALIFIED, BOOKED, LOST
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3.4 Tabla `appointments`
```sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    service VARCHAR(150) NOT NULL,            -- Tratamiento o servicio agendado
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL, -- Inicio de la cita
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,   -- Fin de la cita
    calendar_event_id VARCHAR(150),           -- ID de evento devuelto por Google Calendar
    reminder_sent_24h BOOLEAN DEFAULT FALSE,  -- Indicador de recordatorio 24h despachado
    reminder_sent_2h BOOLEAN DEFAULT FALSE,   -- Indicador de recordatorio 2h despachado
    status VARCHAR(30) DEFAULT 'CONFIRMED',   -- CONFIRMED, RESCHEDULED, CANCELLED, COMPLETED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 4. Reintentos, Idempotencia y Concurrencia

1. **Reintentos con Backoff Exponencial:**
   * Todas las llamadas salientes a APIs externas (Google Calendar API, Supabase REST, Meta Graph API) están envueltas en un mecanismo de retry con retroceso exponencial y variación aleatoria (jitter): base 500 ms, factor 2x, máximo 3 reintentos.
2. **Claves de Idempotencia:**
   * **Idempotencia de Mensaje:** El `wamid` de Meta se registra en caché/tabla con TTL de 24 horas. Mensajes duplicados se descartan antes del pipeline del LLM.
   * **Idempotencia de Cita:** La creación de citas genera una clave de idempotencia compuesta: `${tenant_id}_${lead_id}_${starts_at}`. Prohibido insertar citas empalmadas en el mismo sillón/rampa.

---

## 5. Protocolo de Handoff a Humano (Intervención de Operador)

Cuando una conversación requiere traspaso a operador humano:
1. **Notificación al Cliente:** El bot envía un mensaje transparente y empático: *"Entendido. En este momento estoy pasando tu caso a uno de nuestros especialistas para que te atienda personalmente. En breve te contactan por aquí."*
2. **Silenciamiento del Bot:** El estado de la conversación cambia a `status = 'PAUSED_BY_HUMAN'`. El bot deja de procesar mensajes entrantes de ese número hasta que un operador humano presione "Reactivar Bot" en el panel o transcurran 24 horas sin actividad.
3. **Paquete de Contexto al Dueño/Operador:** Se despacha una alerta instantánea vía WhatsApp / Telegram al dueño con el expediente completo:
   * Nombre y teléfono del cliente.
   * Motivo de la pausa y nivel de escalación.
   * Historial de los últimos mensajes.
   * Datos del lead (servicio requerido, síntomas o modelo de auto).

---

## 6. Matriz de Escalación del Sistema

| Nivel | Tipo | Disparador | Acción del Sistema | Notificación |
| :--- | :--- | :--- | :--- | :--- |
| **Nivel 1** | Automático Estándar | Consultas FAQ, consulta de precios base, reserva de citas dentro de reglas. | Resuelto al 100% por agentes de forma autónoma. | Ninguna alerta externa requerida. |
| **Nivel 2** | Alerta Preventiva | Lead de alto valor (presupuesto mayor), queja leve o cliente frustrado detectado por análisis de sentimiento. | El bot continúa atendiendo pero marca el lead como prioritario en el CRM. | Alerta push al dueño: *"Lead VIP / Atención recomendada"*. |
| **Nivel 3** | Traspaso a Humano | Falla en 2 intentos de aclaración, solicitud explícita de "hablar con una persona", o solicitud fuera de catálogo. | Se pausa el bot (`PAUSED_BY_HUMAN`) y se envía ficha de traspaso. | Alerta inmediata al encargado de recepción con resumen y link directo al chat. |
| **Nivel 4** | Emergencia Crítica (Salud / Dental) | Paciente manifiesta dolor insoportable, hemorragia, traumatismo o inflamación severa en mandíbula/cara. | **1.** Disparo de alerta con máxima prioridad al odontólogo de guardia.<br>**2.** Envío inmediato de instrucciones de primeros auxilios y advertencia clínica: *"Por favor no tome medicamentos no recetados; acuda de inmediato a urgencias o llame a nuestra línea directa"*. **PROHIBIDO emitir diagnósticos o prescripciones farmacológicas.** | Alerta SMS / WhatsApp prioritaria con sonido distintivo al médico de guardia. |
