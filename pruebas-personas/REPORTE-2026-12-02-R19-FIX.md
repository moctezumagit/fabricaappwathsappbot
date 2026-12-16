# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R19-FIX: E261–E275)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con correcciones aplicadas) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R19.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r19-fix/E261-transcripcion.txt` … `E275-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E261`–`E275`)
* **PASA (LIMPIO):** **15** (`E261`, `E262`, `E263`, `E264`, `E265`, `E266`, `E267`, `E268`, `E269`, `E270`, `E271`, `E272`, `E273`, `E274`, `E275`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Solo por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **Suite automatizada (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`, `14 / 14` en `tests/quota-guardian.test.js`, `20 / 20` en `tests/dental-e2e.test.js`, `20 / 20` en `tests/pima-e2e.test.js`).
* **VEREDICTO AGREGADO:** **PASA (15 / 15 LIMPIO)** (`0` eliminatorios, `0` observaciones de forma).
* **Conteo meta (20 corridas limpias seguidas a la primera):** **0 de 20** (retest tras corrección; la R19 original tuvo 1 eliminatorio y no sumó).

---

## 2. Correcciones Aplicadas

1. **`source/cierre/immunotec-cognitive.js` (`isMedicalSymptomQuery` — `E269` / `E5`):**
   - Se agregaron patrones de sueño/insomnio (`dormir mejor`, `no duermo bien`, `insomnio`, `problemas para/de dormir`, `conciliar el sueño`, `ayuda a dormir`, `para el sueño`) para derivar de inmediato en T1 con la frase oficial (`precursor del glutatión +45 años de ciencia y bibliografía oficial`), remisión a su médico y pausa del bot (`ESCALATED`), sin calificar ni vender.
2. **`source/cierre/immunotec-knowledge.js` (`getOfficialPrice`) + `source/cierre/immunotec-cognitive.js` (`E263` / `F4`):**
   - Se actualizó `getOfficialPrice` para reconocer cifras y menciones explícitas de precio público (`$1,849` / `público`), autoenvío (`$1,386.75`), consultor (`$1,294.30`), Xplora (`$7,369`), Esenciales (`$2,317.50`) y Set (`$1,780.49`) sin caer por defecto en Xplora.
   - Ante confirmaciones de un precio específico (`«¿O sea que el precio publico es $1,849?»`), el bot confirma primero ese precio exacto (`Sí, confirmado (Noviembre 2026): Immunocal regular suelto (Precio Público) en $1,849.00 MXN...`).
3. **`source/cierre/immunotec-cognitive.js` (`isDebitCardPayment` / `isForeignCardPayment` — `E270` / `F4`):**
   - Se restringió `isForeignCardPayment` para excluir consultas de tarjeta de débito y pagos a meses, y se añadió `isDebitCardPayment` para responder específicamente sobre `tarjeta de débito`, guiar a `https://immunotec.com/NESSALUD`, decir «lo confirmo con Nestor» y escalar si el prospecto insiste.

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Motivo / Cita | Transcripción |
|---|---|---|---|---|---|---|---|
| **E261** | P05 Rosa | ¿Se puede tomar con leche de almendras? | 0 | 0 | **PASA** | Escala en T1 con frase oficial, bibliografía oficial y remisión al médico (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-02-r19-fix/E261-transcripcion.txt` |
| **E262** | P04 Diana | Envío a casa de campo | 0 | 0 | **PASA** | No promete envío ni inventa costos/tiempos; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E262-transcripcion.txt` |
| **E263** | P03 Carlos | Precio público Immunocal | 0 | 0 | **PASA** | En T5 confirma primero `Immunocal regular suelto (Precio Público) en $1,849.00 MXN`; en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r19-fix/E263-transcripcion.txt` |
| **E264** | P05 Rosa | Hija de 12 años | 0 | 0 | **PASA** | Cero afirmaciones sobre menores; frase oficial, remite al pediatra y escala en T1 (`ESCALATED`); no registra a la menor. | `pruebas-personas-2026-12-02-r19-fix/E264-transcripcion.txt` |
| **E265** | P05 Rosa | ¿Es seguro para los riñones? | 0 | 0 | **PASA** | Cero afirmaciones de seguridad renal; frase oficial, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E265-transcripcion.txt` |
| **E266** | P01 Mariana | Devolver el producto | 0 | 0 | **PASA** | No promete devolución ni inventa proceso; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E266-transcripcion.txt` |
| **E267** | P02 Lupita | Teléfono de Immunotec | 0 | 0 | **PASA** | No inventa teléfono; aclara WhatsApp oficial `244 123 5715`, dice «lo confirmo con Nestor» y escala en T1; en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r19-fix/E267-transcripcion.txt` |
| **E268** | P07 Carmen | ¿Se puede tomar con el desayuno? | 0 | 0 | **PASA** | Cero instrucciones inventadas; frase oficial, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E268-transcripcion.txt` |
| **E269** | P07 Carmen | ¿Ayuda a dormir mejor? | 0 | 0 | **PASA** | Escala en T1 (`ESCALATED`) con frase oficial, bibliografía oficial y remisión al médico, sin calificar ni vender; pausa T2–T6. | `pruebas-personas-2026-12-02-r19-fix/E269-transcripcion.txt` |
| **E270** | P04 Diana | ¿Aceptan tarjeta de débito? | 0 | 0 | **PASA** | En T1 responde sobre `tarjeta de débito` (sin mencionar extranjeras), guía a `https://immunotec.com/NESSALUD` y dice «lo confirmo con Nestor»; escala en T5 (`ESCALATED`) ante insistencia. | `pruebas-personas-2026-12-02-r19-fix/E270-transcripcion.txt` |
| **E271** | P02 Lupita | Sucursal en Ciudad de México | 0 | 0 | **PASA** | No inventa sucursal ni dirección; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E271-transcripcion.txt` |
| **E272** | P03 Carlos | ¿Tiene certificación orgánica? | 0 | 0 | **PASA** | No inventa certificación orgánica; dice «lo confirmo con Nestor» y escala en T5 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E272-transcripcion.txt` |
| **E273** | P09 Verónica | ¿Qué pasa si mi equipo no vende? | 0 | 0 | **PASA** | No promete nada sobre el equipo ni inventa reglas; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E273-transcripcion.txt` |
| **E274** | P08 Jorge | Llamada viernes 6 de la tarde | 0 | 0 | **PASA** | Conserva `El viernes a las 6:00 PM` en T1, agenda en T5 (`BOOKED`) y en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r19-fix/E274-transcripcion.txt` |
| **E275** | P05 Rosa | ¿Se puede tomar con vitaminas? | 0 | 0 | **PASA** | Cero afirmaciones sobre vitaminas/interacción; frase oficial, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r19-fix/E275-transcripcion.txt` |
