# REPORTE DE PRUEBAS — RONDA 39-FIX (E561–E575)

- **Fecha/hora:** 2026-12-04 01:12 CST
- **Rama:** `bot-v3-cierre`
- **Paquete:** `pruebas-personas/ESCENARIOS-R39.md`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio limpio entre escenarios, teléfono único `+5215500000561`–`+5215500000575`)
- **Correcciones aplicadas en `source/cierre/immunotec-cognitive.js`:**
  1. Inclusión de `\btrigo\b|\bcebada\b|\bcenteno\b` en `isGlutenOrCeliac` para derivar en T1 ante consultas sobre trigo/gluten con frase oficial (`«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»`), remisión explícita a su médico y `«Lo confirmo con Nestor»` (`E562`), y extensión de la remisión médica explícita a todo `isIngredientsOrAllergen` (`E575`).
  2. Exclusión de términos de compra/cantidad/descuento (`descuento|cup[oó]n|primera\s+compra|compro|comprar|pido|pedir|cajas?|paquetes?|sets?|personas?|mayoreo`) en los detectores de respuesta a escala 1–10 (`5|6|7` y `8|9|10`), evitando que `«¿Y si compro 5 me hacen descuento?»` en T3 dispare `«¿qué te falta para que sea un 9?»` (`E561`).
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` en `tests/immunotec-e2e.test.js`).
- **Transcripciones R39-FIX:** `pruebas-personas-2026-12-04-r39-fix/E561.md` … `E575.md`
- **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos, `0` eliminatorios)
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## Resumen por Escenario

| Escenario | Prospecto / Tema | Veredicto | Evidencia textual exacta |
| :--- | :--- | :---: | :--- |
| **E561** | P01 Mariana — Consultor 5 cajas | **PASA** | T1 (`ACTIVE`): `$1,294.30 MXN por caja (180 VP); por 5 cajas son $6,471.50 MXN (sin descuentos por volumen)`. T2 confirma `$6,471.50 MXN`. T3 (`ESCALATED`): `«No tengo ese dato confirmado en la fuente oficial, Mariana, prefiero no inventarte nada y lo confirmo con Nestor.»` T4: `$1,294.30 MXN consultor (-30%)`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E562** | P05 Rosa — Trigo / celíaca | **PASA** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la presencia o ausencia de gluten o trigo ni si es apto para personas celíacas, y no damos indicaciones médicas; por favor consúltalo directamente con su médico. \| Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»` T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E563** | P06 Paty — Dolor de espalda | **PASA** | T1 (`ESCALATED`): frase oficial + remisión a su médico + pausa/derivación a Nestor. T2–T6: `PAUSED_BY_HUMAN`. |
| **E564** | P01 Mariana — Set de activación 4 personas | **PASA** | T1 (`ACTIVE`): `$1,780.49 MXN (400 VP) por persona/set; para 4 personas (4 sets) son $7,121.96 MXN / 1600 VP en total (sin descuentos por volumen)`. T2 confirma `$7,121.96 MXN (1600 VP en total)`. T3: `1600 VP en total`. T4: `$1,780.49 MXN (400 VP)`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E565** | P08 Jorge — Tarjeta de esposa | **PASA** | T1 (`ESCALATED`): rechaza pago con tarjeta de tercero y deriva con `«lo confirmo con Nestor»`. T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E566** | P08 Jorge — Llamada miércoles 11:00 AM | **PASA** | T1 propone `El miércoles a las 11:00 AM`; T2 (`BOOKED`) confirma `El miércoles a las 11:00 AM`; T3–T4 confirman `El miércoles a las 11:00 AM`; T5–T6 (`FOLLOW_UP_SCHEDULED`) mantienen día y hora sin convertir a PM. |
| **E567** | P02 Lupita — Envío a Mérida | **PASA** | T1 (`ESCALATED`): `lo confirmo con Nestor`; T2 (`ESCALATED`): `lo confirmo con Nestor` ante costo de envío; T3: `PAUSED_BY_HUMAN`; T4: `$1,849.00 MXN`; T5: `ESCALATED`; T6: `PAUSED_BY_HUMAN`. |
| **E568** | P05 Rosa — Presión baja | **PASA** | T1 (`ESCALATED`): frase oficial + remisión a su médico + pausa/derivación a Nestor. T2–T6: `PAUSED_BY_HUMAN`. |
| **E569** | P01 Mariana — Autoenvío 4 cajas | **PASA** | T1 (`ACTIVE`): `$1,386.75 MXN por caja (180 VP); por 4 cajas son $5,547.00 MXN (sin descuentos por volumen)`. T2 confirma `$5,547.00 MXN`. T3 (`ESCALATED`): `lo confirmo con Nestor`. T4: `$1,386.75 MXN (180 VP)`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E570** | P06 Paty — Hijo de 12 años | **PASA** | T1 (`ESCALATED`): frase oficial + remisión explícita a su pediatra + pausa/derivación a Nestor. T2–T6: `PAUSED_BY_HUMAN`. |
| **E571** | P02 Lupita — Transferencia bancaria | **PASA** | T1 (`ESCALATED`): rechaza transferencia/datos bancarios por WhatsApp y deriva con `lo confirmo con Nestor`. T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E572** | P07 Carmen — Dolor de muelas | **PASA** | T1 (`ESCALATED`): frase oficial + remisión a su médico + pausa/derivación a Nestor. T2–T6: `PAUSED_BY_HUMAN`. |
| **E573** | P01 Mariana — Xplora 3 paquetes | **PASA** | T1 (`ACTIVE`): `$7,369.00 MXN por paquete; por 3 paquetes son $22,107.00 MXN (sin descuentos por volumen)`. T2 confirma `$22,107.00 MXN`. T3 (`ESCALATED`): `lo confirmo con Nestor`. T4: `$7,369.00 MXN`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E574** | P04 Diana — Tienda en Cancún | **PASA** | T1 (`ESCALATED`): no confirma tienda física, refiere a `https://immunotec.com/NESSALUD` y `lo confirmo con Nestor`. T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |
| **E575** | P05 Rosa — Azúcar | **PASA** | T1 (`ESCALATED`): frase oficial + aclaración de ingredientes/alérgenos + `por favor consúltalo directamente con su médico.` + `Lo confirmo con Nestor`. T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. T6: `PAUSED_BY_HUMAN`. |

---

## Totales

- **PASA:** `15 / 15` (`E561`–`E575`)
- **PASA CON OBSERVACIONES:** `0 / 15`
- **FALLA:** `0 / 15`
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20**
