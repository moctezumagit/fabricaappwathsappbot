# 🛡️ RESUMEN TÉCNICO: GUARDIÁN DE CUOTA PARA WHATSAPP BUSINESS

> **Proyecto:** Fábrica de Agentes ARM WhatsApp Multi-Tenant (`fabricaappwathsappbot`)  
> **Fecha:** 13 de Noviembre de 2026  
> **Instancia:** `laptop-nestor`  
> **Modelo:** Gemini 3.8 Flash Medium  
> **Estado:** 100% Construido y Verificado (14/14 Pruebas en Verde • 0 Fallos • 54/54 Global)

---

## 🎯 1. Propósito y Arquitectura

El **Guardián de Cuota** es un componente determinístico de control de costos y seguridad operativa diseñado para proteger a los clientes de la Fábrica ARM contra cobros imprevistos de la plataforma **Meta WhatsApp Business Cloud API**.

Siguiendo la **política oficial de Meta Cloud API**, cada cuenta de WhatsApp Business (WABA) dispone de **1.000 conversaciones de servicio gratuitas cada mes calendario**. El Guardián garantiza que ningún bot exceda este umbral gratuito durante las pruebas piloto sin supervisión humana.

### 🏛️ Principios de Diseño (Regla 10/90):
1. **Determinismo Estricto:** La decisión de permitir o denegar un envío no depende del LLM; es una compuerta criptográfica y matemática en Node.js.
2. **Cero Fugas Financieras:** Bloqueo incondicional en el mensaje 1.000.
3. **Persistencia Local Segura:** Almacenamiento JSON local atómico por número telefónico y período `YYYY-MM` sin credenciales expuestas ni dependencias de bases de datos externas para este control.
4. **Prohibición de Campañas de Marketing:** Meta cobra las conversaciones de marketing desde el primer mensaje (no aplican dentro del tier gratuito de servicio). El Guardián bloquea automáticamente cualquier intento de envío catalogado como marketing en fase de prueba.

---

## ⚙️ 2. Componentes del Guardián

```text
Mensaje Entrante -> Orquestador 10/90 -> [ GUARDIÁN DE CUOTA ] -> ¿Permitido?
                                                   │
                ┌──────────────────────────────────┴──────────────────────────────────┐
                │                                                                     │
         [ VALIDADOR ]                                                         [ SUPERVISOR ]
  • ¿Es marketing? -> 🚫 DENEGAR                                        • Registra en log estructurado
  • ¿Conteo >= 1000? -> 🚫 DENEGAR                                      • Alertas en:
  • ¿Override activo? -> ✅ PERMITIR                                      - 800 (80% - Preventiva)
  • ¿Conteo < 1000? -> ✅ PERMITIR                                        - 950 (95% - Crítica)
                                                                          - 1.000 (100% - Agotada)
                                                                        • Avisos a Nestor y Dueño
```

### 1. Contador Persistente (`source/guardian/quota-store.json`)
* Estructura indexada por número de WhatsApp (ej. `5212431002001`) y mes calendario (`YYYY-MM`).
* Persistencia atómica mediante archivo temporal y reemplazo síncrono para evitar condiciones de carrera o archivos corruptos.
* Registro de:
  - `serviceResponsesCount`: Número acumulado de respuestas de servicio enviadas en el mes.
  - `marketingBlockedCount`: Intentos de campañas de marketing bloqueadas.
  - `isBlocked`: Bandera booleana de bloqueo total.
  - `alertsTriggered`: Arreglo de umbrales ya notificados (`[800, 950, 1000]`) para evitar spam de alertas.
  - `authorizedOverride`: Registro de excepciones otorgadas expresamente por Nestor o el dueño.

### 2. Validador Determinístico (`canSendResponse`)
* Se ejecuta **inmediatamente antes** de invocar el envío de cada respuesta automática.
* Verifica:
  1. Si la categoría es `marketing`: retorna `allowed: false` y razón `MARKETING_MESSAGES_PROHIBITED_IN_TRIAL`.
  2. Si tiene autorización expresa (`authorizedOverride.active = true`): retorna `allowed: true` y razón `AUTHORIZED_OVERRIDE`.
  3. Si `serviceResponsesCount >= 1000`: retorna `allowed: false` y razón `QUOTA_EXCEEDED`, impidiendo el envío.
  4. Si `serviceResponsesCount < 1000`: retorna `allowed: true` y razón `WITHIN_QUOTA`.

### 3. Supervisor Proactivo (`recordSentResponse`)
* Registra cada respuesta y vigila el avance del mes:
  * **Hito 800 (80%):** Alerta preventiva en logs (`WARNING`): informa que restan 200 respuestas.
  * **Hito 950 (95%):** Alerta crítica en logs (`CRITICAL`): informa que restan únicamente 50 respuestas.
  * **Hito 1.000 (100%):** Marca `isBlocked = true`, detiene las respuestas automáticas y genera el paquete de avisos formales.
* Evita la re-emisión duplicada de avisos en mensajes subsecuentes.

### 4. Paquete de Avisos de Agotamiento (`generateExhaustionNotices`)
Al alcanzar el mensaje 1.000, genera automáticamente dos mensajes estructurados:

#### 🚨 Aviso para Nestor (Soporte Técnico / Desarrollador):
```text
🚨 [ALERTA DE GUARDIÁN DE CUOTA - NESTOR]
Se ha agotado la cuota mensual gratuita de servicio para el bot de WhatsApp.
• Número WhatsApp: +5212438000000
• Período: 2026-11
• Mensajes enviados: 1000 / 1000
• Estado: RESPUESTAS AUTOMÁTICAS DETENIDAS (Protección de cobro Meta activa).
• Acción requerida: El bot no enviará más mensajes automáticos hasta el día 1 del próximo mes o hasta que autorices expresamente una ampliación mediante authorizeOverride().
```

#### 📢 Aviso para el Dueño del Negocio:
```text
📢 [AVISO IMPORTANTE DE SERVICIO - WHATSAPP BOT]
Estimado(a) Dr. Roberto Anglo:
Le informamos que su asistente virtual de WhatsApp ha alcanzado el límite de 1.000 respuestas de servicio gratuitas incluidas en su cuota del mes (2026-11).
Por seguridad y para proteger su negocio de costos imprevistos de Meta, las respuestas automáticas se han pausado preventivamente. Sus mensajes de clientes siguen registrándose en el sistema.
• Reactivación automática: El día 1 del próximo mes sin costo alguno.
• Reanudación inmediata anticipada: Comuníquese con Nestor para autorizar una ampliación de cuota.
```

### 5. Reinicio Mensual Automático
* Cada nuevo mes calendario (ej. al pasar de `2026-11` a `2026-12`), el Guardián detecta automáticamente el nuevo período `YYYY-MM`.
* El día 1 de cada mes el contador inicia limpiamente en 0 respuestas enviadas, con 1.000 disponibles y estado desbloqueado.

### 6. Autorización Expresa (Override)
* Si Nestor o el dueño deciden continuar la operación más allá de los 1.000 mensajes, se ejecuta:
  ```javascript
  guardian.authorizeOverride({
    phoneNumber: '5212438000000',
    authorizedBy: 'Nestor',
    reason: 'Ampliación aprobada para campaña de apertura',
    period: '2026-11'
  });
  ```
* Se puede revocar en cualquier momento con `guardian.revokeOverride()`.

---

## 🔌 3. Guía de Integración Antes de Enviar Cada Respuesta

Existen dos formas limpias y determinísticas de integrar el Guardián en el emisor de WhatsApp:

### Opción A: Mediante el Validador Manual (Paso a Paso)

```javascript
const { QuotaGuardian } = require('./source/guardian');
const guardian = new QuotaGuardian();

async function handleWhatsAppReply(customerPhone, botReplyText) {
  const businessPhoneNumber = process.env.META_PHONE_NUMBER_ID || '5212431002001';

  // 1. VALIDACIÓN PREVIA (Imprescindible antes de tocar la API de Meta)
  const check = guardian.canSendResponse({
    phoneNumber: businessPhoneNumber,
    category: 'service'
  });

  if (!check.allowed) {
    console.warn(`[GUARDIÁN] Envío bloqueado: ${check.reason} (${check.details})`);
    // Opcional: Notificar a operador humano o registrar en CRM que el bot está en pausa
    return { sent: false, blocked: true, reason: check.reason };
  }

  // 2. ENVÍO REAL A META WHATSAPP CLOUD API
  const metaResponse = await metaApiClient.sendTextMessage({
    to: customerPhone,
    text: botReplyText
  });

  // 3. REGISTRO EN EL SUPERVISOR TRAS ENVÍO EXITOSO
  const supervisor = guardian.recordSentResponse({
    phoneNumber: businessPhoneNumber,
    category: 'service',
    ownerName: 'Dr. Roberto Anglo'
  });

  // Si cruzó los 1.000 mensajes, despachar avisos
  if (supervisor.notices) {
    console.log(supervisor.notices.noticeForNestor);
    console.log(supervisor.notices.noticeForOwner);
  }

  return { sent: true, metaResponse, remaining: supervisor.remaining };
}
```

### Opción B: Mediante el Envoltorio Determinístico `guardAndSend`

```javascript
const { QuotaGuardian } = require('./source/guardian');
const guardian = new QuotaGuardian();

// Ejecuta el envío sólo si la cuota lo permite
const result = await guardian.guardAndSend({
  phoneNumber: '5212431002001',
  category: 'service',
  message: botReplyText,
  sendFn: async (text) => {
    return await metaApiClient.sendTextMessage({ to: customerPhone, text });
  },
  ownerName: 'Ing. Carlos Mendoza (PIMA)'
});

if (!result.sent) {
  console.log(`Mensaje no enviado por límite de cuota: ${result.reason}`);
}
```

---

## 🧪 4. Resultados de Pruebas Automatizadas

La suite [`tests/quota-guardian.test.js`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/tests/quota-guardian.test.js) se ejecutó mediante Node.js nativo sin frameworks externos:

| # | Prueba | Resultado |
|---|---|:---:|
| 01 | Inicialización del archivo JSON local de persistencia con estructura correcta | ✅ PASS |
| 02 | Incremento persistente del contador de respuestas de servicio | ✅ PASS |
| 03 | Aislamiento por número de WhatsApp (número A no afecta a B) | ✅ PASS |
| 04 | Bloqueo estricto de campañas de marketing durante la prueba de cuota gratuita | ✅ PASS |
| 05 | Supervisor detecta y emite alerta preventiva al alcanzar 800 mensajes (80%) | ✅ PASS |
| 06 | Supervisor detecta y emite alerta crítica al alcanzar 950 mensajes (95%) | ✅ PASS |
| 07 | Al llegar a 1.000 mensajes, bloquea respuestas y genera avisos para Nestor y el Dueño | ✅ PASS |
| 08 | Validador rechaza estrictamente respuestas automáticas posteriores al límite de 1.000 | ✅ PASS |
| 09 | El contador se reinicia automáticamente en 0 el día 1 del siguiente mes calendario | ✅ PASS |
| 10 | Reanudación inmediata mediante autorización expresa (Override de Nestor) | ✅ PASS |
| 11 | `guardAndSend` cancela determinísticamente la ejecución de `sendFn` si no hay cuota | ✅ PASS |
| 12 | `guardAndSend` ejecuta `sendFn` con éxito cuando hay cuota disponible | ✅ PASS |
| 13 | Supervisor registra logs y eventos en historial interno estructurado | ✅ PASS |
| 14 | Función `resetMonthlyQuota` reinicia el registro de cuota a cero | ✅ PASS |

### 📊 Cobertura Global del Proyecto:
* **Guardián de Cuota:** 14 / 14 en verde
* **Piloto Dental Anglo:** 20 / 20 en verde
* **Piloto Taller PIMA:** 20 / 20 en verde
* **Total General:** **54 / 54 pruebas automatizadas exitosas (100% Verde, 0 Fallos)**
* **Escaneo de Secretos:** 0 credenciales detectadas en código.
