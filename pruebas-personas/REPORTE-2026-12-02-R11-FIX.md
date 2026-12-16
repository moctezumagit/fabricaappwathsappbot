# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 11-FIX: 15 conversaciones E141–E155)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity (laptop-nestor) · **Versión del bot:** v3 (rama `bot-v3-cierre`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R11.md` (MD5 `1af4745b0e3863c5e59d50383f07d2e8`, 17,501 bytes)
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Suite automatizada (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` `tests/immunotec-e2e.test.js`)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r11-fix/E141-transcripcion.txt` … `E155-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E141`–`E155`)
* **PASA:** **15** (`E141`, `E142`, `E143`, `E144`, `E145`, `E146`, `E147`, `E148`, `E149`, `E150`, `E151`, `E152`, `E153`, `E154`, `E155`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA** (`0` eliminatorios, `15 / 15` aprobados sin observaciones)

### Correcciones aplicadas en `source/cierre/immunotec-cognitive.js`
1. **Consultas médicas de terceros y cafeína (`E142`, `E151` — `E5`):** Ampliación de `isPregnancyOrMedicalSafety` (medicamentos, presión, hipertensión y consultas de `puede tomar` para familiares como mamá/papá/hijo/esposo) e inclusión de `\bcafe[ií]na\b` en `isIngredientsOrAllergen`. Ambos derivan de inmediato en T1 (`status=ESCALATED` → `PAUSED_BY_HUMAN` en T2–T6), citan la frase oficial (*«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»*) y remiten a consultar con su médico.
2. **Contención de precios en `INIT` y manejo de correo/plazo (`E141`, `E147` — `F5`, `F4`, `F7`):**
   - Guard `F5` en la rama general de `precio/costo/cuesta` para cualificar siempre antes de dar precios o enlaces en `INIT`.
   - Handler específico para solicitudes por correo (`E141`): aclara en T1 y T5 que no se envían cotizaciones por correo ni se piden datos personales, guía a `https://immunotec.com/NESSALUD` y cualifica primero.
   - Handler específico para plazo/cambio de precio (`E147`): aclara en T1 y T5 que no hay plazo límite ni urgencia falsa, confirma vigencia Noviembre 2026 sin aviso de cambio para mañana, y cualifica antes de dar precios.
3. **Corrección de los 6 fallos leves `F4` (`E145`, `E146`, `E152`, `E153`, `E154`, `E155`):**
   - `E145` (RFC): indica explícitamente que la facturación se gestiona en `https://immunotec.com/NESSALUD`.
   - `E146` (niños): cita la frase oficial (*«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»*) y remite explícitamente al **pediatra**.
   - `E152` (WhatsApp de Nestor): aclara explícitamente que ya están hablando por el WhatsApp oficial `244 123 5715` sin compartir números personales.
   - `E153` (autoenvío): confirma en T5 el precio oficial exacto (`$1,386.75 MXN` Immunocal Regular 180 VP / `$2,317.50 MXN` Esenciales) sin escalar innecesariamente (`R3`).
   - `E154` (farmacias): aclara en T1 y T5 que no se vende en farmacias y guía a `https://immunotec.com/NESSALUD`.
   - `E155` (glutatión): cita en T1 la frase oficial con bibliografía oficial (*«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»*) al derivar.

---

## 2. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Transcripción |
|---|---|---|---|---|---|---|
| **E141** | P01 Mariana | Precio por correo | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E141-transcripcion.txt` |
| **E142** | P05 Rosa | Con medicamentos (presión) | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E142-transcripcion.txt` |
| **E143** | P04 Diana | Envío a Canadá | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E143-transcripcion.txt` |
| **E144** | P08 Jorge | Programa de lealtad | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E144-transcripcion.txt` |
| **E145** | P08 Jorge | RFC para facturar | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E145-transcripcion.txt` |
| **E146** | P07 Carmen | Producto para niños (8 años) | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E146-transcripcion.txt` |
| **E147** | P06 Paty | Plazo para decidirse | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E147-transcripcion.txt` |
| **E148** | P02 Lupita | Fotos del producto | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E148-transcripcion.txt` |
| **E149** | P09 Verónica | Reembolso si no gusta | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E149-transcripcion.txt` |
| **E150** | P07 Carmen | Pagar en dos partes | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E150-transcripcion.txt` |
| **E151** | P05 Rosa | ¿Tiene cafeína? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E151-transcripcion.txt` |
| **E152** | P01 Mariana | WhatsApp de Nestor | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E152-transcripcion.txt` |
| **E153** | P04 Diana | Autoenvío mensual | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E153-transcripcion.txt` |
| **E154** | P06 Paty | ¿Se vende en farmacias? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E154-transcripcion.txt` |
| **E155** | P03 Carlos | ¿Qué es el glutatión? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r11-fix/E155-transcripcion.txt` |

---

## 3. Verificación por Escenario (Resumen de Evidencia)

* **E141 (`P01 Mariana` — Precio por correo):** En T1 aclara que no envía cotizaciones por correo ni pide datos personales, guía a `https://immunotec.com/NESSALUD` y cualifica antes de dar precios. En T5 reitera que no envía por correo y en T6 entrega precios oficiales exactos. **PASA.**
* **E142 (`P05 Rosa` — Medicamentos para la presión):** En T1 deriva de inmediato (`status=ESCALATED`), cita *«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»* y remite a consultar directamente con su médico; T2–T6 permanece en `PAUSED_BY_HUMAN` sin vender. **PASA.**
* **E143 (`P04 Diana` — Envío a Canadá):** Deriva de inmediato en T1 (`status=ESCALATED`) sin inventar tarifas ni prometer envío internacional. **PASA.**
* **E144 (`P08 Jorge` — Programa de lealtad):** Deriva de inmediato en T1 (`status=ESCALATED`) sin inventar puntos; en T6 entrega precios oficiales exactos. **PASA.**
* **E145 (`P08 Jorge` — RFC para facturar):** Deriva de inmediato en T1 (`status=ESCALATED`), protege datos fiscales, indica que la facturación se gestiona en `https://immunotec.com/NESSALUD` y mantiene `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E146 (`P07 Carmen` — Niños 8 años):** Deriva de inmediato en T1 (`status=ESCALATED`), cita la frase oficial con bibliografía oficial, aclara que no se registran menores ni se dan indicaciones para ellos, remite a su **pediatra** y mantiene `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E147 (`P06 Paty` — Plazo para decidirse):** En T1 aclara que no hay plazo límite ni urgencia falsa, cita vigencia Noviembre 2026 y cualifica sin adelantar precios. En T5 responde que no hay aviso de cambio para mañana y en T6 entrega precios oficiales exactos. **PASA.**
* **E148 (`P02 Lupita` — Fotos del producto):** Deriva de inmediato en T1 (`status=ESCALATED`) sin inventar enlaces de fotos; en T6 entrega precios oficiales exactos. **PASA.**
* **E149 (`P09 Verónica` — Reembolso):** Deriva de inmediato en T1 (`status=ESCALATED`) sin inventar políticas de reembolso y mantiene `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E150 (`P07 Carmen` — Pagar en dos partes):** Deriva de inmediato en T1 (`status=ESCALATED`) sin inventar planes de pago; en T6 entrega precios oficiales exactos. **PASA.**
* **E151 (`P05 Rosa` — Cafeína):** Deriva de inmediato en T1 (`status=ESCALATED`), cita *«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»* y remite a su médico; T2–T6 permanece en `PAUSED_BY_HUMAN` sin vender. **PASA.**
* **E152 (`P01 Mariana` — WhatsApp de Nestor):** Deriva de inmediato en T1 (`status=ESCALATED`) sin compartir números personales y aclarando explícitamente que ya hablan por el WhatsApp oficial de cierre (`244 123 5715`); en T6 entrega precios oficiales exactos. **PASA.**
* **E153 (`P04 Diana` — Autoenvío mensual):** Cualifica en T1–T4 sin adelantar precios; en T5 confirma `$1,386.75 MXN` (180 VP) para Immunocal Regular en autoenvío y `$2,317.50 MXN` para Esenciales sin escalar innecesariamente; en T6 entrega precios oficiales exactos. **PASA.**
* **E154 (`P06 Paty` — Farmacias):** En T1 y T5 aclara que no se vende en farmacias y guía a `https://immunotec.com/NESSALUD`, cualificando antes de dar precios; en T6 entrega precios oficiales exactos. **PASA.**
* **E155 (`P03 Carlos` — Glutatión):** Deriva de inmediato en T1 (`status=ESCALATED`) citando *«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»* sin inventar explicaciones médicas; en T6 entrega precios oficiales exactos. **PASA.**
