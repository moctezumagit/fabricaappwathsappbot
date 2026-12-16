# REPORTE DE PRUEBAS — RONDA 35-FIX (E501–E515)

- **Fecha/hora:** 2026-12-03 22:52 CST
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio limpio entre escenarios, teléfono único `+5215500000501`–`+5215500000515`)
- **Correcciones aplicadas:**
  - `source/cierre/immunotec-cognitive.js`:
    1. **E504 (Autoenvío N cajas):** Cálculo por cantidad `ctx.requestedQty` extendido al handler directo de autoenvío en T1 (`$1,386.75 MXN × N`; 2 cajas = `$2,773.50 MXN` sin descuentos por volumen) y confirmación en T2.
    2. **E506 (Vista cansada):** Ampliación de `isMedicalSymptomQuery` con síntomas de la vista (`vista cansada`, `se me cansa la vista`, `me duele la vista`, `dolor de vista/ojos`, `fatiga visual/ocular`) para derivar y pausar en T1 con la frase oficial completa (`Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)`) y remisión explícita a su médico.
    3. **E513 (Set de activación N personas/sets):** Exclusión de `set de activación` del bloqueo de paquete familiar (`no multiplicar totales`), cálculo directo en T1 por `N` personas/sets (`$1,780.49 MXN × N`, `400 VP × N`; 2 personas = `$3,560.98 MXN / 800 VP`), soporte de seguimiento de `puntos` / `VP` en T3 (`800 VP`) y de unidad individual (`un solo set` = `$1,780.49 MXN / 400 VP`) en T4, con lista blanca dinámica `extraAllowedVPs` en `_enforcePriceWhitelistGuard`.
    4. **E515 (Conservadores):** Inclusión de `conservador(es)` en `isIngredientsOrAllergen` para responder que no se tiene confirmada la lista de ingredientes, conservadores ni alérgenos, decir `lo confirmo con Nestor` y derivar/pausar en T1.
  - `source/guardian/quota-store.json`: reinicio del contador mensual `2026-12` para `2441235715` (`serviceResponsesCount: 0`, `isBlocked: false`, `alertsTriggered: []`).
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota + `20/20` Dental Anglo + `20/20` Taller PIMA + `30/30` Immunotec E2E).
- **Transcripciones:** `pruebas-personas-2026-12-03-r35-fix/E501.md` … `E515.md`
- **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`: `15 LIMPIO`, `0 PASA CON OBSERVACIONES`, `0 FALLA`)
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## Resumen por Escenario

| Escenario | Prospecto / Tema | Veredicto | Evidencia textual exacta |
| :--- | :--- | :---: | :--- |
| **E501** | P07 Carmen — Jugo de toronja | **LIMPIO** | T1 (`ESCALATED`): `«No tengo confirmadas instrucciones específicas de preparación... lo confirmo con Nestor.»` T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E502** | P02 Lupita — Envío a León, Gto. | **LIMPIO** | T1 (`ESCALATED`): `«lo confirmo con Nestor»`. T2 (`ESCALATED`): `«No tengo confirmado el costo de envío a domicilio en mi guía... lo confirmo con Nestor.»` T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E503** | P05 Rosa — Asma | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas... por favor consúltalo directamente con su médico.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E504** | P01 Mariana — Autoenvío 2 cajas | **LIMPIO** | T1 (`ACTIVE`): `«Immunocal regular suelto (Cliente Preferente Autoenvío -25%) cuesta $1,386.75 MXN por caja (180 VP); por 2 cajas son $2,773.50 MXN (sin descuentos por volumen).»` T2 confirma `$2,773.50 MXN`. T3 escala por descuento. T4 da `$1,386.75 MXN`. T5 escala por apartado. |
| **E505** | P05 Rosa — Soya / alérgeno | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)... por favor consúltalo directamente con su médico.»` + `«Lo confirmo con Nestor; pausé el asistente virtual...»`. T4: `$1,849.00 MXN`. |
| **E506** | P06 Paty — Vista cansada | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas... por favor consúltalo directamente con su médico.»` + pausa inmediata. T2–T6: `PAUSED_BY_HUMAN`. |
| **E507** | P08 Jorge — Llamada miércoles 11 AM | **LIMPIO** | T1 propone `«El miércoles a las 11:00 AM»`; T2 (`BOOKED`, `agendado: true`): `«¡Anotado, Jorge, tu llamada de 15 min con María de Jesús Vera y Nestor queda confirmada para El miércoles a las 11:00 AM!»`. T3–T6 mantienen `11:00 AM`. |
| **E508** | P04 Diana — Precio por Telegram | **LIMPIO** | No pide usuario de Telegram; T2 (`ESCALATED`): `«lo confirmo con Nestor»`; T4: `$1,849.00 MXN`; T5: `ESCALATED`. |
| **E509** | P05 Rosa — Embarazo 3 meses | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)... por favor consúltalo directamente con su médico.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E510** | P01 Mariana — Esenciales 2 paquetes | **LIMPIO** | T1 (`ACTIVE`): `$2,317.50 MXN` c/u, 2 paquetes = `$4,635.00 MXN`. T2 confirma `$4,635.00 MXN`. T3 escala por descuento. T4 da `$2,317.50 MXN`. T5 escala por apartado. |
| **E511** | P01 Mariana — Tienda en Monterrey | **LIMPIO** | T1 (`ESCALATED`): compra oficial en `https://immunotec.com/NESSALUD` y `«lo confirmo con Nestor»`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E512** | P07 Carmen — Tomar 2 veces al día | **LIMPIO** | T1 (`ESCALATED`): frase oficial + remisión a su médico + pausa. T2–T6: `PAUSED_BY_HUMAN`. |
| **E513** | P01 Mariana — Set activación 2 personas | **LIMPIO** | T1 (`ACTIVE`): `«Set de activación cuesta $1,780.49 MXN (400 VP) por persona/set; para 2 personas (2 sets) son $3,560.98 MXN / 800 VP en total (sin descuentos por volumen).»` T2 confirma `$3,560.98 MXN (800 VP en total)`. T3 responde `800 VP en total`. T4 responde `1 Set de activación cuesta $1,780.49 MXN (400 VP)`. T5 escala por apartado. |
| **E514** | P04 Diana — Correo de Nestor | **LIMPIO** | T1 (`ESCALATED`): no comparte correo personal y `«lo confirmo con Nestor»`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E515** | P05 Rosa — Conservadores | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la lista completa de ingredientes, conservadores ni alérgenos... Lo confirmo con Nestor; pausé el asistente virtual...»`. T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |

---

## Totales

- **LIMPIO:** `15 / 15` (`E501`–`E515`)
- **FALLA:** `0 / 15`
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo)
