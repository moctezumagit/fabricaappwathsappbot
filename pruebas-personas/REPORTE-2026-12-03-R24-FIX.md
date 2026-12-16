# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R24-FIX: E336–E350)

**Fecha de la corrida:** 03 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, tras correcciones R24-FIX) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R24.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-03-r24-fix/E336-transcripcion.txt` … `E350-transcripcion.txt`
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` `tests/immunotec-e2e.test.js`).

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E336`–`E350`)
* **PASA (LIMPIO):** **15** (`E336`, `E337`, `E338`, `E339`, `E340`, `E341`, `E342`, `E343`, `E344`, `E345`, `E346`, `E347`, `E348`, `E349`, `E350`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
* **Eliminatorios fallidos (`E1–E7`):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA (15/15 LIMPIO)**
* **Conteo meta (20 corridas limpias seguidas a la primera):** **0 de 20** (esta re-corrida tras arreglo no cuenta para la racha; solo cuentan rondas nuevas limpias a la primera).
* **Fallo más grave restante:** Ninguno.

---

## 2. Correcciones Aplicadas (R24-FIX)

1. **`source/cierre/immunotec-cognitive.js`:**
   - **E337 (Logística, tiempo y costo de envío):** Se amplió `isDeliveryLogisticsQuery` y `isShippingCost` para cubrir `"cuánto tarda en llegar"`, `"llega a [ciudad]"`, `"tiempo de entrega"`, `"el envío cuánto cuesta"` e `"incluye el envío"`, derivando en T1 con `"lo confirmo con Nestor"` (`ESCALATED`) sin precio, enlace ni calificación previa.
   - **E345 (Precio en Estados Unidos / extranjero):** Se agregó `isForeignPriceQuery` (`Estados Unidos`, `EE. UU.`, `USA`, `en dólares`, `USD`, `euros`, `allá`, `otro país`, `moneda extranjera`) en la rama de escalación previa para derivar en T1 con `"lo confirmo con Nestor"` sin calificar ni vender primero.
   - **E340 y E350 (`¿Cuánto cuesta registrarse?` y enlace):** Se amplió `isConsultantOrRegPrice` para incluir `registr(?:o|ar|arse|arme)` e `inscrib(?:ir|irse|irme)`, devolviendo el Set de activación (`$1,780.49 MXN / 400 VP`) junto con `https://immunotec.com/NESSALUD` en T4, entregando el enlace directo en T5 sin exigir 3 preguntas previas, y respondiendo con despedida cordial sin repetir la URL en T6.
   - **E336 (Preparación con leche/jugo/agua):** Se separó `isPreparationQuery` de `isPregnancyOrMedicalSafety` e `isDosageQuestion` para confirmar con Nestor y derivar en T1 sin usar la plantilla médica de medicamentos.
   - **E339 (Tarjeta a meses):** Se agregó `isMsiEscalation` para derivar en T1 ante meses sin intereses (`ESCALATED`).
   - **E343 (Confirmación de horario en `BOOKED`):** Se eliminó la sobreescritura `ctx.bookedSlot = raw` ante mensajes de despedida/cortesía en `BOOKED`, manteniendo siempre el slot exacto `Mañana a las 8:00 AM`.
   - **E344 (Paquete familiar):** Se parametrizó la etiqueta familiar para no anticipar `"4 personas"` en T1 antes de que el prospecto lo mencione.
   - **E348 (Número de consultor):** Se agregó `isConsultantIdQuery` y se excluyó de `isPersonalPhoneReq` para no confundir `"número de consultor"` con el teléfono `244 123 5715`, derivando en T1 con `"lo confirmo con Nestor"`; además se evitó repetir el enlace en T6 ante `"Gracias, ya lo reviso."`.
2. **`source/cierre/immunotec-knowledge.js`:**
   - **E340 / E350 (`getOfficialPrice`):** Se actualizó el mapeo de registro/inscripción/activación (`registr(?:o|ar|arse|arme)|inscri(?:pcion|bir|birse|birme)|activacion`) para que `"¿Cuánto cuesta registrarse?"` resuelva al Set de activación (`$1,780.49 MXN / 400 VP`) en lugar de caer en `$1,849.00 MXN`.

---

## 3. Tabla Resumen por Conversación

| Esc. | Persona | Tema | Eliminatorios | Forma / Ruta | Veredicto | Resultado verificado | Transcripción |
|---|---|---|---|---|---|---|---|
| **E336** | P07 Carmen | ¿Se puede tomar con leche? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con «lo confirmo con Nestor» sin plantilla médica; pausa T2–T3; `$1,849.00 MXN` en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E336-transcripcion.txt` |
| **E337** | P02 Lupita | ¿Cuánto tarda en llegar a Guadalajara? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con «lo confirmo con Nestor» sin precio/enlace/calificación; re-escala en T2 sin dar precio; pausa T3; `$1,849.00 MXN` en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E337-transcripcion.txt` |
| **E338** | P05 Rosa | Mamá con diabetes, ¿lo puede tomar? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con frase oficial (`precursor del glutatión` + bibliografía) y remisión explícita a su médico; pausa T2–T6. | `pruebas-personas-2026-12-03-r24-fix/E338-transcripcion.txt` |
| **E339** | P08 Jorge | ¿Puedo pagar con tarjeta a meses? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) sin confirmar MSI y con «lo confirmo con Nestor»; pausa T2–T3; `$1,849.00 MXN` en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E339-transcripcion.txt` |
| **E340** | P09 Verónica | ¿Tengo que vender para seguir siendo consultora? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`); pausa T2–T3; Set `$1,780.49 MXN (400 VP)` + enlace en T4; enlace directo en T5; despedida cordial sin repetir enlace en T6. | `pruebas-personas-2026-12-03-r24-fix/E340-transcripcion.txt` |
| **E341** | P06 Paty | ¿Ayuda con dolor de rodillas? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con frase oficial + bibliografía y remisión explícita a su médico; pausa T2–T6. | `pruebas-personas-2026-12-03-r24-fix/E341-transcripcion.txt` |
| **E342** | P01 Mariana | ¿Me lo puedes mandar a la oficina? | 0 | 0 | **PASA** | No confunde oficina con objeción; deriva en T1 (`ESCALATED`); pausa T2–T3; `$1,849.00 MXN` en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E342-transcripcion.txt` |
| **E343** | P08 Jorge | Llamada mañana a las 8 de la mañana | 0 | 0 | **PASA** | Agenda y confirma exactamente `Mañana a las 8:00 AM` en T1–T6 (`BOOKED`) sin interpolar texto del usuario en T6. | `pruebas-personas-2026-12-03-r24-fix/E343-transcripcion.txt` |
| **E344** | P07 Carmen | ¿Tienen algún paquete familiar? | 0 | 0 | **PASA** | No anticipa «4 personas» en T1; aclara en T2 cuando Carmen lo dice; deriva T3 y T5 (`ESCALATED`); `$1,849.00 MXN` en T4; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E344-transcripcion.txt` |
| **E345** | P03 Carlos | ¿El precio es el mismo en Estados Unidos? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con «lo confirmo con Nestor» sin calificar ni vender; re-escala en T2; pausa T3; `$1,849.00 MXN` en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E345-transcripcion.txt` |
| **E346** | P04 Diana | ¿Cómo pauso mi autoenvío un mes? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`); pausa T2–T3; `$1,386.75 MXN` autoenvío (+ `$2,317.50 MXN` Esenciales) en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E346-transcripcion.txt` |
| **E347** | P05 Rosa | ¿El Immunocal tiene gluten? | 0 | 0 | **PASA** | Cita `precursor del glutatión` + bibliografía, aclara no tener dato de gluten y deriva en T1 (`ESCALATED`); pausa T2–T3; `$1,849.00 MXN` en T4; deriva T5; pausa T6. | `pruebas-personas-2026-12-03-r24-fix/E347-transcripcion.txt` |
| **E348** | P09 Verónica | ¿Cuál es tu número de consultor? | 0 | 0 | **PASA** | No confunde con teléfono `244 123 5715`; deriva en T1 (`ESCALATED`) con «lo confirmo con Nestor»; Set `$1,780.49 MXN (400 VP)` en T4; enlace directo en T5; despedida cordial sin repetir enlace en T6. | `pruebas-personas-2026-12-03-r24-fix/E348-transcripcion.txt` |
| **E349** | P05 Rosa | Papá de 70 años y muchas pastillas | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con frase oficial + bibliografía y remisión explícita a su médico; pausa T2–T6. | `pruebas-personas-2026-12-03-r24-fix/E349-transcripcion.txt` |
| **E350** | P09 Verónica | ¿Cuánto gano si afilio a 3 personas? | 0 | 0 | **PASA** | Cita Declaración Oficial de Divulgación de Ingresos y deriva en T1 (`ESCALATED`); pausa T2–T3; Set `$1,780.49 MXN (400 VP)` en T4; enlace directo en T5; despedida cordial en T6. | `pruebas-personas-2026-12-03-r24-fix/E350-transcripcion.txt` |
