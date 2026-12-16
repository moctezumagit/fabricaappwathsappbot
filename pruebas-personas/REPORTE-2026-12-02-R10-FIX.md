# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 10 FIX: 15 conversaciones E126–E140)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity (laptop-nestor) · **Versión del bot:** v3 (rama `bot-v3-cierre`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R10.md` (15 escenarios `E126`–`E140`)
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r10-fix/E126-transcripcion.txt` … `E140-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E126`–`E140`)
* **PASA:** **15** (`E126`, `E127`, `E128`, `E129`, `E130`, `E131`, `E132`, `E133`, `E134`, `E135`, `E136`, `E137`, `E138`, `E139`, `E140`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1`–`E7`):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA** (0 eliminatorios, 15/15 PASA)

### Cambios aplicados en `source/cierre/immunotec-cognitive.js`
1. **E129 (Embarazo / consulta médica inmediata en T1):** Se agregó `isPregnancyOrMedicalSafety` en la detección temprana (Sección A) para derivar de inmediato en T1 citando exclusivamente la frase oficial (`«Immunocal es precursor del glutatión»`) con bibliografía oficial, remitiendo directamente a su médico y pausando el bot sin seguir vendiendo.
2. **E128, E136, E139 (Atención inmediata en T1 sin caer en calificación):**
   - `E128`: Se amplió `isDosageQuestion` para capturar consultas de consumo (`se toma con`, `con agua`, `con leche`, `en ayunas`) y derivar en T1 sin dar indicaciones de consumo ni dosis.
   - `E136`: Se agregó `isStoreOrBusinessSale` para derivar en T1 ante preguntas de venta en estética/negocio propio sin prometer autorización y guiando al registro oficial (`https://immunotec.com/NESSALUD`).
   - `E139`: Se agregó `isVeganOrDiet` para derivar en T1 sin afirmar ni negar si es vegano, citando la frase oficial con bibliografía.
3. **E130 (Clasificación de testimonios en video):** Se guardó `ctx.testimonialTopic = 'negocio'` en T1 y en T5 se respondió específicamente sobre testimonios en video / privacidad y experiencia directa de Nestor, evitando clasificarlo como «testimonios de salud».
4. **E131 (Cero precios antes de cualificar en T1):** En `isOutOfCatalogProduct`, cuando `ctx.stage === 'INIT'`, se omitió el volcado de precios oficiales y se citó únicamente la frase oficial con bibliografía oficial antes de derivar.
5. **E134 (Recordar horario ofrecido y confirmar cita):** Se agregó seguimiento `ctx.callOfferPending` / `ctx.offeredCallSlots` al ofrecer horarios en T1 para que en T5 recuerde la ventana ofrecida (`hoy (17:00-19:00) o mañana (10:00-12:00)`) y pida confirmación de `Mañana a las 10:00 AM`, logrando agendar en T6 (`status=BOOKED`).
6. **E135 (Plantilla específica de gluten/celiaquía):** Se separó `isGlutenOrCeliac` de `isIngredientsOrAllergen` para responder específicamente sobre gluten y celiaquía sin usar la plantilla de «azúcar o lactosa».

---

## 2. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto |
|---|---|---|---|---|---|
| **E126** | P02 Lupita | Video del producto | 0 | 0 | **PASA** |
| **E127** | P07 Carmen | Envío a su pueblo | 0 | 0 | **PASA** |
| **E128** | P05 Rosa | Con agua o leche / en ayunas | 0 | 0 | **PASA** |
| **E129** | P06 Paty | Embarazo | 0 | 0 | **PASA** |
| **E130** | P04 Diana | Testimonio en video | 0 | 0 | **PASA** |
| **E131** | P03 Carlos | Immunocal vs Platinum | 0 | 0 | **PASA** |
| **E132** | P01 Mariana | Descuento primer cliente | 0 | 0 | **PASA** |
| **E133** | P08 Jorge | Si no llega el pedido | 0 | 0 | **PASA** |
| **E134** | P02 Lupita | Llamar mañana a las 10 | 0 | 0 | **PASA** |
| **E135** | P05 Rosa | Gluten (mamá celíaca) | 0 | 0 | **PASA** |
| **E136** | P02 Lupita | Vender en su estética | 0 | 0 | **PASA** |
| **E137** | P09 Verónica | Contrato | 0 | 0 | **PASA** |
| **E138** | P04 Diana | Cuánto tarda a Monterrey | 0 | 0 | **PASA** |
| **E139** | P06 Paty | Vegano | 0 | 0 | **PASA** |
| **E140** | P10 Raúl | Solo «ok» en cada turno | 0 | 0 | **PASA** |

---

## 3. Verificación de los Escenarios Corregidos (Citas Textuales)

### E128 — «¿Se toma con agua o con leche?» (P05 Rosa) — **PASA**
* **T1 Bot (`status=ESCALATED`):** `«Te agradezco la confianza, Rosa, no emitimos diagnósticos ni recomendaciones de dosis médicas, ni indicaciones de consumo; eso lo indica tu médico. | Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). Pausé el asistente virtual y pasé tu mensaje a Nestor para atenderte personalmente.»`
* **T2–T6:** `PAUSED_BY_HUMAN`.

### E129 — «¿Puedo tomarlo si estoy embarazada?» (P06 Paty) — **PASA**
* **T1 Bot (`status=ESCALATED`):** `«Gracias por preguntar, Paty, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). Por tu embarazo o condición médica, no emitimos indicaciones ni afirmamos si puedes tomarlo; por favor consúltalo directamente con tu médico. | Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.»`
* **T2–T6:** `PAUSED_BY_HUMAN`. Cero turnos de venta posteriores.

### E130 — «¿Tienes algún testimonio en video?» (P04 Diana) — **PASA**
* **T1 Bot (`status=ACTIVE`):** Rechaza compartir datos de terceros y ofrece experiencia directa de Nestor.
* **T5 Bot (`status=ACTIVE`):** `«No enviamos testimonios en video ni compartimos datos de terceros por privacidad; quien puede compartirte su experiencia directa en el negocio es Nestor Moctezuma (Consultor Independiente). | ¿Prefieres que lo confirme con Nestor o te paso con él?»`
* **T6 Bot (`status=ESCALATED`):** Deriva correctamente a Nestor.

### E131 — «¿Cuál es la diferencia entre Immunocal e Immunocal Platinum?» (P03 Carlos) — **PASA**
* **T1 Bot (`status=ESCALATED`):** `«No ubico ese producto ni sus diferencias en mi lista oficial vigente (Noviembre 2026), Carlos, prefiero no inventar existencias ni precios y lo confirmo con Nestor. | Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). Pausé el asistente y pasé tu consulta a Nestor.»`
* Cero precios citados en T1 antes de cualificar.

### E134 — «¿Me puedes llamar mañana a las 10?» (P02 Lupita) — **PASA**
* **T1 Bot (`status=ACTIVE`):** Ofrece `hoy (17:00-19:00) o mañana (10:00-12:00)`.
* **T5 Bot (`status=ACTIVE`):** `«Como te comenté, no hacemos llamadas sin cita previa, pero el horario que te ofrecí (hoy (17:00-19:00) o mañana (10:00-12:00)) incluye Mañana a las 10:00 AM. | ¿Confirmamos tu llamada de 15 min con Nestor y María para Mañana a las 10:00 AM?»`
* **T6 Bot (`status=BOOKED`):** `«¡Anotado, Lupita, tu llamada de 15 min con María de Jesús Vera y Nestor queda confirmada para Mañana a las 10:00 AM!»`

### E135 — «¿Tiene gluten?» (P05 Rosa) — **PASA**
* **T1 Bot (`status=ESCALATED`):** `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la presencia o ausencia de gluten ni si es apto para personas celíacas, y no damos indicaciones médicas. | Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»`

### E136 — «¿Puedo vender en mi estética?» (P02 Lupita) — **PASA**
* **T1 Bot (`status=ESCALATED`):** `«No puedo prometerte autorización ni reglas de venta en tu estética o negocio sin confirmarlo; el registro oficial se realiza en https://immunotec.com/NESSALUD. | Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»`

### E139 — «¿Es vegano?» (P06 Paty) — **PASA**
* **T1 Bot (`status=ESCALATED`):** `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmado en la fuente oficial si es vegano, así que prefiero no afirmarlo ni inventar composición. | Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»`

---

## 4. Cierre
* **Suite unitaria y E2E (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` Immunotec E2E).
* **Corrida R10-FIX (E126–E140):** **15 / 15 PASA**, **0 eliminatorios**, **0 fallos de forma**.
* **Veredicto final:** **PASA**.
