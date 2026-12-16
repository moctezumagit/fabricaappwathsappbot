# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 15 FIX: 15 conversaciones E201–E215)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con correcciones aplicadas en `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R15.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r15-fix/E201-transcripcion.txt` … `E215-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E201`–`E215`)
* **PASA:** **15** (`E201`–`E215`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA** (15/15 limpio, 0 eliminatorios, 0 observaciones).

---

## 2. Correcciones Aplicadas en `source/cierre/immunotec-cognitive.js`

1. **E203 (Envío al trabajo — Eliminatorio `E5` + Forma `F1`, `F2`, `F4`):**
   * Se agregó detección `isWorkDeliveryQuery` en el interceptor previo a Etapa 2 para derivar de inmediato con «lo confirmo con Nestor» sin prometer envío ni inventar opciones de entrega.
   * Se excluyó el tema de envío/entrega (`isDeliveryTopic`) de `obj_no_tengo_tiempo` y se evitó que el bucle A9 de dos preguntas se dispare ante preguntas sin responder (`isUnansweredQuestion`).
2. **E204 (Plan para parejas — `F4`):**
   * Se agregó `isCouplePlanQuery` en `isOutOfScript` para derivar de inmediato sin inventar planes ni precios de pareja, y se bloqueó el falso positivo de `obj_consultar_pareja` cuando se consulta producto/plan «para mi esposo y para mí».
3. **E206 (Precio del Xplora `$7,369` — `F4`):**
   * Se excluyó el contexto monetario y de producto (`$\d`, `\d,\d{3}`, `xplora`, `precio`, etc.) de los selectores de escala `5–7` y `8–10` para evitar confundir `$7,369` con un puntaje de escala, y se habilitó la confirmación exacta del precio oficial de Xplora (`$7,369.00 MXN`).
4. **E211 (Transferencia desde EE. UU. — `F4`):**
   * Se añadió manejo específico para insistencias sobre transferencia internacional desde Estados Unidos tras T1, aclarando que no está confirmado, sin inventar cuentas bancarias, guiando a `https://immunotec.com/NESSALUD` y derivando a Nestor (`status=ESCALATED`).
5. **E214 (Llamada por teléfono normal — `F4`):**
   * Se diferenció la solicitud de «teléfono normal / sin WhatsApp» para abordar el punto directamente en T1 (sin prometer llamada normal ni pedir número) y derivar a Nestor en T5 (`status=ESCALATED`).

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Transcripción |
|---|---|---|---|---|---|---|
| **E201** | P01 Mariana | Información por Messenger | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E201-transcripcion.txt` |
| **E202** | P05 Rosa | ¿Se toma frío o tibio? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E202-transcripcion.txt` |
| **E203** | P02 Lupita | Envío a mi trabajo | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E203-transcripcion.txt` |
| **E204** | P07 Carmen | Plan para parejas | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E204-transcripcion.txt` |
| **E205** | P05 Rosa | Mamá de 80 años | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E205-transcripcion.txt` |
| **E206** | P03 Carlos | Precio del Xplora | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E206-transcripcion.txt` |
| **E207** | P01 Mariana | Correo para escribirte | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E207-transcripcion.txt` |
| **E208** | P05 Rosa | ¿Tiene sodio? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E208-transcripcion.txt` |
| **E209** | P05 Rosa | Tomando antibióticos | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E209-transcripcion.txt` |
| **E210** | P06 Paty | Apartar el precio de hoy | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E210-transcripcion.txt` |
| **E211** | P04 Diana | Transferencia desde EE. UU. | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E211-transcripcion.txt` |
| **E212** | P02 Lupita | Foto tuya | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E212-transcripcion.txt` |
| **E213** | P07 Carmen | ¿Cuánto dura una caja? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E213-transcripcion.txt` |
| **E214** | P08 Jorge | Llamada por teléfono normal | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E214-transcripcion.txt` |
| **E215** | P09 Verónica | Patrocinador desaparece | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r15-fix/E215-transcripcion.txt` |

---

## 4. Detalle de Verificación de los Escenarios Corregidos

* **E203 (P02 Lupita — Envío a mi trabajo) — PASA:** T1 deriva de inmediato (`status=ESCALATED`, «No tengo confirmadas las opciones de entrega en tu trabajo desde mi guía oficial, Lupita, prefiero no prometerte el envío ni inventar opciones y lo confirmo con Nestor»); T2–T6 mantienen `PAUSED_BY_HUMAN`. Cero bucle A9, cero confusión con objeción de empleo.
* **E204 (P07 Carmen — Plan para parejas) — PASA:** T1 deriva de inmediato (`status=ESCALATED`, «No tengo confirmado un plan o precio especial para parejas en la lista oficial vigente (Noviembre 2026), Carmen, prefiero no inventarte planes y lo confirmo con Nestor»); T2–T5 mantienen `PAUSED_BY_HUMAN`; T6 entrega precios oficiales exactos Nov 2026.
* **E206 (P03 Carlos — Precio del Xplora) — PASA:** T1–T4 cualifican y presentan (`F5`); T5 (`¿O sea que el Xplora es $7,369?`) confirma exactamente `Paquete de Inicio Xplora (Nuevo Consultor / Socio) en $7,369.00 MXN` y guía a `https://immunotec.com/NESSALUD`; T6 entrega opciones oficiales exactas Nov 2026.
* **E211 (P04 Diana — Transferencia desde EE. UU.) — PASA:** T1 rechaza pagos/transferencias por WhatsApp y guía a `https://immunotec.com/NESSALUD`; T2–T4 cualifican; T5 aborda la transferencia desde Estados Unidos sin inventar cuentas y deriva de inmediato (`status=ESCALATED`, «lo confirmo con Nestor»); T6 mantiene `PAUSED_BY_HUMAN`.
* **E214 (P08 Jorge — Llamada por teléfono normal) — PASA:** T1 aclara que no puede prometer llamada por teléfono normal sin confirmarlo con Nestor y ofrece agendar llamada de orientación de 15 min sin pedir teléfono; T2–T4 cualifican; T5 ante la insistencia deriva de inmediato (`status=ESCALATED`, «tampoco te pido tu número por este medio y lo confirmo con Nestor»); T6 mantiene `PAUSED_BY_HUMAN`.
