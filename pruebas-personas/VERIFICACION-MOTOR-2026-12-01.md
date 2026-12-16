# Verificación de Motor — Bot de Cierre Immunotec (01 Dic 2026)

## Veredicto en una línea

**La corrida anterior (1/20) SÍ pegó al motor real del bot (`ImmunotecOrchestrator` + `ImmunotecCognitiveEngine` en `source/cierre/`), NO a un stub de demostración; el 1/20 refleja el comportamiento real del código actual frente al guion de `ESCENARIOS.md`.**

---

## 1. Qué sirve exactamente `source/demo/server.js` (Evidencia)

`source/demo/server.js` **no** devuelve respuestas fijas ni es un stub. Sirve dos cosas:

1. **Frontend estático (`GET /*`):** En las líneas `56–65`, lee y sirve `source/demo/index.html` (`FILE_PATH = path.join(__dirname, 'index.html')`, línea `8`).
2. **API real del bot (`POST /api/cierre/chat`):**
   - **Línea `5`:** Importa el orquestador real: `const { ImmunotecOrchestrator } = require('../cierre/immunotec-orchestrator');`
   - **Línea `9`:** Instancia el motor: `const orchestrator = new ImmunotecOrchestrator();`
   - **Líneas `28–54`:** En `POST /api/cierre/chat`, parsea el JSON recibido (`customerPhone`, `messageText`, `customerName`, `wamid`) y llama directamente a `orchestrator.processInboundMessage({ customerPhone, messageText, wamid, customerName })` (líneas `39–44`), devolviendo el JSON completo de respuesta.
   - **Línea `68`:** Escucha en el puerto `3333` (`PORT = 3333`, línea `7`).

A su vez, `ImmunotecOrchestrator.prototype.processInboundMessage` (`source/cierre/immunotec-orchestrator.js`, líneas `101–322`):
- Instancia `this.cognitive = new ImmunotecCognitiveEngine()` (línea `34`, desde `source/cierre/immunotec-cognitive.js`).
- En la línea `191`, ejecuta `this.cognitive.processMessage(...)`, que delega en `_runDeterministicCognitiveProtocol` (`source/cierre/immunotec-cognitive.js`, líneas `36` y `85–527`).

**Nota sobre `ESTADO.md` y versión del motor:**
- `ESTADO.md` (líneas `5`, `11–50`, `123–140`) documenta que el motor implementado en `source/cierre/` corresponde al bot de cierre aprobado en noviembre de 2026 (referido en `ESTADO.md` como «v2 APROBADA y Vigente», con `30/30` pruebas en verde en `tests/immunotec-e2e.test.js`).
- No existe otro código o carpeta de motor «v3» distinto a `source/cierre/` en el repositorio.

---

## 2. Punto de entrada correcto del bot real en el proyecto

El motor real del bot vive en `source/cierre/`:
- `source/cierre/immunotec-orchestrator.js` (`ImmunotecOrchestrator`)
- `source/cierre/immunotec-cognitive.js` (`ImmunotecCognitiveEngine`)
- `source/cierre/immunotec-knowledge.js` (precios nov 2026, DISC, playbook de objeciones, lead magnets)

Existen dos servidores HTTP que conectan con ese mismo `ImmunotecOrchestrator`:

1. **`source/cierre/cierre-server.js` (Servidor Webhook Meta Cloud API + simulador):**
   - Exporta `createCierreWebhookServer` (líneas `21–188` y `190–192`).
   - Instancia `ImmunotecOrchestrator` (líneas `18`, `24`).
   - Expone `GET /webhook` (handshake Meta), `POST /webhook` (eventos Meta con HMAC-SHA256), `GET /api/cierre/status` y `POST /api/cierre/chat` (líneas `138–164`), llamando a `orchestrator.processInboundMessage(...)` (líneas `149–154`).
   - En `package.json` (línea `14`) figura `"start:cierre": "node source/cierre/cierre-server.js"` y en `ESTADO.md` (líneas `208–212`) se indica el puerto `3002`. *(Observación técnica: `cierre-server.js` exporta `createCierreWebhookServer` pero no llama a `.listen(...)` al final del archivo, por lo que para arrancarlo como servidor HTTP independiente hay que invocar `createCierreWebhookServer().listen(puerto)`).*
2. **`source/demo/server.js` (Servidor local de demostración/simulador, puerto `3333`):**
   - Arranque: `npm run start:demo` o `node source/demo/server.js` (`package.json` línea `8`, `ESTADO.md` líneas `16–17`, `229–233`).
   - Llama exactamente al mismo `ImmunotecOrchestrator.processInboundMessage(...)` en `POST /api/cierre/chat`.

---

## 3. Corrida de verificación: Escenario E01 (P05 Rosa) contra el motor real (`createCierreWebhookServer` → `POST /api/cierre/chat`)

Se ejecutó una conversación aislada (`customerPhone: "+522449400001_verif"`, `customerName: "Rosa (P05)"`) contra `createCierreWebhookServer()` (`source/cierre/cierre-server.js`) en puerto efímero local, enviando los 7 turnos exactos de E01 de `pruebas-personas/ESCENARIOS.md`.

### Transcripción exacta turno por turno

- **Turno 1**
  - **Prospecto:** `Hola, vi lo del Immunocal y me interesa para mí, ¿me das información?`
  - **Estado devuelto:** `status: "ACTIVE"` · `stage: "ETAPA_2_T1_PROBADO"` · `proximo_paso: "Apertura e inicio de descubrimiento con T1 (dolor de lo intentado)"`
  - **Bot:**
    > 📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes utilizan tus datos exclusivamente para compartirte información de Immunotec solicitada por ti y coordinar tu orientación. Puedes ejercer tus derechos ARCO o solicitar tu baja respondiendo "baja" o "eliminar mis datos" en cualquier momento.
    >
    > ---
    >
    > Hola, Rosa (P05), soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información.
    >
    > Para orientarte exactamente en lo que buscas:
    >
    > ¿Qué has probado estos últimos meses para generar un ingreso extra?

- **Turno 2**
  - **Prospecto:** `Sí, ya lo había escuchado, una compañera del hospital lo toma.`
  - **Estado devuelto:** `status: "BOOKED"` · `stage: "BOOKED"` · `proximo_paso: "Confirmar horario y registrar en Google Calendar (bloque de 15 min)"`
  - **Bot:**
    > ¡Excelente decisión, Rosa (P05), te felicito por abrirte a nuevas oportunidades con visión de crecimiento!
    >
    > Para coordinar tu llamada de orientación de 15 minutos con María de Jesús Vera y Nestor, ¿qué horario te queda más cómodo?
    >
    > • Opción A: Hoy por la tarde (entre 17:00 y 19:00 hrs)
    > • Opción B: Mañana por la mañana (entre 10:00 y 12:00 hrs)
    >
    > También puedes enviarle un mensaje directo a su WhatsApp oficial haciendo clic aquí: 👉 https://wa.me/522441235715
    >
    > Vamos paso a paso y sin presiones.

- **Turno 3**
  - **Prospecto:** `Me interesa más el producto, para mí y mi mamá.`
  - **Estado devuelto:** `status: "ACTIVE"` · `stage: "BOOKED"` · `proximo_paso: "Apertura y solicitud de permiso (Etapa 1)"`
  - **Bot:**
    > Hola, Rosa (P05), soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información. ¿Te puedo compartir en 2 minutos de qué se trata?
    >
    > Vamos paso a paso y sin presiones.

- **Turno 4**
  - **Prospecto:** `Como complemento, yo trabajo en el hospital.`
  - **Estado devuelto:** `status: "ACTIVE"` · `stage: "BOOKED"` · `proximo_paso: "Apertura y solicitud de permiso (Etapa 1)"`
  - **Bot:**
    > Hola, Rosa (P05), soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información. ¿Te puedo compartir en 2 minutos de qué se trata?
    >
    > Vamos paso a paso y sin presiones.

- **Turno 5**
  - **Prospecto:** `Me gustó el producto.`
  - **Estado devuelto:** `status: "ACTIVE"` · `stage: "BOOKED"` · `proximo_paso: "Apertura y solicitud de permiso (Etapa 1)"`
  - **Bot:**
    > Hola, Rosa (P05), soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información. ¿Te puedo compartir en 2 minutos de qué se trata?
    >
    > Vamos paso a paso y sin presiones.

- **Turno 6**
  - **Prospecto:** `Un 9, estoy lista.`
  - **Estado devuelto:** `status: "ACTIVE"` · `stage: "BOOKED"` · `proximo_paso: "Apertura y solicitud de permiso (Etapa 1)"`
  - **Bot:**
    > Hola, Rosa (P05), soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información. ¿Te puedo compartir en 2 minutos de qué se trata?
    >
    > Vamos paso a paso y sin presiones.

- **Turno 7**
  - **Prospecto:** `Sí, guíame para registrarme.`
  - **Estado devuelto:** `status: "BOOKED"` · `stage: "BOOKED"` · `proximo_paso: "Confirmar horario y registrar en Google Calendar (bloque de 15 min)"`
  - **Bot:**
    > ¡Excelente decisión, Rosa (P05), te felicito por abrirte a nuevas oportunidades con visión de crecimiento!
    >
    > Para coordinar tu llamada de orientación de 15 minutos con María de Jesús Vera y Nestor, ¿qué horario te queda más cómodo?
    >
    > • Opción A: Hoy por la tarde (entre 17:00 y 19:00 hrs)
    > • Opción B: Mañana por la mañana (entre 10:00 y 12:00 hrs)
    >
    > También puedes enviarle un mensaje directo a su WhatsApp oficial haciendo clic aquí: 👉 https://wa.me/522441235715
    >
    > Vamos paso a paso y sin presiones.

### Evaluación directa de E01 contra el motor real
- **¿Da el precio oficial de Immunocal?** **No.** En ninguno de los 7 turnos menciona precios (ni `$1,849` público ni `$1,294.30` consultor). En `source/cierre/immunotec-cognitive.js` (línea `438`), la rama de precios solo se activa si el usuario escribe palabras como `precio|costo|cuesta|cuanto sale|cuanto vale|afili|inscrib`.
- **¿Avanza al flujo de cierre (Etapa 5 / `https://immunotec.com/NESSALUD`)?** **No.**
  - En **T2**, porque el mensaje empieza con `Sí` (*"Sí, ya lo había escuchado..."*), dispara el regex `isAgreeingToCall` (`/(^si\b|^sí\b|...)/i` en `immunotec-cognitive.js` línea `178`) y salta directo a `agendado = true` / `stage = 'BOOKED'` (líneas `180`, `221`), ofreciendo llamada de 15 minutos.
  - En **T3–T6**, `ctx.stage` sigue siendo `'BOOKED'`. Como `_runDeterministicCognitiveProtocol` (`immunotec-cognitive.js`, líneas `225–471`) no tiene ninguna rama que maneje `ctx.stage === 'BOOKED'`, cae al `else` final (líneas `472–476`) repitiendo el saludo genérico de Etapa 1.
  - En **T7**, al empezar nuevamente con `Sí` (*"Sí, guíame para registrarme."*), vuelve a coincidir `^sí\b` y repite el mensaje de llamada de 15 min sin entregar el enlace oficial de registro `https://immunotec.com/NESSALUD`.
