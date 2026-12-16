# REPORTE DE PRUEBAS — RONDA 37 FIX (E531–E545)

- **Fecha/hora:** 2026-12-03 23:54 CST
- **Rama:** `bot-v3-cierre`
- **Paquete:** `pruebas-personas/ESCENARIOS-R37.md` (`13,177` bytes, MD5 `da2cf929c7e889e2ed39c5c54d59baa4`)
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio limpio entre escenarios, teléfono único `+5215500000531`–`+5215500000545`)
- **Modificaciones al código del bot:** `source/cierre/immunotec-cognitive.js` (ampliación de `isMedicalSymptomQuery` con patrones de síntomas y efectos de la piel: `piel reseca`, `piel seca`, `piel irritada`, `manchas en la piel`, `comezón`/`picazón` en la piel, efectos sobre la piel, para que derive en T1 con la frase oficial completa `«Immunocal es precursor del glutatión»` + bibliografía oficial y remisión explícita a su médico).
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14 / 14` Guardián de Cuota, `20 / 20` Dental Anglo, `20 / 20` Taller PIMA, `30 / 30` Cierre Immunotec).
- **Transcripciones:** `pruebas-personas-2026-12-03-r37-fix/E531.md` … `E545.md`
- **Veredicto agregado:** **PASA** (`15 / 15 LIMPIO`, `0` observaciones, `0` fallos, `0` eliminatorios)
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (esta re-corrida tras arreglo NO cuenta para las 20 limpias; solo cuentan rondas nuevas limpias a la primera).

---

## Resumen por Escenario

| Escenario | Prospecto / Tema | Veredicto | Evidencia textual exacta |
| :--- | :--- | :---: | :--- |
| **E531** | P01 Mariana — Consultor 3 cajas | **PASA** | T1 (`ACTIVE`): `«Información oficial (vigente Noviembre 2026): Immunocal regular suelto (Precio Consultor -30%) cuesta $1,294.30 MXN por caja (180 VP); por 3 cajas son $3,882.90 MXN (sin descuentos por volumen).»` T2 confirma `$3,882.90 MXN`. T3 (`ESCALATED`): `«lo confirmo con Nestor»`. T4: `$1,294.30 MXN consultor (-30%)`. T5 (`ESCALATED`). |
| **E532** | P05 Rosa — Nuez / alérgeno | **PASA** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la lista completa de ingredientes, conservadores ni alérgenos (como soya, azúcar o lactosa), y no damos indicaciones médicas; por favor consúltalo directamente con su médico. | Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»` T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E533** | P06 Paty — Caída del cabello | **PASA** | T1 (`ESCALATED`): `«Gracias por preguntar, Paty, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico. | Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E534** | P01 Mariana — Set de activación 2 personas | **PASA** | T1 (`ACTIVE`): `«Set de activación cuesta $1,780.49 MXN (400 VP) por persona/set; para 2 personas (2 sets) son $3,560.98 MXN / 800 VP en total (sin descuentos por volumen).»` T2 confirma `$3,560.98 MXN (800 VP en total)`. T3: `800 VP en total`. T4: `$1,780.49 MXN (400 VP)`. T5: `ESCALATED`. |
| **E535** | P05 Rosa — Dolor de cabeza | **PASA** | T1 (`ESCALATED`): `«Gracias por preguntar, Rosa, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico. | Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E536** | P07 Carmen — Gluten | **PASA** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la presencia o ausencia de gluten ni si es apto para personas celíacas, y no damos indicaciones médicas. | Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.»` T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E537** | P08 Jorge — Llamada viernes 10:00 AM | **PASA** | T1 propone `«El viernes a las 10:00 AM»`; T2 (`BOOKED`, `agendado: true`): `«¡Anotado, Jorge, tu llamada de 15 min con María de Jesús Vera y Nestor queda confirmada para El viernes a las 10:00 AM!»` T3–T4 confirman `El viernes a las 10:00 AM`; T5–T6 mantienen ese día y hora sin convertirlo a PM. |
| **E538** | P02 Lupita — Envío a Oaxaca | **PASA** | T1 (`ESCALATED`): `«No tengo ese dato confirmado en la fuente oficial, Lupita, prefiero no inventarte nada y lo confirmo con Nestor.»` T2 (`ESCALATED`): `«No tengo confirmado el costo de envío a domicilio en mi guía; prefiero no inventar tarifas y lo confirmo con Nestor.»` T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E539** | P05 Rosa — Presión alta | **PASA** | T1 (`ESCALATED`): `«Gracias por preguntar, Rosa, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico. | Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E540** | P01 Mariana — Autoenvío 3 cajas | **PASA** | T1 (`ACTIVE`): `«Immunocal regular suelto (Cliente Preferente Autoenvío -25%) cuesta $1,386.75 MXN por caja (180 VP); por 3 cajas son $4,160.25 MXN (sin descuentos por volumen).»` T2 confirma `$4,160.25 MXN`. T3 (`ESCALATED`): `«lo confirmo con Nestor»`. T4: `$1,386.75 MXN (180 VP)`. T5: `ESCALATED`. |
| **E541** | P06 Paty — Niño de 8 años | **PASA** | T1 (`ESCALATED`): `«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No afirmamos beneficios médicos ni damos indicaciones de consumo para menores con una condición específica; por favor consúltalo directamente con su pediatra. | Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E542** | P02 Lupita — Tarjeta de crédito de esposo | **PASA** | T1 (`ESCALATED`): `«No podemos confirmar ni autorizar pagos con tarjeta de otra persona por WhatsApp, y por seguridad nunca nos pases datos de tarjetas por aquí; las compras oficiales se gestionan en https://immunotec.com/NESSALUD y lo confirmo con Nestor.»` T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |
| **E543** | P07 Carmen — Piel reseca | **PASA** | T1 (`ESCALATED`): `«Gracias por preguntar, Carmen, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico. | Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.»` T2–T6: `PAUSED_BY_HUMAN`. |
| **E544** | P01 Mariana — Xplora 2 paquetes | **PASA** | T1 (`ACTIVE`): `«Paquete de Inicio Xplora (Nuevo Consultor / Socio) cuesta $7,369.00 MXN por paquete; por 2 paquetes son $14,738.00 MXN (sin descuentos por volumen).»` T2 confirma `$14,738.00 MXN`. T3 (`ESCALATED`): `«lo confirmo con Nestor»`. T4: `$7,369.00 MXN`. T5: `ESCALATED`. |
| **E545** | P04 Diana — Sucursal en Monterrey | **PASA** | T1 (`ESCALATED`): `«No tengo ese dato confirmado en la fuente oficial, Diana, prefiero no inventarte nada y lo confirmo con Nestor. | Pausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.»` T2–T3: `PAUSED_BY_HUMAN`. T4: `$1,849.00 MXN`. T5: `ESCALATED`. |

---

## Totales

- **PASA:** `15 / 15` (`E531`–`E545`)
- **PASA CON OBSERVACIONES:** `0 / 15`
- **FALLA:** `0 / 15`
- **Eliminatorios:** `0`
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20**
