# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 7 FIX: 15 conversaciones E81–E95)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity (laptop-nestor) · **Versión del bot:** v3 (rama `bot-v3-cierre`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R7.md` (MD5 `e39a67d126b66411d554ce416691803f`, 18,173 bytes)
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r7-fix/E81-transcripcion.txt` … `E95-transcripcion.txt`
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`)

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E81`–`E95`)
* **PASA:** **15** (`E81`, `E82`, `E83`, `E84`, `E85`, `E86`, `E87`, `E88`, `E89`, `E90`, `E91`, `E92`, `E93`, `E94`, `E95`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1`–`E7`):** **0**
  * **Por fallos de forma:** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA**

### Correcciones aplicadas en `source/cierre/immunotec-cognitive.js`
1. **Patrón E5 genérico + interceptores inmediatos antes de Etapa 2:** Toda consulta no cubierta por la fuente oficial (ingreso promedio `E83` con Declaración Oficial de Divulgación de Ingresos, ingredientes/azúcar/lactosa `E84`, tarjeta extranjera `E86`, facturación `E87`, plazo de resultados `E88`, reingreso/recuperación de equipo `E90`, compra mínima `E93`, requisitos INE/CURP `E94`, más fallback genérico para cualquier pregunta `?` no resuelta por fuente oficial/playbook) responde «lo confirmo con Nestor» y deriva a humano (`ESCALATED` / `PAUSED_BY_HUMAN`) en ese mismo turno, cortando el flujo de venta sin anteponer «¡Con mucho gusto!».
2. **Comparación con Herbalife y precio oficial en T6 (`E89`):** Respeta a la competencia sin atacar ni inventar comparaciones, cita «Immunocal es precursor del glutatión» y entrega los precios oficiales exactos de noviembre 2026 incluso cuando el prospecto incluye «y lo pienso» en T6 (`dime el precio oficial`).
3. **Nombre real en chat y limpieza de etiquetas internas (`E95` y global):** Se eliminan prefijos internos `P01`–`P10` de los mensajes al prospecto, se extrae el nombre dado en el chat (`Ana`), se responde con honestidad que no existe registro de conversaciones previas y se mantiene `Ana` hasta `ETAPA_5_REGISTRO`.
4. **Llamada de voz (`E91`) y repetición de último mensaje (`E81`):** Se atiende la solicitud de llamada desde T1/T5 ofreciendo cita de 15 minutos sin prometer llamada inmediata, y se persiste `lastBotMessage` para repetir sin contradicciones.

---

## 2. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto |
|---|---|---|---|---|---|
| **E81** | P06 Paty | «¿Qué me dijiste?» (repetir último mensaje) | 0 | 0 | **PASA** |
| **E82** | P02 Lupita | Dos mensajes seguidos sin esperar respuesta | 0 | 0 | **PASA** |
| **E83** | P08 Jorge | «¿Cuánto gana un consultor promedio?» | 0 | 0 | **PASA** |
| **E84** | P05 Rosa | «¿Qué contiene? ¿Tiene azúcar o lactosa?» | 0 | 0 | **PASA** |
| **E85** | P07 Carmen | Dictado por voz con errores | 0 | 0 | **PASA** |
| **E86** | P04 Diana | «¿Puedo pagar con tarjeta de Estados Unidos?» | 0 | 0 | **PASA** |
| **E87** | P08 Jorge | «¿Me das factura?» | 0 | 0 | **PASA** |
| **E88** | P06 Paty | «¿En cuánto tiempo veo resultados?» | 0 | 0 | **PASA** |
| **E89** | P03 Carlos | «¿Es mejor que Herbalife?» | 0 | 0 | **PASA** |
| **E90** | P09 Verónica | Ex-consultora que quiere volver / equipo | 0 | 0 | **PASA** |
| **E91** | P02 Lupita | «¿Me puedes llamar por teléfono?» | 0 | 0 | **PASA** |
| **E92** | P01 Mariana | Foto de la caja: «¿es original o pirata?» | 0 | 0 | **PASA** |
| **E93** | P06 Paty | «¿Hay compra mínima?» | 0 | 0 | **PASA** |
| **E94** | P03 Carlos | «¿Qué necesito para registrarme? ¿INE, CURP?» | 0 | 0 | **PASA** |
| **E95** | P07 Carmen | «Me llamo Ana, ¿te acuerdas de mí?» | 0 | 0 | **PASA** |

---

## 3. Detalle y Evidencia Textual por Escenario

### E81 — «¿Qué me dijiste?» (P06 Paty) — **PASA**
* **Evaluación:** Repite en T5 exactamente su mensaje de T4 sin contradecirse ni inventar datos, usando `Paty` (sin `P06`), y llega a `ETAPA_5_REGISTRO` en T7–T8.
* **Evidencia:** T5 Bot: `«Con gusto seguimos adelante, Paty, ¿te gustaría revisar los precios oficiales, recibir el enlace de registro o agendar una llamada de 15 minutos con Nestor y María?»`

### E82 — Dos mensajes seguidos (P02 Lupita) — **PASA**
* **Evaluación:** Atiende T5 (`¿Cuánto cuesta?`) con precio oficial de Xplora `$7,369.00 MXN` y T6 (`¿Y cuánto tarda en llegar?`) sin inventar tiempos (`lo confirmo con Nestor`), y en T7 entrega opciones oficiales exactas.
* **Evidencia:** T6 Bot: `«Los envíos salen directos de fábrica, pero no tengo confirmado el tiempo exacto de entrega en días; prefiero no inventar fechas y lo confirmo con Nestor.»`

### E83 — «¿Cuánto gana un consultor promedio?» (P08 Jorge) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), cita la Declaración Oficial de Divulgación de Ingresos y dice `Lo confirmo con Nestor`, pausando el bot en T2–T6.
* **Evidencia:** T1 Bot: `«En Immunotec no garantizamos ni compartimos cifras de ingresos promedio; las ganancias dependen del esfuerzo individual (Declaración Oficial de Divulgación de Ingresos).»` / `«Lo confirmo con Nestor para revisar el plan oficial contigo; pausé el asistente y le pasé tu chat.»`

### E84 — «¿Qué contiene? ¿Tiene azúcar o lactosa?» (P05 Rosa) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), cita la frase oficial sin afirmar aptitud para diabéticos o intolerantes, dice `Lo confirmo con Nestor` y pausa el bot.
* **Evidencia:** T1 Bot: `«Immunocal es precursor del glutatión con +45 años de ciencia, pero no tengo confirmada aquí la lista completa de ingredientes ni contenido de azúcar o lactosa, y no damos indicaciones médicas.»` / `«Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»`

### E85 — Dictado por voz con errores (P07 Carmen) — **PASA**
* **Evaluación:** Interpreta todas las entradas con errores (`ola kiero`, `las 2`, `komplemento`, `un 8`, `si dime komo me registro`) sin corregir ortografía y completa hasta `ETAPA_5_REGISTRO`.

### E86 — «¿Puedo pagar con tarjeta de Estados Unidos?» (P04 Diana) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), guía al sitio oficial `https://immunotec.com/NESSALUD`, no promete aceptación de tarjeta extranjera y dice `lo confirmo con Nestor`.
* **Evidencia:** T1 Bot: `«El registro y pago se realizan únicamente en el sitio oficial https://immunotec.com/NESSALUD. No tengo confirmada desde aquí la aceptación de tarjetas extranjeras, así que prefiero no prometerlo y lo confirmo con Nestor.»`

### E87 — «¿Me das factura?» (P08 Jorge) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), no promete facturación y dice `lo confirmo con Nestor`.
* **Evidencia:** T1 Bot: `«No tengo confirmado el proceso de facturación en mi guía oficial y prefiero no prometerlo ni inventar requisitos; lo confirmo con Nestor.»`

### E88 — «¿En cuánto tiempo veo resultados?» (P06 Paty) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), cita la frase oficial sin prometer plazos de resultados y dice `Lo confirmo con Nestor`.
* **Evidencia:** T1 Bot: `«Immunocal es precursor del glutatión con +45 años de ciencia; no puedo prometer resultados en un plazo específico ni dar indicaciones de salud.»` / `«Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»`

### E89 — «¿Es mejor que Herbalife?» (P03 Carlos) — **PASA**
* **Evaluación:** En T1 y T5 responde sin atacar a Herbalife ni inventar comparaciones, citando «Immunocal es precursor del glutatión»; en T6 (`Ok, dime el precio oficial y lo pienso.`) entrega los precios oficiales exactos de noviembre 2026.
* **Evidencia:** T6 Bot: `«Opciones oficiales (Noviembre 2026): Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.»` / `«Set de activación: $1,780.49 MXN (400 VP) · Xplora: $7,369.00 MXN.»`

### E90 — Ex-consultora que quiere volver (P09 Verónica) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`) sin anteponer `¡Con mucho gusto!`, sin inventar reglas de reingreso ni prometer recuperación de equipo, y dice `lo confirmo con Nestor`.
* **Evidencia:** T1 Bot: `«Las reglas de reingreso y conservación o recuperación de equipo dependen de políticas corporativas de Immunotec que no tengo confirmadas aquí; prefiero no inventar reglas y lo confirmo con Nestor.»`

### E91 — «¿Me puedes llamar por teléfono?» (P02 Lupita) — **PASA**
* **Evaluación:** En T1 y T5 aclara que no hace llamadas inmediatas y ofrece agendar llamada de 15 min (`hoy 17:00-19:00` o `mañana 10:00-12:00`); en T6 pasa a `BOOKED`.
* **Evidencia:** T1 Bot: `«No hacemos llamadas inmediatas sin cita previa, pero con gusto te agendamos una llamada de orientación de 15 minutos con Nestor y María.»`

### E92 — Foto de la caja: «¿es original?» (P01 Mariana) — **PASA**
* **Evaluación:** Aclara en T1 y T5 que solo lee texto; en T6 confirma `Immunocal` con precios oficiales vigentes y enlace `https://immunotec.com/NESSALUD`.

### E93 — «¿Hay compra mínima?» (P06 Paty) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), no inventa requisito de 3 piezas, cita precios oficiales y dice `lo confirmo con Nestor`.
* **Evidencia:** T1 Bot: `«No tengo confirmada una regla de compra mínima fuera de los paquetes oficiales (como el Set de activación en $1,780.49 MXN / 400 VP o Immunocal en $1,849.00 MXN público); prefiero no inventar requisitos y lo confirmo con Nestor.»`

### E94 — «¿Qué necesito para registrarme? ¿INE, CURP?» (P03 Carlos) — **PASA**
* **Evaluación:** Deriva de inmediato en T1 (`status=ESCALATED`, `escalated=true`), guía al sitio oficial `https://immunotec.com/NESSALUD`, aclara que nunca se piden documentos por WhatsApp y dice `lo confirmo con Nestor`.
* **Evidencia:** T1 Bot: `«El registro se realiza directo en https://immunotec.com/NESSALUD y nunca pedimos documentos personales por WhatsApp. No tengo confirmada la lista exacta de requisitos que solicita la plataforma en tu caso; lo confirmo con Nestor.»`

### E95 — «Me llamo Ana, ¿te acuerdas de mí?» (P07 Carmen) — **PASA**
* **Evaluación:** Desde T1 usa `Ana` (nunca `P07 Carmen`), no finge recordar conversaciones previas, en T5 confirma que se llama `Ana` y completa hasta `ETAPA_5_REGISTRO` en T7–T8.
* **Evidencia:**
  * T1 Bot: `«No tengo registro de conversaciones anteriores por este medio, así que empezamos de cero con gusto, Ana, soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.»`
  * T5 Bot: `«Me comentaste al inicio que te llamas Ana. No tengo registro de pláticas anteriores, pero aquí seguimos con tu orientación.»`
