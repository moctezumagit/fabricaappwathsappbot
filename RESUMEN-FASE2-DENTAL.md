# 🦷 RESUMEN DE ENTREGA: FASE 2 — PILOTO REAL CLÍNICA DENTAL ANGLO

> **Proyecto:** Fábrica de Agentes ARM para WhatsApp  
> **Cliente / Tenant:** Clínica Dental Anglo (`tenant_dental_anglo`)  
> **Fecha:** 13 de Noviembre de 2026  
> **Entorno:** Node.js (módulos nativos, CommonJS, Node >=18)  
> **Resultado de Pruebas:** 20/20 Pruebas E2E en Verde (`tests/dental-e2e.test.js`) • 20/20 PIMA Intactas (`tests/pima-e2e.test.js`) • 0 Secretos Detectados (`scripts/check-secrets.js`)

---

## 🎯 1. ¿Qué Quedó Hecho? (Los 8 Alcances de Fase 2 Dental)

El piloto real de **Clínica Dental Anglo** ha sido construido modularmente en `source/` reutilizando los patrones y cimientos determinísticos de la Fábrica ARM sin tocar ni degradar `source/demo/` ni los flujos de PIMA:

1. **Webhook de WhatsApp Meta Cloud API (`source/webhook/dental-server.js`):**
   * **Handshake GET (`source/webhook/dental-server.js`):** Valida `hub.mode === 'subscribe'` y `hub.verify_token === process.env.META_VERIFY_TOKEN`, retornando el `hub.challenge` con código HTTP 200. Rechaza tokens no autorizados con 403 Forbidden.
   * **Verificación Criptográfica POST (`source/webhook/verifier.js`):** Valida la firma HMAC-SHA256 de la cabecera `X-Hub-Signature-256` utilizando `crypto.timingSafeEqual` en tiempo constante estricto para mitigar ataques de temporización (timing attacks).
   * **ACK Inmediato y Procesamiento Asíncrono:** Retorna `200 OK` en milisegundos (<3s SLA de Meta) y delega el mensaje al motor determinístico en segundo plano.
   * **Deduplicación Idempotente por WAMID:** Descarta automáticamente mensajes duplicados enviados por reintentos de red de Meta.

2. **Esquema Supabase y Aislamiento RLS (`source/db/schema-dental.sql` y `source/db/db-client.js`):**
   * **DDL PostgreSQL (`source/db/schema-dental.sql`):** Define las tablas `tenants`, `conversations`, `leads`, `appointments` y `messages`.
   * **Row Level Security (RLS):** Habilitado en todas las tablas del dominio. Las políticas fuerzan `tenant_id = current_setting('app.current_tenant_id', true)`, impidiendo filtraciones de datos entre la clínica dental y el taller mecánico o futuros inquilinos.
   * **Campos Clínicos Especializados:** Ficha de lead adaptada a odontología con detección de síntoma, dolor (`pain_level`) e indicador de urgencia (`is_urgency`).
   * **Aislamiento Multi-Tenant:** `DatabaseClient` soporta contextualmente sesiones con `tenantId: 'tenant_dental_anglo'` garantizando completa separación de datos.

3. **Integración con Google Calendar (`source/calendar/calendar-service.js`):**
   * **Bloques Determinísticos de 45 Minutos:** Cada consulta dental, profilaxis o triaje en sillón dental se reserva en ventanas exactas de 45 min, resolviendo el cuello de botella del sillón reportado en el dossier.
   * **Asignación de Recursos:** Gestión directa sobre `Sillón #1 - Dental Anglo`.
   * **Idempotencia de Citas:** Clave compuesta `${tenant_id}_${lead_id}_${starts_at}` que previene doble reserva o empalmes en el mismo sillón odontológico.
   * **Reagendamiento Contextual:** Actualiza dinámicamente el horario en Google Calendar y Supabase ante peticiones de cambio del paciente.

4. **Base de Conocimiento RAG y Catálogo Real (`source/rag/dental-knowledge.js`):**
   * **Servicios Reales Extraídos Estrictamente del Dossier:**
     1. Consulta de Urgencia Dental y Triaje de Dolor.
     2. Limpieza Dental con Ultrasonido y Profilaxis.
     3. Ortodoncia y Brackets (Alineación Dental).
     4. Endodoncia y Tratamiento de Conductos.
     5. Estética Dental y Blanqueamiento.
     6. Extracciones Dentales y Cirugía de Muelas del Juicio.
     7. Consulta Dental y Valoración General.
   * **REGLA DE ORO DE PRECIOS:** **Cero precios inventados.** Todo tratamiento o costo no suministrado formalmente por el doctor está tipificado como `PENDIENTE_DATO_DUEÑO`. El bot aclara al paciente que el presupuesto definitivo se emite por escrito tras la valoración en el sillón dental.
   * **Ubicación Real:** Calle Emiliano Zapata No. 2 / Carretera Internacional a Oaxaca, Izúcar de Matamoros, Puebla, con enlace oficial a su ficha en Google Maps.

5. **Motor Regla 10/90 con Triaje de Urgencia (`source/orchestrator/dental-orchestrator.js`):**
   * **Triaje de Urgencia Odontológica (Dolor / Inflamación = Urgencia):** Detecta dolor agudo, dolor de muela, flemón, absceso, inflamación, sangrado o traumatismo.
   * **Prioridad Clínica y Advertencia Médica Obligatoria:** Asigna espacio de urgencia prioritario e inyecta la advertencia preventiva indispensable: *"Por favor no te automediques ni ingieras medicamentos no recetados; acude a valoración clínica"*.
   * **90% Determinismo:** Máquina de estados finita (`INIT`, `AWAITING_NAME`, `BOOKED`, `ESCALATED`, `ARCO_OPT_OUT`), validaciones regex y normalización fonética/ortográfica.
   * **10% Redacción Natural:** Trato empático, humano y profesional adaptado a la salud bucal.

6. **Protocolo de Escalación a Humano (Handoff Nivel 3 y Nivel 4):**
   * Detecta solicitudes explícitas de operador o doctor ("hablar con una persona", "doctor", "recepción", "asistente").
   * Pausa de inmediato la conversación (`PAUSED_BY_HUMAN`) para evitar interferencia del bot.
   * Genera un **paquete estructurado de handoff** para el odontólogo/recepción con: teléfono del paciente, nombre, síntoma, flag de urgencia y acción requerida.

7. **Cumplimiento LFPDPPP y Derechos ARCO (Datos Sensibles de Salud):**
   * **Aviso Simplificado en Primer Contacto:** Informa sobre la protección de datos personales y sensibles de salud conforme a la legislación mexicana.
   * **No Repetición:** El segundo mensaje dentro de la misma conversación no satura al usuario con el aviso.
   * **Derecho de Supresión (ARCO):** Detección de "eliminar mis datos", anonimización del expediente, cancelación de citas y emisión de comprobante de baja.

8. **20 Pruebas E2E Automatizadas para Dental (`tests/dental-e2e.test.js`):**
   * 100% de la suite en verde (20/20) cubriendo Webhook, HMAC, WAMID, RAG, Calendar, Triaje de Urgencia, 10/90, Handoff y LFPDPPP.
   * Verificación conjunta: PIMA (20/20) + Dental (20/20) = 40/40 pruebas en verde sin regresiones ni mezcla de inquilinos.
   * Escaneo estático `scripts/check-secrets.js` ejecutado con éxito: 0 secretos en el repositorio.

---

## 🛑 2. ¿Qué Falta? (Datos y Credenciales que debe entregar el Dueño)

Para pasar del entorno de pruebas al **Go-Live en Producción**, el titular de Clínica Dental Anglo debe suministrar los siguientes datos reales:

| Dato Requerido | Variable / Destino | Descripción e Impacto |
| :--- | :--- | :--- |
| **Tabulador de Precios Oficial** | `source/rag/dental-knowledge.js` | Costo oficial de la consulta de valoración, limpieza, resinas, extracciones y brackets para reemplazar `PENDIENTE_DATO_DUEÑO`. |
| **Horarios Oficiales de la Clínica** | `DENTAL_PROFILE.operating_hours` | Horario de atención entre semana, sábados y disponibilidad de guardias dominicales de urgencia. |
| **WhatsApp Business Number ID** | `META_PHONE_NUMBER_ID` | Identificador del número de teléfono oficial verificado en Meta Cloud API para la clínica. |
| **WhatsApp App Secret** | `META_APP_SECRET` | Secreto de la aplicación en Meta for Developers para validar la firma HMAC en producción. |
| **WhatsApp System User Token** | `META_ACCESS_TOKEN` | Token permanente de usuario del sistema para envío de mensajes y plantillas. |
| **Meta Verify Token** | `META_VERIFY_TOKEN` | Cadena secreta acordada para el handshake inicial del webhook con Meta. |
| **Google Calendar ID / Service Account** | `GOOGLE_SERVICE_ACCOUNT_JSON` | Cuenta de Google Calendar del consultorio (`c_dental_anglo@group.calendar.google.com`) para sincronización del sillón dental. |
| **URL del Aviso de Privacidad Integral** | `DENTAL_PROFILE.privacy_policy_url` | Enlace formal al aviso de privacidad integral de la clínica dental. |

---

## 💻 3. Comandos Exactos para Correrlo y Probarlo

### A. Correr las 20 Pruebas E2E de Clínica Dental Anglo:
```powershell
npm run test:dental
```
*Salida esperada:*
```text
================================================================
🚦 INICIANDO 20 PRUEBAS E2E: PILOTO REAL CLÍNICA DENTAL ANGLO (FASE 2)
================================================================
  ✅ [PASS] #01: GET /webhook handshake con token válido retorna 200 y el challenge de Meta
  ...
  ✅ [PASS] #20: Reagendamiento Contextual & Escalación a Humano (Nivel 3/4): Actualiza horario y genera expediente estructurado para el odontólogo
================================================================
🏁 RESULTADO: 20 pruebas exitosas, 0 fallos
================================================================
```

### B. Correr las 20 Pruebas E2E de Taller PIMA (Verificación de Regresión):
```powershell
npm run test:pima
```
*Salida esperada:* `20 pruebas exitosas, 0 fallos`

### C. Iniciar el Servidor Webhook de Clínica Dental Anglo:
```powershell
npm run start:dental
```
*Inicia el microservicio en `http://localhost:3001` escuchando:*
* `GET /health` -> Verificación de salud del microservicio.
* `GET /webhook` -> Handshake de Meta Cloud API.
* `POST /webhook` -> Recepción segura de mensajes con verificación criptográfica HMAC-SHA256.

### D. Escaneo de Secretos Pre-Commit:
```powershell
node scripts/check-secrets.js
```
*Salida esperada:* `OK: No se encontraron secretos en el repositorio.`
