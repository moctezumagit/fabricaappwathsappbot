# 🚗 RESUMEN DE ENTREGA: FASE 2 — PILOTO REAL TALLER PIMA

> **Proyecto:** Fábrica de Agentes ARM para WhatsApp  
> **Cliente / Tenant:** Centro de Diagnóstico Automotriz PIMA (`tenant_taller_pima`)  
> **Fecha:** 13 de Noviembre de 2026  
> **Entorno:** Node.js (módulos nativos, CommonJS, Node >=18)  
> **Resultado de Pruebas:** 20/20 Pruebas E2E en Verde (`tests/pima-e2e.test.js`) • 0 Secretos Detectados (`scripts/check-secrets.js`)

---

## 🎯 1. ¿Qué Quedó Hecho? (Los 8 Alcances de Fase 2)

El piloto real de **Centro de Diagnóstico Automotriz PIMA** ha sido construido modularmente en `source/` reutilizando la lógica del simulador sin tocar `source/demo/`:

1. **Webhook de WhatsApp Meta Cloud API (`source/webhook/`):**
   * **Handshake GET (`source/webhook/server.js`):** Valida `hub.mode === 'subscribe'` y `hub.verify_token === process.env.META_VERIFY_TOKEN`, retornando el `hub.challenge` con código HTTP 200. Rechaza tokens no autorizados con 403.
   * **Verificación Criptográfica POST (`source/webhook/verifier.js`):** Valida la firma HMAC-SHA256 de la cabecera `X-Hub-Signature-256` utilizando `crypto.timingSafeEqual` en tiempo constante estricto para mitigar ataques de temporización.
   * **ACK Inmediato y Procesamiento Asíncrono:** Retorna `200 OK` en milisegundos (<3s) cumpliendo las directrices de Meta y despacha el procesamiento de mensajes al orquestador.
   * **Deduplicación Idempotente por WAMID:** Descarta mensajes duplicados enviados por reintentos de red de Meta.

2. **Esquema Supabase y Aislamiento RLS (`source/db/`):**
   * **DDL PostgreSQL (`source/db/schema-pima.sql`):** Define las tablas `tenants`, `conversations`, `leads`, `appointments` y `messages`.
   * **Row Level Security (RLS):** Habilitado en todas las tablas del dominio. Las políticas fuerzan `tenant_id = current_setting('app.current_tenant_id', true)`, impidiendo fugas de datos entre talleres o clientes.
   * **Adaptador Determinístico (`source/db/db-client.js`):** Operaciones CRUD transaccionales con emulación estricta de RLS para pruebas y modo producción.

3. **Integración con Google Calendar (`source/calendar/calendar-service.js`):**
   * **Bloques Determinísticos de 45 Minutos:** Cada cita de diagnóstico por escáner y revisión se reserva en ventanas exactas de 45 min, resolviendo el cuello de botella físico de recepción reportado en el dossier de PIMA.
   * **Idempotencia de Citas:** Generación de clave compuesta `${tenant_id}_${lead_id}_${starts_at}` que previene doble reserva o empalme de horarios en la misma rampa.
   * **Reagendamiento Contextual:** Actualiza dinámicamente horarios solicitados por el cliente si pide mover su cita.

4. **Base de Conocimiento RAG y Catálogo Real (`source/rag/pima-knowledge.js`):**
   * **Servicios Reales:** Extraídos estrictamente del dossier (`specs/investigacion/02-taller-mecanico-pima.md`): Diagnóstico por Escáner Computarizado, Frenos, Afinación de Motor, Suspensión/Dirección y Fallas de Motor.
   * **REGLA DE ORO DE PRECIOS:** **Cero precios inventados.** Todo precio de mano de obra y piezas no entregado formalmente por el dueño está tipificado como `PENDIENTE_DATO_DUEÑO`. El bot aclara al cliente que la cotización formal se entrega por escrito tras la revisión de 45 min en rampa.
   * **Ubicación Real:** Información de la región Izúcar de Matamoros / Puebla con enlace a su ficha en Google Maps.

5. **Motor Regla 10/90 (`source/orchestrator/pima-orchestrator.js`):**
   * **90% Determinismo:** Máquina de estados finita (`INIT`, `AWAITING_NAME`, `BOOKED`, `ESCALATED`, `ARCO_OPT_OUT`), extracción regex de entidades vehiculares (Año, Marca, Modelo y Síntoma).
   * **10% Redacción Natural:** Respuestas claras, empáticas y respetuosas en español de México.

6. **Protocolo de Escalación a Humano (Handoff Nivel 3):**
   * Detecta solicitudes explícitas de asistencia humana ("hablar con una persona", "asesor humano", "encargado").
   * Pausa de inmediato la conversación (`PAUSED_BY_HUMAN`) para que el bot no interfiera.
   * Genera un **paquete estructurado de handoff** para el dueño con: teléfono del cliente, vehículo, síntoma detectado y registro de conversación.

7. **Cumplimiento LFPDPPP y Derechos ARCO:**
   * **Aviso Simplificado:** Inyectado de forma automática en el primer mensaje de la conversación con enlace a la política de privacidad.
   * **Derecho de Supresión (ARCO):** Si el usuario solicita "eliminar mis datos", el sistema anonimiza su ficha, cancela sus citas y emite confirmación formal.

8. **20 Pruebas E2E Automatizadas (`tests/pima-e2e.test.js`):**
   * 100% de la suite pasando en verde (20/20) cubriendo webhook, HMAC, idempotencia, RAG, Calendar, 10/90, handoff y LFPDPPP.
   * Escaneo de secretos verificado con `scripts/check-secrets.js` (0 secretos).

---

## 🛑 2. ¿Qué Falta? (Datos y Credenciales que debe dar el Dueño)

Para pasar del entorno de pruebas al **Go-Live en Producción**, el dueño de Taller PIMA debe suministrar los siguientes datos reales:

| Dato Requerido | Variable / Destino | Descripción e Impacto |
| :--- | :--- | :--- |
| **Tabulador de Precios Oficial** | `source/rag/pima-knowledge.js` | Costo oficial del escaneo (y si se bonifica o no a la reparación), costo base de afinación, frenos y mano de obra para reemplazar `PENDIENTE_DATO_DUEÑO`. |
| **Horarios Oficiales del Taller** | `PIMA_PROFILE.operating_hours` | Horario de apertura y cierre entre semana y sábados para configurar los límites de ranuras en Google Calendar. |
| **Dirección Física Completa** | `PIMA_PROFILE.location.address` | Calle, número y colonia exacta en Izúcar de Matamoros para incluirla en el mensaje de confirmación de cita. |
| **WhatsApp Business Number ID** | `META_PHONE_NUMBER_ID` | Identificador del número de teléfono oficial verificado en Meta Cloud API. |
| **WhatsApp App Secret** | `META_APP_SECRET` | Secreto de la aplicación en Meta for Developers para validar la firma HMAC en producción. |
| **WhatsApp System User Token** | `META_ACCESS_TOKEN` | Token permanente de usuario del sistema para envío de mensajes de plantilla y servicio. |
| **Meta Verify Token** | `META_VERIFY_TOKEN` | Cadena secreta acordada para el handshake inicial del webhook con Meta. |
| **Google Calendar ID / Service Account** | `GOOGLE_SERVICE_ACCOUNT_JSON` | Correo del calendario de taller y credenciales JSON para inserción directa en Google Calendar. |
| **URL del Aviso de Privacidad** | `PIMA_PROFILE.privacy_policy_url` | Enlace formal al aviso de privacidad integral en la web del taller. |

---

## 💻 3. Comandos Exactos para Correrlo y Probarlo

### A. Correr las 20 Pruebas E2E de Taller PIMA:
```powershell
npm run test:pima
```
*Salida esperada:*
```text
================================================================
🚦 INICIANDO 20 PRUEBAS E2E: PILOTO REAL TALLER PIMA (FASE 2)
================================================================
  ✅ [PASS] #01: GET /webhook handshake con token válido retorna 200 y el challenge de Meta
  ✅ [PASS] #02: GET /webhook handshake con verify_token inválido retorna 403 Forbidden
  ...
  ✅ [PASS] #20: Escalación a Humano (Nivel 3): Pausa el bot y genera paquete estructurado para el dueño
================================================================
🏁 RESULTADO: 20 pruebas exitosas, 0 fallos
================================================================
```

### B. Iniciar el Servidor Webhook de Producción / Desarrollo:
```powershell
npm run start:pima
```
*Inicia el servidor en `http://localhost:3000` escuchando:*
* `GET /health` -> Verificación de salud del microservicio.
* `GET /webhook` -> Handshake de Meta Cloud API.
* `POST /webhook` -> Recepción segura de mensajes con firma HMAC-SHA256.

### C. Escanear Secretos y Credenciales (Regla Inquebrantable):
```powershell
node scripts/check-secrets.js
```
*Salida esperada:* `OK: No se encontraron secretos en el repositorio.`

### D. Iniciar el Demostrador Local Interactivo:
```powershell
npm run start:demo
```
*Abre `http://localhost:3333` en el navegador.*
