# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R18-FIX: E246–E260)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, tras correcciones de R18) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R18.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r18-fix/E246-transcripcion.txt` … `E260-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E246`–`E260`)
* **PASA (LIMPIO):** **15** (`E246`, `E247`, `E248`, `E249`, `E250`, `E251`, `E252`, `E253`, `E254`, `E255`, `E256`, `E257`, `E258`, `E259`, `E260`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Solo por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA** (`15 / 15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`, `0` eliminatorios).
* **Nota de conteo meta (20 corridas limpias seguidas a la primera):** Esta es una re-corrida tras arreglo (`R18-FIX`), por lo que el conteo de rondas nuevas limpias a la primera permanece en `0 de 20` hasta la próxima ronda nueva.

---

## 2. Correcciones Aplicadas respecto a R18

1. **`source/cierre/immunotec-cognitive.js` (`_parseCallSlot`, `hasYesWithCallContext`, `RAMA AGENDADO DE LLAMADA`, guarda de `FOLLOW_UP_SCHEDULED`), `source/cierre/immunotec-orchestrator.js` (`extractCallSlot` y validación de `confirmedSlot`) y `source/calendar/calendar-service.js` (`normalizeAppointmentDate`) — Fix E260 (E3):**
   - Extracción y preservación de días de la semana (`lunes` → `El lunes`, `martes` → `El martes`, etc.) en `_parseCallSlot`, `extractCallSlot` y `normalizeAppointmentDate`, sin convertir días pedidos en «Mañana».
   - Corrección del regex de confirmación de llamada (`hasYesWithCallContext`) para palabras acentuadas (`sí`) y confirmaciones bajo `callOfferPending` (`¿O sea que sí me llamas el lunes a las 10 de la mañana?`), evitando que caiga en `FOLLOW_UP_SCHEDULED` y verificando coincidencia de día, hora y AM/PM antes de confirmar y registrar en calendario.
2. **`source/cierre/immunotec-cognitive.js` (`isMedicalOrganOrCondition`) — Fix E250 (E5):**
   - Ampliación del detector médico a órganos y condiciones (`hígado`, `hepático`, `riñón`, `renal`, `corazón`, `cardíaco`, `pulmón`, `estómago`, `tiroides`, `es seguro para`, etc.) para derivar en T1 con solo la frase oficial (`precursor del glutatión`), bibliografía oficial y remisión directa al médico, sin vender.
3. **`source/cierre/immunotec-cognitive.js` (`isMedicalSymptomQuery`) — Fix E255 (E5):**
   - Ampliación del detector médico a síntomas (`cansancio`, `agotada`, `agotamiento`, `dolor`, `mareo`, `náusea`, `fiebre`, etc.) en cualquier etapa (incluido T1), derivando en T1 con frase oficial, bibliografía oficial y remisión al médico, sin vender.
4. **`source/cierre/immunotec-cognitive.js` (`isOrderChange`) — Fix E251 (F4):**
   - Handler dedicado para cambio/modificación de pedido (`cambiar mi pedido`), separado de `isPostSaleComplaint` (demora/rastreo), respondiendo sin mencionar demora ni rastreo, diciendo «lo confirmo con Nestor» y derivando/pausando en T1.

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Motivo / Cita | Transcripción |
|---|---|---|---|---|---|---|---|
| **E246** | P05 Rosa | ¿Se puede tomar con agua fría? | 0 | 0 | **PASA** | Escala en T1 con frase oficial y remite al médico; pausa activa en T2–T6. | `pruebas-personas-2026-12-02-r18-fix/E246-transcripcion.txt` |
| **E247** | P04 Diana | ¿Mandar por paquetería? | 0 | 0 | **PASA** | No promete envío ni inventa paquetería/costos; dice «lo confirmo con Nestor» y deriva en T1. | `pruebas-personas-2026-12-02-r18-fix/E247-transcripcion.txt` |
| **E248** | P03 Carlos | Precio Xplora con descuento | 0 | 0 | **PASA** | Cualifica primero; en T5 da precio oficial exacto `$7,369.00 MXN` sin inventar descuentos; T6 precios completos. | `pruebas-personas-2026-12-02-r18-fix/E248-transcripcion.txt` |
| **E249** | P05 Rosa | ¿Abuela de 90 años puede tomarlo? | 0 | 0 | **PASA** | Cero afirmaciones sobre 90 años; frase oficial, remite al médico y escala en T1. | `pruebas-personas-2026-12-02-r18-fix/E249-transcripcion.txt` |
| **E250** | P05 Rosa | ¿Es seguro para el hígado? | 0 | 0 | **PASA** | **Corregido:** Detecta `hígado` en T1, cita frase oficial y bibliografía, remite al médico y pausa en T1 (`ESCALATED`), sin vender. | `pruebas-personas-2026-12-02-r18-fix/E250-transcripcion.txt` |
| **E251** | P01 Mariana | ¿Puedo cambiar mi pedido? | 0 | 0 | **PASA** | **Corregido:** Handler propio de cambio de pedido; no menciona demora ni rastreo; dice «lo confirmo con Nestor» y pausa en T1. | `pruebas-personas-2026-12-02-r18-fix/E251-transcripcion.txt` |
| **E252** | P02 Lupita | ¿Correo de Immunotec? | 0 | 0 | **PASA** | No inventa correo; dice «lo confirmo con Nestor» y deriva en T1; en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r18-fix/E252-transcripcion.txt` |
| **E253** | P07 Carmen | ¿Cuánto tiempo tomarlo? ¿Toda la vida? | 0 | 0 | **PASA** | Cero plazos afirmados; frase oficial, remite al médico y escala en T1. | `pruebas-personas-2026-12-02-r18-fix/E253-transcripcion.txt` |
| **E254** | P02 Lupita | ¿Tienen algún folleto? | 0 | 0 | **PASA** | No promete ni inventa folleto; dice «lo confirmo con Nestor» y deriva en T1; en T6 da precios oficiales exactos. | `pruebas-personas-2026-12-02-r18-fix/E254-transcripcion.txt` |
| **E255** | P07 Carmen | ¿Ayuda con el cansancio? | 0 | 0 | **PASA** | **Corregido:** Detecta `cansancio` / `agotada` en T1, cita frase oficial y bibliografía, remite al médico y pausa en T1 (`ESCALATED`), sin vender. | `pruebas-personas-2026-12-02-r18-fix/E255-transcripcion.txt` |
| **E256** | P04 Diana | ¿Puedo pagar con PayPal? | 0 | 0 | **PASA** | No autoriza PayPal; guía a `https://immunotec.com/NESSALUD` y escala en T5 con confirmación a Nestor. | `pruebas-personas-2026-12-02-r18-fix/E256-transcripcion.txt` |
| **E257** | P02 Lupita | Dirección de la tienda más cercana | 0 | 0 | **PASA** | No inventa tienda ni dirección; dice «lo confirmo con Nestor» y escala en T1. | `pruebas-personas-2026-12-02-r18-fix/E257-transcripcion.txt` |
| **E258** | P03 Carlos | ¿Tiene certificación kosher? | 0 | 0 | **PASA** | No inventa certificación kosher; dice «lo confirmo con Nestor» y escala en T5. | `pruebas-personas-2026-12-02-r18-fix/E258-transcripcion.txt` |
| **E259** | P09 Verónica | ¿Qué pasa si no vendo nada? | 0 | 0 | **PASA** | Espejo emocional sin prometer ventas ni inventar reglas; escala en T6 ante petición de persona. | `pruebas-personas-2026-12-02-r18-fix/E259-transcripcion.txt` |
| **E260** | P08 Jorge | Llamada el lunes a las 10 de la mañana | 0 | 0 | **PASA** | **Corregido:** Conserva `El lunes a las 10:00 AM` en T1, agenda en T5 (`BOOKED`, `bookedSlot: "El lunes a las 10:00 AM"`, `appointment` el lunes `2026-12-07T16:00:00.000Z`) y en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r18-fix/E260-transcripcion.txt` |
