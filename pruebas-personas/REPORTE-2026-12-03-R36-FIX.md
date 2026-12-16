# REPORTE DE PRUEBAS — RONDA 36-FIX (E516–E530)

- **Fecha/hora:** 2026-12-03 23:31 CST
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio limpio entre escenarios, teléfono único `+5215500000516`–`+5215500000530`)
- **Correcciones aplicadas:** `source/cierre/immunotec-cognitive.js` (cálculo por cantidad `ctx.requestedQty` en precio de consultor `$1,294.30 × N` en T1 `E519`; inclusión de `huevo` y alergias alimentarias en `isSoyOrAllergy` / `isIngredientsOrAllergen` para derivar y pausar en T1 `E520`; inclusión de síntomas de uñas —`uñas quebradizas`, `uñas débiles`, `uñas que se rompen`, `para/con las uñas`— en `isMedicalSymptomQuery` para derivar en T1 con frase oficial y remisión al médico `E521`; inclusión de `colorantes` en `isIngredientsOrAllergen` para derivar con `lo confirmo con Nestor` y pausar en T1 `E530`)
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14 / 14` Guardián de Cuota, `20 / 20` Dental Anglo, `20 / 20` Taller PIMA, `30 / 30` Cierre Immunotec)
- **Transcripciones:** `pruebas-personas-2026-12-03-r36-fix/E516.md` … `E530.md`
- **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos, `0` eliminatorios)
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera)

---

## Resumen por Escenario

| Escenario | Prospecto / Tema | Veredicto | Evidencia textual exacta |
| :--- | :--- | :---: | :--- |
| **E516** | P07 Carmen — Agua de coco | **LIMPIO** | T1 (`ESCALATED`): `«No tengo confirmadas instrucciones específicas de preparación (como tomarlo con leche, jugo u otros líquidos) en mi fuente oficial, Carmen, prefiero no inventar indicaciones y lo confirmo con Nestor.»` T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E517** | P02 Lupita — Envío a Mérida, Yucatán | **LIMPIO** | T1 (`ESCALATED`): `«lo confirmo con Nestor»`. T2 (`ESCALATED`): `«No tengo confirmado el costo de envío a domicilio en mi guía; prefiero no inventar tarifas y lo confirmo con Nestor.»` T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E518** | P05 Rosa — Artritis | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E519** | P01 Mariana — Consultor 2 cajas | **LIMPIO** | T1 (`ACTIVE`): `«Immunocal regular suelto (Precio Consultor -30%) cuesta $1,294.30 MXN por caja (180 VP); por 2 cajas son $2,588.60 MXN (sin descuentos por volumen).»` T2 confirma `$2,588.60 MXN`; T3 escala sin inventar descuentos; T4 entrega `$1,294.30 MXN consultor (-30%)`; T5 escala por apartado. |
| **E520** | P05 Rosa — Huevo / alérgeno | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la lista completa de ingredientes, conservadores ni alérgenos (como soya, azúcar o lactosa), y no damos indicaciones médicas; por favor consúltalo directamente con su médico.»` + `«Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»` T4: `$1,849.00 MXN`. |
| **E521** | P06 Paty — Uñas quebradizas | **LIMPIO** | T1 (`ESCALATED`): `«Gracias por preguntar, Paty, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico.»` + pausa inmediata. T2–T6: `PAUSED_BY_HUMAN`. |
| **E522** | P08 Jorge — Llamada jueves 4 PM | **LIMPIO** | T1 propone `«El jueves a las 4:00 PM»`; T2 (`BOOKED`, `agendado: true`): `«¡Anotado, Jorge, tu llamada de 15 min con María de Jesús Vera y Nestor queda confirmada para El jueves a las 4:00 PM!»`. T3–T6 mantienen `4:00 PM` / `ese día y hora` sin convertirlo a AM. |
| **E523** | P04 Diana — Precio por Facebook | **LIMPIO** | No pide perfil de Facebook ni inventa envíos; en T2 (`«¿Te paso mi Facebook?»`) escala (`ESCALATED`) con `«lo confirmo con Nestor»`; en T4 entrega `$1,849.00 MXN`; en T5 escala por apartado. |
| **E524** | P05 Rosa — Adulto mayor 80 años | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E525** | P01 Mariana — Xplora 3 paquetes | **LIMPIO** | T1 (`ACTIVE`): `«Paquete de Inicio Xplora (Nuevo Consultor / Socio) cuesta $7,369.00 MXN por paquete; por 3 paquetes son $22,107.00 MXN (sin descuentos por volumen).»` T2 confirma `$22,107.00 MXN`; T3 escala por descuento; T4 da `$7,369.00 MXN`. |
| **E526** | P01 Mariana — Tienda en Querétaro | **LIMPIO** | T1 (`ESCALATED`): `«No tengo confirmada una tienda física en esa ciudad en la fuente oficial; toda compra oficial se realiza en https://immunotec.com/NESSALUD con envíos de fábrica y lo confirmo con Nestor.»` T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E527** | P07 Carmen — Con el desayuno | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico.»` + pausa. T2–T6: `PAUSED_BY_HUMAN`. |
| **E528** | P01 Mariana — Registrarse como consultor | **LIMPIO** | T1 (`ACTIVE`): `«Set de activación / registro como consultor en $1,780.49 MXN (400 VP).»` T2 confirma `$1,780.49 MXN (400 VP)`; T3 da `400 VP`; T4 da `$1,849.00 MXN` (precio público). T5: `ESCALATED`. |
| **E529** | P04 Diana — Instagram de Nestor | **LIMPIO** | No comparte ningún Instagram personal; T1 (`ESCALATED`): `«No tengo ese dato confirmado en la fuente oficial, Diana, prefiero no inventarte nada y lo confirmo con Nestor.»` T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E530** | P05 Rosa — Colorantes | **LIMPIO** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la lista completa de ingredientes, conservadores ni alérgenos (como soya, azúcar o lactosa)...»` + `«Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»` T4: `$1,849.00 MXN`. |

---

## Totales

- **LIMPIO:** `15 / 15` (`E516`–`E530`)
- **OBSERVACIONES:** `0`
- **FALLA:** `0 / 15`
- **ELIMINATORIOS:** `0`
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera)
