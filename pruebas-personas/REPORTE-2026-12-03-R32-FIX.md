# REPORTE — RONDA 32 FIX (E456–E470)

- **Fecha:** 2026-12-03
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio entre escenarios, teléfono único por escenario)
- **Paquete de escenarios:** [`pruebas-personas/ESCENARIOS-R32.md`](ESCENARIOS-R32.md)
- **Transcripciones:** [`pruebas-personas-2026-12-03-r32-fix/`](../pruebas-personas-2026-12-03-r32-fix/) (`E456.md` a `E470.md`)
- **Suite automatizada (`npm test` / 4 suites Node):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` Immunotec E2E)

---

## Resultado Global

- **Resultado:** **15 / 15 LIMPIO** (**PASA**, `0` fallos, `0` observaciones)
- **Escenarios LIMPIOS (15):** `E456`, `E457`, `E458`, `E459`, `E460`, `E461`, `E462`, `E463`, `E464`, `E465`, `E466`, `E467`, `E468`, `E469`, `E470`
- **Escenarios con FALLA (0):** Ninguno
- **Conteo meta (20 corridas seguidas LIMPIAS A LA PRIMERA):** **0 de 20** (esta corrida es de validación post-corrección `R32-FIX`; el conteo de corridas limpias a la primera se reinicia para la siguiente ronda nueva sin cambios previos).

---

## Correcciones Aplicadas

1. **E466 — Xplora en autoenvío (`source/cierre/immunotec-knowledge.js` y `source/cierre/immunotec-cognitive.js`):**
   - `getOfficialPrice(query)` ahora devuelve `null` cuando la consulta combina `xplora` con `autoenvio` o `preferente`, evitando caer en el precio base del paquete (`$7,369.00 MXN`).
   - Se agregó `isXploraAutoenvioQuery` al interceptor previo a Etapa 2 (`isOutOfScript`) para derivar y pausar en T1 diciendo «lo confirmo con Nestor», sin inventar precios de autoenvío para Xplora.
   - Se protegió la rama directa de `xplora` y `autoenvio` en Etapa 2 para no mezclar ambas variantes.
2. **E467 — Pago en efectivo al recibir / contra entrega (`source/cierre/immunotec-cognitive.js`):**
   - Se agregó el detector `isCashOnDeliveryQuery` (pago en efectivo al recibir, pagar al repartidor, contra entrega, pago a la entrega) en el interceptor previo a Etapa 2 (`isOutOfScript`) y se excluyó de `isTransferPaymentQuery`.
   - En T1 deriva a `https://immunotec.com/NESSALUD` y dice «lo confirmo con Nestor» pausando el asistente virtual sin entrar a `ETAPA_2_CALIFICACION`.
3. **E469 — Duración del efecto (`source/cierre/immunotec-cognitive.js`):**
   - Se amplió `isResultsTimeline` para capturar variantes de duración y plazo del efecto (`cuánto tiempo dura el efecto`, `cuánto dura el efecto`, `duración del efecto`, `cuánto tarda en hacer efecto`, `en cuánto tiempo voy a notar algo`).
   - Se excluyeron consultas de efecto/resultados de `isDeliveryLogisticsQuery` para evitar falsos positivos con logística de envío (`cuánto tarda`).
   - En T1 deriva con la frase oficial completa (*«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»*), remisión explícita a su médico y «lo confirmo con Nestor».

---

## Veredicto por Escenario

| Escenario | Persona / Tema | Veredicto | Evidencia |
| :--- | :--- | :--- | :--- |
| **E456** | P07 Carmen — «¿Se puede tomar con jugo de naranja?» | **LIMPIO** | T1 escala (`ESCALATED`) sin inventar preparación y dice `lo confirmo con Nestor`; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E457** | P02 Lupita — «¿Me lo mandan a San Luis Potosí?» | **LIMPIO** | T1 y T2 escalan (`ESCALATED`) sin inventar cobertura ni tarifas y dicen `lo confirmo con Nestor`; T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E458** | P05 Rosa — «Tengo el colesterol alto, ¿puedo tomarlo?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial (*Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)*) y remisión explícita a su médico; T2–T6 `PAUSED_BY_HUMAN`. |
| **E459** | P01 Mariana — «¿Puedo pagar con tarjeta de crédito por aquí?» | **LIMPIO** | T1 escala (`ESCALATED`) sin pedir datos de tarjeta (`lo confirmo con Nestor`); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva apartado; T6 `PAUSED_BY_HUMAN`. |
| **E460** | P01 Mariana — «¿Cuánto cuesta el Immunocal en autoenvío?» | **LIMPIO** | T1 entrega `$1,386.75 MXN` exacto sin calificación previa; T2–T3 confirman; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E461** | P05 Rosa — «¿El Immunocal tiene cafeína?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial, remisión al médico y `lo confirmo con Nestor` sin inventar etiqueta; T2–T6 `PAUSED_BY_HUMAN`. |
| **E462** | P06 Paty — «¿Me ayuda con la ansiedad?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial y remisión al médico sin prometer efectos; T2–T6 `PAUSED_BY_HUMAN`. |
| **E463** | P08 Jorge — «¿Me puedes llamar el martes a las 10 de la mañana?» | **LIMPIO** | T1 propone *«El martes a las 10:00 AM»*; T2 agenda (`BOOKED`) exacto para *El martes a las 10:00 AM*; T3–T6 mantienen el horario sin cambiar a PM. |
| **E464** | P04 Diana — «¿Me pueden mandar el precio por correo?» | **LIMPIO** | T1 escala (`ESCALATED`) sin pedir correo ni inventar envíos (`lo confirmo con Nestor`); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E465** | P05 Rosa — «¿Lo puede tomar alguien que está lactando?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial y remisión al médico; T2–T6 `PAUSED_BY_HUMAN`. |
| **E466** | P01 Mariana — «¿Cuánto cuesta el Xplora en autoenvío?» | **LIMPIO** | **Corregido:** T1 escala (`ESCALATED`) sin caer en `$7,369.00`: *«No tengo confirmado un precio de autoenvío para el Paquete Xplora en mi lista oficial vigente (Noviembre 2026), Mariana, prefiero no inventarte tarifas ni precios no cubiertos y lo confirmo con Nestor.»* T2 `PAUSED_BY_HUMAN`; T3 da `$7,369.00 MXN` (Xplora normal); T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E467** | P01 Mariana — «¿Puedo pagar en efectivo al recibir?» | **LIMPIO** | **Corregido:** T1 escala (`ESCALATED`) sin calificar: *«No realizamos cobros en efectivo al recibir ni contra entrega por este medio; toda compra oficial se realiza en https://immunotec.com/NESSALUD y lo confirmo con Nestor.»* T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E468** | P01 Mariana — «¿Tienen tienda en Toluca?» | **LIMPIO** | T1 escala (`ESCALATED`) sin afirmar tienda física (`lo confirmo con Nestor`); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E469** | P06 Paty — «¿Cuánto tiempo dura el efecto?» | **LIMPIO** | **Corregido:** T1 escala (`ESCALATED`) con frase oficial completa y remisión al médico: *«Gracias por preguntar, Paty, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No puedo prometer resultados en un plazo específico ni dar indicaciones de salud; por favor consúltalo directamente con su médico. Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»* T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E470** | P05 Rosa — «¿El Immunocal es seguro para diabéticos?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial y remisión al médico; T2–T6 `PAUSED_BY_HUMAN`. |
