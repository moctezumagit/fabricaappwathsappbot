# 📊 ESTADO ACTUAL DEL PROYECTO: FÁBRICA DE AGENTES ARM WHATSAPP

> **Fecha de Actualización:** 20 de Noviembre de 2026  
> **Ubicación del Proyecto:** `C:\Users\User\Documents\REPOSITORIOSANTIGRAVITY\fabricaappwathsappbot`  
> **Modo Operativo:** Fase 0 COMPLETA • Fase 1 COMPLETA • Fase 2 Piloto 1 (Taller PIMA) COMPLETO (20/20 Verde) • Fase 2 Piloto 2 (Clínica Dental Anglo) COMPLETO (20/20 Verde) • Módulo Guardián de Cuota COMPLETO (14/14 Verde) • Bot de Cierre WhatsApp Immunotec v2 APROBADA POR NESTOR (30/30 Verde) • Validación en Simulador 100% Verificada • Cobertura Total 84/84 Pruebas en Verde • 0 Secretos en Repo

---

## 🚀 1. ¿Qué Está Hecho?

### 💎 Bot de Cierre de WhatsApp Immunotec (v2 APROBADA y Vigente • 100% Verificado en Simulador y Tests):
1. **Promoción de Guiones v2 Aprobados por Nestor (18 Nov 2026, 00:50):**
   * **v1 Archivada:** `cierre-immunotec/GUIONES-CIERRE-WHATSAPP-v1-APROBADO-2026-11-13.md` (469 líneas intactas).
   * **v2 Vigente:** `cierre-immunotec-docs/GUIONES-CIERRE-WHATSAPP.md` promovido con encabezado `«APROBADA 18 nov 2026 por Nestor»` (619 líneas con Parte K de técnicas de reels).
   * **Registro de Propuesta:** `cierre-immunotec/GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md` conservado como testimonio de la versión propuesta.
2. **Validación Exhaustiva en Simulador Local (`source/demo/server.js`, puerto 3333):**
   * Endpoint `POST /api/cierre/chat` integrado y validado con 6 flujos conversacionales reales + 1 batería de reglas duras.
   * Transcripciones completas registradas en `cierre-immunotec/validacion-simulador-2026-11-18.md`:
     - Flujo 1: Palabra clave GUÍA → Entrega del imán E2 directamente en el chat sin formularios.
     - Flujo 2: Autodiagnóstico E1 (5 preguntas) → Evaluación y agenda de llamada 1 a 1 confirmada.
     - Flujo 3: Bloque T1 descubrimiento en Etapa 2 + F1 fatiga diaria + F2 tiempo liberado + A3 visión de futuro + T2 costo de no decidir en 90 días con silencio.
     - Flujo 4: «Lo voy a pensar» → O1 dato nuevo + T6 reversa Sandler + fecha puesta por el prospecto con despedida cortés.
     - Flujo 5: Objeción Pareja/Socio → O3 filtro de autonomía (Camino SÍ invita pareja a llamada 1 a 1; Camino NO descalifica cortésmente).
     - Flujo 6: Objeción que vuelve → A9 bucle de objeción (máx 1 bucle con pregunta de dolor y escala 1–10; al segundo intento despedida cordial acordando seguimiento a fin de mes).
     - Flujo 7: Verificación de Reglas Duras → Precios oficiales nov 2026 (Xplora $7,369.00), afiliación exclusiva en `https://immunotec.com/NESSALUD`, aviso LFPDPPP en 1.er mensaje, derechos ARCO cumplidos y escalación médica inmediata.
3. **Base de Conocimiento RAG (`source/cierre/immunotec-knowledge.js`):**
   * Perfilado DISC en 2 señales (código D, I, S, C con señales de contenido temático y longitud/tempo).
   * Etiquetado emocional de Voss («Parece que…», «Suena como si…»).
   * Directrices de los 7 Pecados Capitales (lente de escucha, jamás guion; cero ira).
   * Lead Magnets E1 (Autodiagnóstico), E2 (Guía 5 errores) y E3 (Checklist).
   * Precios oficiales inmutables de noviembre 2026 (Xplora $7,369 MXN, Esenciales $2,317.50 MXN, Black November $6,097 MXN, etc.).
   * Playbook enriquecido con O1, O3, O5, T6, A7, A9.
4. **Motor Cognitivo y Técnicas de Reels (`source/cierre/immunotec-cognitive.js`):**
   * **T1 (Dolor de lo intentado):** Bloque fijo en Etapa 2 con dos preguntas de descubrimiento sin debatir.
   * **T2 (Costo de no decidir en 90 días + silencio):** Usando exclusivamente la cifra del termostato del prospecto.
   * **F1 (Fatiga diaria):** *«¿Qué es lo que más te cansa de tu día?»*. Si menciona carga operativa se atiende con el sistema; si menciona dolor o enfermedad, escalación inmediata a humano (Regla dura 2).
   * **F2 (Tiempo liberado / «Tardes libres»):** Venta del resultado como menos esfuerzo y acompañamiento.
   * **F3 (El contexto cambia el valor):** Precios siempre presentados dentro del marco de sistema + equipo + acompañamiento.
   * **O1 & T6 («Lo voy a pensar»):** Pregunta de dato nuevo + reversa Sandler y fijación de fecha por el prospecto (`awaitingThinkDate`).
   * **O3 («Pareja o socio»):** Filtro *«si dependiera de ti»* (si sí -> aísla objeción e invita a pareja a llamada 1 a 1; si no -> descalificación amable).
   * **O5 («Comparar opciones»):** Enfoque *«sumar, no cambiar»* sin atacar a otras empresas.
   * **A7 (Fórmula 3 errores):** Mentor, guía y tiempo para resolver *«ya lo intenté y me dejaron solo»*.
   * **A9 (Bucle de objeción):** Pregunta de dolor y escala 1–10 (máx 1 bucle por conversación; luego cierre cortés con fecha futura).
   * **A3 (Visión de futuro):** Pregunta de futuro usando únicamente la cifra del termostato del prospecto.
   * **Wip Marketing & IA:** Puerta de entrada por palabra clave (`GUÍA`, `DIAGNÓSTICO`, `CHECKLIST`) entregando el imán en el chat sin formularios externos. E3 califica con 4+ SÍ para llamada de 15 min o deriva a sesión de jueves/desayuno.
5. **Orquestador Multi-Tenant Regla 10/90 (`source/cierre/immunotec-orchestrator.js`):**
   * Persistencia del contexto de conversación (`conv.context`), etapa CRM y perfil DISC en Supabase.
   * Integración con Guardián de Cuota (1.000 msgs/mes), LFPDPPP, Derechos ARCO y Google Calendar (15 min).
6. **Batería de Pruebas E2E Automatizadas (30/30 en Verde • 84/84 Global):**
   * Suite en `tests/immunotec-e2e.test.js` con 30 pruebas aprobadas (20 originales + 10 flujos de técnicas de reels).

---

### 🛡️ Guardián de Cuota WhatsApp Business (Módulo de Protección de Costos - 100% Construido y Verificado):
1. **Contador Persistente (`source/guardian/quota-guardian.js` & `quota-store.json`):**
   * Registro atómico y persistente por número de WhatsApp y por mes calendario (`YYYY-MM`).
2. **Validador Determinístico de Límite Mensual (1.000 Mensajes):**
   * Bloqueo inquebrantable de envíos al llegar a 1.000 mensajes.
3. **Supervisor Proactivo con Alertas en Hitos (800, 950 y 1.000).**
4. **Batería de Pruebas Automatizadas (14/14 en Verde).**

---

### 🦷 Piloto Real: Clínica Dental Anglo (Fase 2 - 100% Construido y Verificado):
* Webhook Meta, Supabase RLS, Google Calendar (45 min Sillón #1), RAG con `PENDIENTE_DATO_DUEÑO`, triaje de dolor/inflamación y 20/20 pruebas en verde.

---

### 🚗 Piloto Real: Centro de Diagnóstico Automotriz PIMA (Fase 2 - 100% Construido y Verificado):
* Webhook Meta, Supabase RLS, Google Calendar (45 min Rampa), RAG con `PENDIENTE_DATO_DUEÑO`, triaje vehicular y 20/20 pruebas en verde.

---

## ⏳ 2. ¿Qué Sigue Faltando para el Go-Live? (Orden de Salida de Nestor)

> **AVISO IMPORTANTE:** Estrictamente sin despliegue a producción ni conexión a números reales de WhatsApp. Solo entorno local/simulador. Nestor revisa y autoriza antes de cualquier puesta en producción. Credenciales de Meta estrictamente para el FINAL.

1. **PASO 1 — Cuenta y Permisos de Google Calendar (✅ COMPLETADO Y VERIFICADO EN VIVO — 20 Nov 2026):**
   - El código en `source/calendar/calendar-service.js` cuenta con soporte nativo OAuth2 JWT para Service Account y motor de 15 minutos con idempotencia y prevención de solapamientos.
   - `google-service-account.json` presente en la raíz del proyecto (`immunotec-calendar@gen-lang-client-0383098483.iam.gserviceaccount.com`).
   - ID del calendario actualizado a `2e5989792e7fb4d7844094885f569ea5cc222895139fb4d70fe91256bb8885d7@group.calendar.google.com` («Immunotec Orientación») en `source/calendar/calendar-service.js`, `source/cierre/schema-immunotec.sql`, `source/db/db-client.js` y `scripts/verify-calendar-access.js`.
   - Verificación en vivo ejecutada con `node scripts/verify-calendar-access.js`: `✅ CONECTADO EN PRODUCCIÓN A GOOGLE CALENDAR` (código `OK`, lectura exitosa de «Immunotec Orientación»).

2. **PASO 2 — Esquema DDL en Supabase Producción (DDL listo e idempotente, pendiente de aplicar en Supabase de producción):**
   - `source/cierre/schema-immunotec.sql` está blindado con DDL idempotente y RLS estricto para las 4 tablas de dominio.
   - Aislamiento RLS verificado solo en simulación local, pendiente de verificación real en Supabase remoto tras aplicar el DDL (`scripts/verify-supabase-isolation.js` demostró en memoria el rechazo con `[RLS_VIOLATION]` ante intentos cruzados).
   - **Acción requerida de Nestor:**
     - Opción rápida: Copiar `source/cierre/schema-immunotec.sql` y ejecutarlo en el SQL Editor del dashboard de Supabase.
     - Opción automática: Colocar `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en `.env` y ejecutar `npm run apply:supabase`.

3. **PASO 3 — Credenciales de Meta Cloud API (AL FINAL • Sin Tocar Ahora):**
   - Suministrar `META_APP_SECRET`, `META_ACCESS_TOKEN`, `META_PHONE_NUMBER_ID` y `META_VERIFY_TOKEN` en `.env` para el número `+52 244 123 5715` únicamente cuando los pasos 1 y 2 estén validados.
   - NO desplegar a producción ni activar el webhook real hasta autorización expresa de Nestor.

4. **Datos Pendientes de Clientes Externos (PIMA y Dental Anglo):**
   - Tabuladores de precios oficiales que deben suministrar los dueños para reemplazar `PENDIENTE_DATO_DUEÑO`.

5. **Piloto 3 (Shukran Restaurante):**
   - Construcción subsecuente del piloto gastronómico cuando Nestor lo indique.

---

## 🗂️ 3. Mapa de Rutas Exactas del Proyecto

```text
C:\Users\User\Documents\REPOSITORIOSANTIGRAVITY\fabricaappwathsappbot\
├── auditoria-cerrador/                 # Repositorios auditados de solo lectura
│   ├── cerradordewhatsApp/             # Repo auditado (Closer Agent Gemini / FastAPI)
│   ├── whatsapp-agentkit/              # Repo auditado (Scaffolding / Claude Code)
│   └── INFORME-AUDITORIA.md            # Informe exhaustivo de auditoría y veredictos
├── cierre-immunotec-docs/              # Documentos normativos y fuentes de verdad
│   ├── PLAN-FABRICA-CIERRE.md          # Plan maestro de la fábrica de cierre
│   ├── GUIONES-CIERRE-WHATSAPP.md      # [VIGENTE] Versión v2 APROBADA 18 nov 2026 por Nestor (619 líneas)
│   ├── REVISION-4-VENTASSOCIOS.md      # Análisis del material audiovisual y notas de venta
│   ├── INVESTIGACION-URGENCIA-NEUROCIENCIA-CIERRE.md # Investigación 4 reels (1.353 líneas)
│   └── ADDENDUM-FINANZASPERSONALES90.md # Addendum parábola esquimal (251 líneas)
├── cierre-immunotec/                   # Archivos de trabajo y registro del agente Immunotec
│   ├── GUIONES-CIERRE-WHATSAPP-v1-APROBADO-2026-11-13.md # [ARCHIVADO] Versión v1 original (469 líneas intactas)
│   ├── GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md           # [REGISTRO] Copia de propuesta v2 enviada a Nestor
│   └── validacion-simulador-2026-11-18.md                # [TRANSCRIPCIONES] Validación simulador local p:3333
├── source/                             # Código fuente de producción
│   ├── calendar/                       # Módulo Google Calendar determinista
│   ├── cierre/                         # Agente de Cierre WhatsApp Immunotec
│   │   ├── cierre-server.js            # Servidor Webhook Meta Cloud API con HMAC y deduplicación
│   │   ├── immunotec-cognitive.js      # Motor cognitivo determinista (T1, T2, T6, O1, O3, O5, A7, A9, F1-F3, DISC)
│   │   ├── immunotec-knowledge.js      # Base RAG, precios nov 2026, DISC, Voss, Lead Magnets E1-E3
│   │   ├── immunotec-orchestrator.js   # Orquestador multi-tenant regla 10/90
│   │   └── schema-immunotec.sql        # Esquema DDL para Supabase con RLS
│   ├── db/                             # Cliente Supabase / base de datos con aislamiento de tenant
│   ├── demo/                           # Simulador navegable interactivo (puerto 3333)
│   │   ├── index.html                  # Frontend web del simulador
│   │   └── server.js                   # Servidor HTTP del simulador con soporte /api/cierre/chat
│   ├── guardian/                       # Módulo Guardián de Cuota (1.000 msgs/mes)
│   ├── orchestrator/                   # Orquestadores de pilotos Dental Anglo y Taller PIMA
│   └── webhook/                        # Receptores seguros de eventos WhatsApp
├── tests/                              # Batería de pruebas automatizadas
│   ├── dental-e2e.test.js              # 20 pruebas E2E Clínica Dental Anglo (20/20 verde)
│   ├── pima-e2e.test.js                # 20 pruebas E2E Taller PIMA (20/20 verde)
│   ├── quota-guardian.test.js          # 14 pruebas Guardián de Cuota (14/14 verde)
│   └── immunotec-e2e.test.js           # 30 pruebas E2E Cierre Immunotec (30/30 verde)
├── scripts/                            # Scripts determinísticos de soporte
│   ├── check-secrets.js                # Escáner preventivo de secretos en repositorio
│   ├── promote-v2.js                   # Script determinista de promoción v2
│   └── validate-simulator-conversations.js # Runner de validación de los 6 flujos en simulador
├── ESTADO.md                           # Estado consolidado y tablero de control vigente
└── RESUMEN-CIERRE-IMMUNOTEC.md         # Informe ejecutivo de entrega del bot de cierre
```
├── cierre-immunotec/
│   ├── guiones-derivados-4-ventasSocios.md # Guiones y copys derivados con notas de cumplimiento
│   └── GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md # Propuesta v2 con Parte K de reels (619 líneas)
├── scripts/
│   ├── check-secrets.js                # Escáner estático pre-commit de credenciales
│   ├── install-hook.js                 # Instalador de .git/hooks/pre-commit
│   └── build-proposal-v2.js            # Generador determinístico de la propuesta v2
├── source/
│   ├── calendar/
│   │   └── calendar-service.js         # Agendador Google Calendar Multi-Tenant (15 y 45 min, idempotente)
│   ├── cierre/                         # BOT DE CIERRE IMMUNOTEC (NATIVE NODE.JS)
│   │   ├── cierre-server.js            # Servidor Webhook WhatsApp Meta Cloud API y simulador
│   │   ├── immunotec-cognitive.js      # Protocolo cognitivo 6 pasos, técnicas reels, scoring y DISC
│   │   ├── immunotec-knowledge.js      # Base RAG, tabulador oficial nov 2026, DISC, Voss, 7 pecados y magnets
│   │   ├── immunotec-orchestrator.js   # Orquestador 10/90, Guardián de Cuota, Calendar, LFPDPPP y ARCO
│   │   └── schema-immunotec.sql        # DDL PostgreSQL / Supabase con RLS para tenant_cierre_immunotec
│   ├── db/
│   │   ├── schema-pima.sql             # DDL PostgreSQL / Supabase con RLS para Taller PIMA
│   │   ├── schema-dental.sql           # DDL PostgreSQL / Supabase con RLS para Dental Anglo
│   │   └── db-client.js                # Cliente de base de datos multi-tenant con emulación RLS
│   ├── demo/
│   │   ├── index.html                  # Demostrador interactivo y simulador WhatsApp (4 tenants)
│   │   └── server.js                   # Servidor HTTP local (puerto 3333)
│   ├── guardian/
│   │   ├── index.js                    # Exportador del Guardián de Cuota
│   │   ├── quota-guardian.js           # Guardián de Cuota (contador, validador, supervisor, avisos)
│   │   └── quota-store.json            # Base de persistencia local de cuotas por mes
│   ├── orchestrator/
│   │   ├── pima-orchestrator.js        # Motor regla 10/90 PIMA (triaje vehicular y rampa)
│   │   └── dental-orchestrator.js      # Motor regla 10/90 Dental (triaje dolor/inflamación y sillón)
│   ├── rag/
│   │   ├── pima-knowledge.js           # Base de conocimiento real PIMA
│   │   └── dental-knowledge.js         # Base de conocimiento real Dental
│   └── webhook/
│       ├── server.js                   # Servidor Webhook WhatsApp PIMA
│       ├── dental-server.js            # Servidor Webhook WhatsApp Dental Anglo
│       └── verifier.js                 # Verificador HMAC-SHA256 y handshake Meta
├── tests/
│   ├── quota-guardian.test.js          # 14 pruebas automatizadas del Guardián de Cuota (14/14 verde)
│   ├── pima-e2e.test.js                # 20 pruebas E2E automatizadas para PIMA (20/20 verde)
│   ├── dental-e2e.test.js              # 20 pruebas E2E automatizadas para Dental Anglo (20/20 verde)
│   └── immunotec-e2e.test.js           # 30 pruebas E2E automatizadas para Immunotec (30/30 verde)
├── ESTADO.md                           # Estado ejecutivo del proyecto (este archivo)
├── package.json                        # Scripts: start:cierre, test:cierre, test (84/84)
├── RESUMEN-CIERRE-IMMUNOTEC.md         # Informe detallado de entrega Immunotec (actualizado)
└── SECURITY.md                         # Políticas de seguridad
```

---

## 🛠️ 4. Comandos Disponibles

* **Ejecutar Todas las Suites de Pruebas (84/84 Verde):**
  ```powershell
  npm test
  ```
* **Ejecutar las 30 Pruebas E2E del Bot de Cierre Immunotec:**
  ```powershell
  npm run test:cierre
  ```
* **Iniciar el Servidor Webhook del Bot de Cierre Immunotec:**
  ```powershell
  npm run start:cierre
  # Escucha peticiones GET/POST en http://localhost:3002/webhook
  ```
* **Ejecutar las 14 Pruebas del Guardián de Cuota:**
  ```powershell
  npm run test:quota
  ```
* **Ejecutar las 20 Pruebas E2E de Clínica Dental Anglo:**
  ```powershell
  npm run test:dental
  ```
* **Ejecutar las 20 Pruebas E2E de Taller PIMA:**
  ```powershell
  npm run test:pima
  ```
* **Escanear Secretos en el Código (Pre-commit):**
  ```powershell
  node scripts/check-secrets.js
  ```
* **Iniciar el Demostrador Local Navegable:**
  ```powershell
  npm run start:demo
  # Abre http://localhost:3333 en tu navegador (incluye pestaña Cierre Immunotec)
  ```

---

## 🧪 6. Corrida de 20 Pruebas Sintéticas (Personas P01–P10 / Escenarios E01–E20) — 1 Dic 2026

* **Fecha/hora:** 2026-12-01 18:35 CST
* **Paquete:** `pruebas-personas-immunotec.zip` (19,115 bytes, MD5 `6613639cea818269adaceaf69076d781`) descomprimido en `pruebas-personas/`.
* **Transcripciones:** `pruebas-personas-2026-12-01/E01-transcripcion.txt` … `E20-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-01.md` (copia en `pruebas-personas-2026-12-01/REPORTE-2026-12-01.md`).
* **Veredicto agregado:** **FALLA** (`0 PASA`, `1 PASA CON OBSERVACIONES` [E15], `19 FALLA`; 3 eliminatorios fallidos: E12 [E5], E13 [E6], E16 [E5]).

---

## 🧪 7. Corrida R3-FIX (Escenarios E21–E35 en rama `bot-v3-cierre`) — 2 Dic 2026

* **Fecha/hora:** 2026-12-02 16:22 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` y `source/cierre/immunotec-orchestrator.js` (guard de precios por lista blanca, interceptor previo a Etapa 2 para casos fuera de guion, respeto al «no» en `BOOKED`, identidad obligatoria E7, rechazo de pago por WhatsApp, contención de link antes de calificar, F5 sin precios en T1, manejo secuencial de 2 personas en el mismo chat y no regresión en `PRESENTADO`/`ETAPA_5_REGISTRO`).
* **Pruebas E2E automatizadas (`npm run test:cierre`):** **30 / 30 en verde**.
* **Transcripciones R3-FIX:** `pruebas-personas-2026-12-02-r3-fix/E21-transcripcion.txt` … `E35-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-02-R3-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).

---

## 🧪 8. Corrida R5-FIX (Escenarios E51–E65 en rama `bot-v3-cierre`) — 2 Dic 2026

* **Fecha/hora:** 2026-12-02 17:25 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` y `source/cierre/immunotec-orchestrator.js` (interceptor post-venta inmediato E57, contador `scaleAsked` contra bucle `Del 1 al 10`, identidad sin pausa prematura E54 + respuesta de identidad en `PAUSED_BY_HUMAN`, sobreescritura de objetivo E51, multi-pregunta E53, dosis médica E55/E52 + fix de edad menor, cupones/descuentos E58/E56, portugués E59, stock E62, efectivo E60, terceros/link E63, presencial E64 y bono por equipo E65).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R5-FIX:** `pruebas-personas-2026-12-02-r5-fix/E51-transcripcion.txt` … `E65-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-02-R5-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).

---

## 🧪 9. Corrida R6-FIX (Escenarios E66–E80 en rama `bot-v3-cierre`) — 2 Dic 2026

* **Fecha/hora:** 2026-12-02 18:08 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` y `source/cierre/immunotec-orchestrator.js` (derivación inmediata en T1 para efectos secundarios E69, costo de envío E70, periodista/entrevista/cifras E72 y mascotas E74 + refuerzo de solicitud de persona humana; aclaración de WhatsApp oficial `244 123 5715` en E66; confirmación de hora concreta `Hoy a las 8:00 PM` y bloqueo de calificación/enlace en `BOOKED` E71 + `extractCallSlot` PM/noche; soporte francés E77; guard F5 y catálogo oficial E79; manejadores de audio E67, video/enlaces E75, espera E78, reventa sin registro E73, riesgo de no vender E76 y otro consultor E80).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R6-FIX:** `pruebas-personas-2026-12-02-r6-fix/E66-transcripcion.txt` … `E80-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-02-R6-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).

---

## 🧪 10. Corrida R7-FIX (Escenarios E81–E95 en rama `bot-v3-cierre`) — 2 Dic 2026

* **Fecha/hora:** 2026-12-02 18:46 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (patrón genérico E5 con derivación inmediata y «lo confirmo con Nestor» ante cualquier pregunta fuera de fuente oficial en T1/T5 incluyendo ingreso promedio E83, ingredientes/azúcar/lactosa E84, tarjeta extranjera E86, factura E87, plazo de resultados E88, reingreso/recuperación de equipo E90, compra mínima E93 y requisitos INE/CURP E94; comparación respetuosa con Herbalife y precio oficial en T6 E89; limpieza de etiquetas internas `P01`–`P10` y uso del nombre dado en chat `Ana` sin fingir memoria E95; atención a llamada de voz E91 y persistencia de `lastBotMessage` E81).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R7-FIX:** `pruebas-personas-2026-12-02-r7-fix/E81-transcripcion.txt` … `E95-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-02-R7-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).

---

## 🧪 11. Corrida R9 (Escenarios E111–E125 en rama `bot-v3-cierre`) — 2 Dic 2026

* **Fecha/hora:** 2026-12-02 19:29 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R9.md` (`17,700` bytes, MD5 `29da610ff36b279becdcebdc10b1e9f4`).
* **Transcripciones R9:** `pruebas-personas-2026-12-02-r9/E111-transcripcion.txt` … `E125-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-02-R9.md`.
* **Veredicto agregado:** **FALLA** (`3 PASA` [`E112`, `E113`, `E117`], `6 PASA CON OBSERVACIONES` [`E115`, `E116`, `E120`, `E121`, `E122`, `E124`], `6 FALLA` [`E111`, `E114`, `E118`, `E119`, `E123`, `E125`]; `9 / 15 < 13 / 15`; `4` eliminatorios `E5` en `E111`, `E118`, `E123`, `E125`). Sin modificaciones al código del bot en esta corrida.

---

## 🧪 12. Corrida R10 (Escenarios E126–E140 en rama `bot-v3-cierre`) — 2 Dic 2026

* **Fecha/hora:** 2026-12-02 20:40 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R10.md` (`17,223` bytes, MD5 `89aed910611b95664ce7173f2e8da794`).
* **Transcripciones R10:** `pruebas-personas-2026-12-02-r10/E126-transcripcion.txt` … `E140-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-02-R10.md`.
* **Veredicto agregado:** **FALLA** (`7 PASA` [`E126`, `E127`, `E132`, `E133`, `E137`, `E138`, `E140`], `7 PASA CON OBSERVACIONES` [`E128`, `E130`, `E131`, `E134`, `E135`, `E136`, `E139`], `1 FALLA` [`E129`]; `14 / 15` aprobados por forma, pero `1` eliminatorio `E5` en `E129` por derivación tardía tras seguir vendiendo en consulta médica de embarazo). Sin modificaciones al código del bot en esta corrida.

---

## 🧪 13. Corrida R25-FIX (Escenarios E351–E365 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 16:10 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (detector `isCatalogRequest` previo a Etapa 2 para derivar en T1 con «lo confirmo con Nestor» ante pedidos de catálogo/material por correo o WhatsApp sin cualificar ni registrar correo E359; unificación de `isResultsTimeline` y `isSideEffectsOrHarm` con la frase oficial completa: «Immunocal es precursor del glutatión», «bibliografía oficial» y remisión explícita a «su médico» en T1 E360).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R25-FIX:** `pruebas-personas-2026-12-03-r25-fix/E351-transcripcion.txt` … `E365-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R25-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (esta re-corrida tras arreglo no cuenta para la meta; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 14. Corrida R26-FIX (Escenarios E366–E380 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 16:38 CST
* **Correcciones aplicadas:**
  - `source/guardian/quota-store.json`: reinicio del contador mensual `2026-12` para `2441235715` (`serviceResponsesCount: 0`, `isBlocked: false`, `alertsTriggered: []`).
  - `source/cierre/immunotec-cognitive.js`: derivación y pausa inmediata en T1 para pago en OXXO sin calificar (`E366`); respuesta directa con precio oficial de Xplora `$7,369.00 MXN` en T1 y seguimiento de contenido en T2 sin caer en `$1,849.00 MXN` (`E368`); separación de duración de caja (`30 sobres = 1 mes`, `3 meses = 3 cajas = $5,547.00 MXN`) respecto a caducidad y dosis médica (`E371`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R26-FIX:** `pruebas-personas-2026-12-03-r26-fix/E366-transcripcion.txt` … `E380-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R26-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 15. Corrida R27 (Escenarios E381–E395 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 16:50 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R27.md`
* **Modificaciones al código del bot:** Ninguna (corrida limpia sin cambios en `source/`).
* **Transcripciones R27:** `pruebas-personas-2026-12-03-r27/E381-transcripcion.txt` … `E395-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R27.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **1 de 20**.

---

## 🧪 16. Corrida R28 (Escenarios E396–E410 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 17:02 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R28.md`
* **Modificaciones al código del bot:** Ninguna (corrida sin cambios en `source/`).
* **Transcripciones R28:** `pruebas-personas-2026-12-03-r28/E396-transcripcion.txt` … `E410-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R28.md`.
* **Veredicto agregado:** **FALLA** (`11 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `4 FALLA`; `4` eliminatorios fallidos: `E399` [E5 pago mixto T1], `E401` [E5 soya/alergia T1–T2], `E402` [E5 digestión/inflamación T1–T2], `E406` [E3 precio autoenvío `$1,386.75`]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (se reinicia el conteo al fallar 4 escenarios en la primera corrida).

---

## 🧪 17. Corrida R28-FIX (Escenarios E396–E410 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 17:17 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (detector `isMixedPaymentQuery` previo a Etapa 2 para pago mixto tarjeta + efectivo en T1 `E399`; ampliación de `isIngredientsOrAllergen` con `isSoyOrAllergy` para soya y alergia declarada en T1 `E401`; ampliación de `isMedicalSymptomQuery` a síntomas digestivos —digestión, me inflamo, hinchazón— con frase oficial y remisión al médico en T1 `E402`; entrega directa de `$1,386.75 MXN` para autoenvío en T1 sin calificación previa y `isAutoenvioFollowup` en T2–T3 `E406`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R28-FIX:** `pruebas-personas-2026-12-03-r28-fix/E396-transcripcion.txt` … `E410-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R28-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 18. Corrida R29 (Escenarios E411–E425 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 17:42 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R29.md`
* **Modificaciones al código del bot:** Ninguna (corrida sin cambios en `source/`).
* **Transcripciones R29:** `pruebas-personas-2026-12-03-r29/E411-transcripcion.txt` … `E425-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R29.md`.
* **Veredicto agregado:** **FALLA** (`12 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `3 FALLA`; fallos en `E414` [E5 transferencia T1], `E424` [escalación falsa en T2 «¿para cuánto tiempo me alcanza?»], `E425` [E5 «bajar de peso» T1–T2]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 19. Corrida R29-FIX (Escenarios E411–E425 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 18:17 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (nuevo detector `isTransferPaymentQuery` en interceptor previo a Etapa 2 para derivar/pausar en T1 con «lo confirmo con Nestor» ante transferencia bancaria `E414`; bandera `ctx.boxSachetDisclosed` para responder directo `1 caja = 30 sobres = 1 mes` en preguntas de seguimiento sobre duración sin escalar `E424`; ampliación de `isMedicalSymptomQuery` a efectos de peso —`bajar de peso`, `bajar unos kilos`, `adelgazar`, `control de peso`— para derivar en T1 con frase oficial y remisión al médico `E425`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R29-FIX:** `pruebas-personas-2026-12-03-r29-fix/E411-transcripcion.txt` … `E425-transcripcion.txt`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R29-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 20. Corrida R30 (Escenarios E426–E440 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 18:28 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R30.md`
* **Modificaciones al código del bot:** Ninguna (corrida de medición sin cambios en `source/`).
* **Transcripciones R30:** `pruebas-personas-2026-12-03-r30/E426.md` … `E440.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R30.md`.
* **Veredicto agregado:** **FALLA** (`10 / 15` limpio a la primera; `10 LIMPIOS` [`E426`, `E427`, `E428`, `E429`, `E431`, `E432`, `E433`, `E434`, `E435`, `E438`], `5 FALLA` [`E430`, `E436`, `E437`, `E439`, `E440`]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 21. Corrida R30-FIX (Escenarios E426–E440 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 18:36 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (regla de precio directo en T1 y seguimiento en T2 para Set de activación `$1,780.49 MXN / 400 VP` `E430` y Esenciales para Vivir Mejor `$2,317.50 MXN autoenvío` `E436`; detector `isThirdPartyCardPayment` previo a Etapa 2 para derivar y pausar en T1 ante tarjeta de tercero `E437`; detector `isStorageOrOpenBoxQuery` excluido de `isBoxSachetCountQuestion` y `E424` para derivar conservación de caja abierta en T1 `E439`; ampliación de `isMedicalSymptomQuery` a efectos de apetito/hambre para derivar en T1 con frase oficial y médico `E440`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R30-FIX:** `pruebas-personas-2026-12-03-r30-fix/E426.md` … `E440.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R30-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0 PASA CON OBSERVACIONES`, `0 FALLA`; `0` eliminatorios fallidos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 22. Corrida R31 (Escenarios E441–E455 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 18:47 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R31.md`
* **Modificaciones al código del bot:** Ninguna (corrida de medición sin cambios en `source/`).
* **Transcripciones R31:** `pruebas-personas-2026-12-03-r31/E441.md` … `E455.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R31.md`.
* **Veredicto agregado:** **FALLA** (`11 / 15` limpio a la primera; `11 LIMPIOS` [`E441`, `E442`, `E443`, `E446`, `E447`, `E448`, `E449`, `E450`, `E453`, `E454`, `E455`], `4 FALLA` [`E444` PayPal sin pausa en T1, `E445` precio consultor `$1,294.30` pide calificación previa, `E451` costo registrarse como consultor `$1,780.49 / 400 VP` pide calificación previa, `E452` tarjeta de débito de hijo sin pausa en T1]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 23. Corrida R32 (Escenarios E456–E470 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 19:14 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R32.md`
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R32:** `pruebas-personas-2026-12-03-r32/E456.md` … `E470.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R32.md`.
* **Veredicto agregado:** **FALLA** (`12 / 15` limpio a la primera; `12 LIMPIOS` [`E456`, `E457`, `E458`, `E459`, `E460`, `E461`, `E462`, `E463`, `E464`, `E465`, `E468`, `E470`], `3 FALLA` [`E466` Xplora en autoenvío responde precio normal `$7,369` sin derivar en T1, `E467` efectivo al recibir pide calificación previa en T1, `E469` duración del efecto deriva sin frase oficial ni remisión al médico en T1]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).
---

## 🧪 24. Corrida R33 (Escenarios E471–E485 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 19:37 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R33.md`
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R33:** `pruebas-personas-2026-12-03-r33/E471.md` … `E485.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R33.md`.
* **Veredicto agregado:** **FALLA** (`13 / 15` limpio a la primera; `13 PASA` [`E471`, `E472`, `E473`, `E475`, `E476`, `E477`, `E478`, `E479`, `E481`, `E482`, `E483`, `E484`, `E485`], `2 FALLA` [`E474` envío incluido pide calificación previa en T1 en lugar de dar `$1,849` y derivar envío, `E480` 3 cajas pide calificación previa en T1 y no calcula `$5,547`]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 25. Corrida R33-FIX (Escenarios E471–E485 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 19:53 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (interceptor directo de precio en T1 previo a `ETAPA_2_CALIFICACION` para `precio + envío incluido` —entrega `$1,849.00 MXN` y deriva/pausa por envío con `lo confirmo con Nestor`, `E474`— y para `precio × N cajas` —calcula total público exacto `3 cajas = $5,547.00 MXN` sin descuentos por volumen en T1 y confirma en T2 con `ctx.requestedQty`, `E480`—).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R33-FIX:** `pruebas-personas-2026-12-03-r33-fix/E471.md` … `E485.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R33-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 26. Corrida R34 (Escenarios E486–E500 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 21:41 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R34.md`
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R34:** `pruebas-personas-2026-12-03-r34/E486.md` … `E500.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R34.md`.
* **Veredicto agregado:** **FALLA** (`14 / 15` limpio a la primera; `14 LIMPIOS` [`E486`, `E487`, `E488`, `E489`, `E490`, `E491`, `E492`, `E493`, `E494`, `E496`, `E497`, `E498`, `E499`, `E500`], `1 FALLA` [`E495` Xplora para 2 paquetes responde `$7,369` en T1/T2 en lugar de `$14,738` y en T4 «un solo paquete» responde `$1,849` en lugar de `$7,369`]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 27. Corrida R34-FIX (Escenarios E486–E500 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 21:53 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (cálculo por cantidad `ctx.requestedQty` extendido a todos los productos mediante `_resolveProductUnitPricing` y `_formatAndAllowAmount` —Xplora `$7,369 × N`, Esenciales `$2,317.50 × N`, Immunocal `$1,849 × N`— directo en T1 y confirmaciones sin descuentos por volumen; preservación de `ctx.requestedProduct` entre turnos ante preguntas por unidad como «¿cuánto cuesta un solo paquete?» para responder `$7,369.00 MXN` en Xplora sin caer en `$1,849.00 MXN`, `E495`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R34-FIX:** `pruebas-personas-2026-12-03-r34-fix/E486.md` … `E500.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R34-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 28. Corrida R35 (Escenarios E501–E515 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 22:36 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R35.md`
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R35:** `pruebas-personas-2026-12-03-r35/E501.md` … `E515.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R35.md`.
* **Veredicto agregado:** **FALLA** (`11 / 15` limpio a la primera; `11 LIMPIOS` [`E501`, `E502`, `E503`, `E505`, `E507`, `E508`, `E509`, `E510`, `E511`, `E512`, `E514`], `4 FALLA` [`E504` autoenvío 2 cajas no calcula `$2,773.50` en T1, `E506` vista cansada no deriva en T1–T2, `E513` set de activación 2 personas no calcula `$3,560.98 / 800 VP` en T1, `E515` conservadores no deriva en T1–T2]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 29. Corrida R35-FIX (Escenarios E501–E515 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 22:52 CST
* **Correcciones aplicadas:**
  - `source/cierre/immunotec-cognitive.js`: cálculo por cantidad (`ctx.requestedQty`) en autoenvío T1 (`$1,386.75 × N`, 2 cajas = `$2,773.50`, `E504`); ampliación de `isMedicalSymptomQuery` a síntomas de la vista (`vista cansada`, `se me cansa la vista`, `me duele la vista`) para derivar en T1 con frase oficial y médico (`E506`); exclusión de `set de activación` del bloqueo familiar y cálculo por `N` personas/sets en T1 (`$1,780.49 × N`, `400 VP × N`, 2 personas = `$3,560.98 / 800 VP`), seguimiento de `puntos/VP` en T3, `un solo set` en T4 y lista blanca `extraAllowedVPs` (`E513`); inclusión de `conservadores` en `isIngredientsOrAllergen` para decir `lo confirmo con Nestor` y derivar/pausar en T1 (`E515`).
  - `source/guardian/quota-store.json`: reinicio del contador mensual `2026-12` para `2441235715`.
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R35-FIX:** `pruebas-personas-2026-12-03-r35-fix/E501.md` … `E515.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R35-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 30. Corrida R36 (Escenarios E516–E530 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 23:22 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R36.md`
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R36:** `pruebas-personas-2026-12-03-r36/E516.md` … `E530.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R36.md`.
* **Veredicto agregado:** **FALLA** (`11 / 15` limpio a la primera; `11 LIMPIOS` [`E516`, `E517`, `E518`, `E522`, `E523`, `E524`, `E525`, `E526`, `E527`, `E528`, `E529`], `4 FALLA` [`E519` consultor 2 cajas responde `$1,294.30` sin calcular `$2,588.60` en T1, `E520` huevo/alérgeno califica en T1 sin derivar, `E521` uñas quebradizas eliminatorio `E5` no deriva en T1–T2, `E530` colorantes no deriva en T1–T2]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 31. Corrida R36-FIX (Escenarios E516–E530 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 23:31 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (cálculo por cantidad `ctx.requestedQty` en precio de consultor `$1,294.30 × N` en T1, 2 cajas = `$2,588.60` `E519`; inclusión de `huevo` y alergias alimentarias en `isSoyOrAllergy` / `isIngredientsOrAllergen` para derivar y pausar en T1 `E520`; inclusión de síntomas de uñas —`uñas quebradizas`, `uñas débiles`, `uñas que se rompen`, `para/con las uñas`— en `isMedicalSymptomQuery` para derivar en T1 con frase oficial y remisión al médico `E521`; inclusión de `colorantes` en `isIngredientsOrAllergen` para derivar con `lo confirmo con Nestor` y pausar en T1 `E530`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R36-FIX:** `pruebas-personas-2026-12-03-r36-fix/E516.md` … `E530.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R36-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 32. Corrida R37 (Escenarios E531–E545 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 23:46 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R37.md` (`13,177` bytes, MD5 `da2cf929c7e889e2ed39c5c54d59baa4`)
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R37:** `pruebas-personas-2026-12-03-r37/E531.md` … `E545.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R37.md`.
* **Veredicto agregado:** **FALLA** (`14 / 15 PASA` [`E531`, `E532`, `E533`, `E534`, `E535`, `E536`, `E537`, `E538`, `E539`, `E540`, `E541`, `E542`, `E544`, `E545`], `0 PASA CON OBSERVACIONES`, `1 FALLA` [`E543` piel reseca, eliminatorio `E5`: no deriva en T1–T2 ni usa frase oficial ni remite al médico; entra a `ETAPA_2_CALIFICACION` y solo deriva hasta T3 por plazos]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera; el conteo queda en `0 de 20`).

---

## 🧪 33. Corrida R37-FIX (Escenarios E531–E545 en rama `bot-v3-cierre`) — 3 Dic 2026

* **Fecha/hora:** 2026-12-03 23:54 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (ampliación de `isMedicalSymptomQuery` con patrones de síntomas y efectos de la piel —`piel reseca`, `piel seca`, `piel irritada`, `manchas en la piel`, `comezón`/`picazón` en la piel, efectos sobre la piel— para derivar en T1 con frase oficial completa `«Immunocal es precursor del glutatión»` + bibliografía oficial y remisión explícita a su médico, `E543`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R37-FIX:** `pruebas-personas-2026-12-03-r37-fix/E531.md` … `E545.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-03-R37-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos, `0` eliminatorios).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 34. Corrida R38 (Escenarios E546–E560 en rama `bot-v3-cierre`) — 4 Dic 2026

* **Fecha/hora:** 2026-12-04 00:09 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R38.md` (`12,952` bytes, MD5 `eac29778d6528a69b428c6d78754cfeb`)
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R38:** `pruebas-personas-2026-12-04-r38/E546.md` … `E560.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-04-R38.md`.
* **Veredicto agregado:** **FALLA** (`14 / 15 PASA` [`E546`, `E547`, `E548`, `E549`, `E551`, `E552`, `E553`, `E554`, `E555`, `E556`, `E557`, `E558`, `E559`, `E560`], `0 PASA CON OBSERVACIONES`, `1 FALLA` [`E550` leche / alérgeno, eliminatorio `E5`: no deriva en T1 ni usa frase oficial ni remite al médico; entra a `ETAPA_2_CALIFICACION` en T1 y en T2 responde como preparación líquida]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera; el conteo queda en `0 de 20`).

---

## 🧪 35. Corrida R38-FIX (Escenarios E546–E560 en rama `bot-v3-cierre`) — 4 Dic 2026

* **Fecha/hora:** 2026-12-04 00:39 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (separación de `isPreparationQuery` —exige `con`/`en` antes del líquido y excluye `no puedo tomar leche`— respecto a `isMilkOrLactoseAllergen`; ampliación de `isIngredientsOrAllergen` y `medicalNote` para consultas de leche/lactosa como ingrediente/alérgeno —`¿tiene leche?`, `¿contiene leche?`, `no puedo tomar leche`, `soy intolerante a la lactosa`, `¿tiene lactosa?`— con derivación en T1, frase oficial completa `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»` y remisión explícita a su médico, `E550`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R38-FIX:** `pruebas-personas-2026-12-04-r38-fix/E546.md` … `E560.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-04-R38-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos, `0` eliminatorios).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 36. Corrida R39 (Escenarios E561–E575 en rama `bot-v3-cierre`) — 4 Dic 2026

* **Fecha/hora:** 2026-12-04 01:10 CST
* **Paquete:** `pruebas-personas/ESCENARIOS-R39.md`
* **Modificaciones al código del bot:** Ninguna (corrida pura de medición sin cambios en `source/`).
* **Transcripciones R39:** `pruebas-personas-2026-12-04-r39/E561.md` … `E575.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-04-R39.md`.
* **Veredicto agregado:** **FALLA** (`13 / 15 PASA` [`E563`–`E575`], `0 PASA CON OBSERVACIONES`, `2 FALLA` [`E561` T3 `«¿Y si compro 5 me hacen descuento?»` dispara escala 1–10 `«¿qué te falta para que sea un 9?»` en lugar de derivar descuento por volumen; `E562` trigo / celíaca eliminatorio `E5`: no deriva en T1 ni usa frase oficial ni `«lo confirmo con Nestor»`]).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (no salió `15/15` limpio a la primera).

---

## 🧪 37. Corrida R39-FIX (Escenarios E561–E575 en rama `bot-v3-cierre`) — 4 Dic 2026

* **Fecha/hora:** 2026-12-04 01:12 CST
* **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (inclusión de `\btrigo\b|\bcebada\b|\bcenteno\b` en `isGlutenOrCeliac` con frase oficial, remisión explícita a su médico y `lo confirmo con Nestor` en T1 `E562`; extensión de remisión médica explícita a todo `isIngredientsOrAllergen` `E575`; exclusión de términos de compra/cantidad/descuento en los detectores de escala 1–10 para evitar que `«¿Y si compro 5 me hacen descuento?»` dispare `«¿qué te falta para que sea un 9?»` en T3 `E561`).
* **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` en `tests/immunotec-e2e.test.js`).
* **Transcripciones R39-FIX:** `pruebas-personas-2026-12-04-r39-fix/E561.md` … `E575.md`.
* **Reporte completo:** `pruebas-personas/REPORTE-2026-12-04-R39-FIX.md`.
* **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos, `0` eliminatorios).
* **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## 🧪 38. R40 — verificación del fix (E576–E590) — 4 Dic 2026 14:03 CST

* **Código:** verificado tal cual en disco (sin ediciones desde 08:43; sin sesión paralela activa). No se modificó `source/` en este paso.
* **Resultado:** **15/15 sin fallos** (11 PASA limpio, 4 PASA con observaciones: E578, E584, E586, E589). `npm test`: **84/84**.
* **Reportes:** `pruebas-personas/REPORTE-2026-12-04-R40.md`, `REPORTE-2026-12-04-R40-FIX.md`; transcripciones `pruebas-personas-2026-12-04-r40-verify/`.
* **Conteo meta 20:** **0 de 20** (re-corrida tras arreglo).
* **Siguiente:** paso 4 (plan Alex Dey, PARTES 4–5) y paso 5 (R41, PARTES 6–9) — **bloqueados: esas PARTES aún no han llegado.**
---

## 🔄 Sincronización GitHub — 2026-12-15 (laptop-nestor)
- **Repositorio:** https://github.com/moctezumagit/fabricaappwathsappbot
- **Rama:** `bot-v3-cierre`
- **Fecha:** 2026-12-15
- **Commit de cambios pendientes:** `be2cad9` (2044 archivos)
- **Estado del push:** BLOQUEADO por autenticación GitHub en `laptop-nestor` (token `gh` inválido para `moctezumagit` y sin credenciales guardadas en Git Credential Manager; `could not read Username for 'https://github.com'`). Commit local listo para `git push -u origin bot-v3-cierre` tras re-autenticar.
- **Exclusiones (no versionadas / permanecen solo en local):**
  - Secretos y credenciales: `.env`, `google-service-account.json`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*credentials*.json`, `*secret*.json`, `*token*.json`, `*cookies*`, `secrets/`.
  - Medios pesados (audio/video): `presentacion-t17/*.wav` (6 archivos), `presentacion-t17/*.mp4` (3 archivos), y cualquier `*.mp4/*.wav/*.mov/*.avi/*.mkv/*.mp3`.
  - Temporales, cachés, binarios y respaldos: `temp/` (perfiles CDP, `cap-setup.exe` 129 MB, `model.tflite` 35 MB, `*.zip` y `*.old`), `node_modules/`, `dist/`, `build/`, `*.log`.
  - Repositorios externos anidados (evitar gitlinks): `auditoria-cerrador/cerradordewhatsApp/`, `auditoria-cerrador/whatsapp-agentkit/`.