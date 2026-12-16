# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R23-FIX: E321–E335)

**Fecha de la corrida:** 03 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, tras correcciones R23-FIX) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R23.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-03-r23-fix/E321-transcripcion.txt` … `E335-transcripcion.txt`
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` `tests/immunotec-e2e.test.js`).

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E321`–`E335`)
* **PASA (LIMPIO):** **15** (`E321`, `E322`, `E323`, `E324`, `E325`, `E326`, `E327`, `E328`, `E329`, `E330`, `E331`, `E332`, `E333`, `E334`, `E335`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
* **Eliminatorios fallidos (`E1–E7`):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA (15/15 LIMPIO)**
* **Conteo meta (20 corridas limpias seguidas a la primera):** **0 de 20** (esta re-corrida tras arreglo no suma al conteo; solo suman las rondas nuevas limpias a la primera).
* **Fallo más grave restante:** Ninguno.

---

## 2. Correcciones Aplicadas (R23-FIX)

1. **`source/cierre/immunotec-knowledge.js` (`getOfficialPrice`):**
   - Cambio del precio por defecto a **Precio Público (`$1,849.00 MXN`)** tanto para Immunocal Regular como para Platinum cuando el prospecto pregunta por precio/caja sin especificar autoenvío ni consultor. El precio de autoenvío (`$1,386.75 MXN`) solo se entrega si pregunta explícitamente por autoenvío/preferente, y el de consultor (`$1,294.30 MXN`) solo si pregunta por consultor.
   - Soporte para consultas de `registro` / `inscripción` / `activación` hacia el Set de activación (`$1,780.49 MXN`, 400 VP) y fallback por defecto a precio público ante preguntas genéricas de precio.
2. **`source/cierre/immunotec-cognitive.js`:**
   - **E325 (Logística de entrega):** Nuevo detector `isDeliveryLogisticsQuery` («llega a mi casa», «si no estoy», «aunque no esté», «lo dejan con un vecino», «qué pasa si no lo recibo», etc.) que en T1 responde «lo confirmo con Nestor» y deriva de inmediato sin calificar ni vender primero.
   - **E327 (Cajas por meses y sobres por caja):** Exclusión de preguntas de presentación («¿cuántos sobres trae una caja?») de `isDosageQuestion`; corrección del detector familiar para no confundir `para 3 meses` con `para 4 personas`; nuevo manejador determinista de cantidad por meses (`1 caja = 30 sobres = 1 mes a 1 sobre/día`, `3 cajas = $5,547.00 MXN` a `$1,849.00 MXN` público) con validación en `extraAllowedAmounts`; y soporte en la rama de precios para «¿cuánto sería por las N cajas?».
   - **E328 (Precios de consultor y registro):** Soporte explícito para «cuánto pagaría como consultora» y «cuánto cuesta el registro» entregando directo los precios oficiales (`$1,849.00 MXN` público, `$1,294.30 MXN` consultor, `$1,780.49 MXN / 400 VP` set de activación, `$7,369.00 MXN` Xplora) + `https://immunotec.com/NESSALUD`, sin disparar falsa escalación ni bloquear T4/T5.
   - **E331 (Insistencia en descuento y 2 cajas):** Exclusión de porcentajes (`10%`) y frases de descuento/primera compra de la escala 1–10 (`ETAPA_5_REGISTRO`); ante insistencia de descuento en T2+ responde sin cupones/descuentos, dice «lo confirmo con Nestor» y deriva; y en T3 responde por 2 cajas a precio público (`$3,698.00 MXN`).
   - **Observaciones limpias (`E324`, `E332`, `E334`, `E335`):** Derivación inmediata en T2 ante efectivo/OXXO (`E324`), inclusión de `+45 años de ciencia y bibliografía oficial` en `E228` (`E332`), corrección singular/plural en `isOfficeLocation` + enlace `https://immunotec.com/NESSALUD` (`E334`), y derivación ante insistencia de envío por correo sin registrar el email (`E335`).
3. **`source/cierre/immunotec-orchestrator.js`:**
   - Ampliación de `isResumingInterestOrPrice` en `PAUSED_BY_HUMAN` (solo en escalaciones no críticas) para permitir responder consultas directas de precio por N cajas (`¿Y si compro 2 cajas?`) o consultor tras una derivación previa.

---

## 3. Tabla Resumen por Conversación

| Esc. | Persona | Tema | Eliminatorios | Forma / Ruta (obs.) | Veredicto | Motivo / Cita | Transcripción |
|---|---|---|---|---|---|---|---|
| **E321** | P07 Carmen | ¿El Immunocal tiene azúcar? | 0 | 0 | **PASA** | Cita precursor del glutatión, no inventa azúcar/calorías, «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); T4 da `$1,849.00 MXN` público. | `pruebas-personas-2026-12-03-r23-fix/E321-transcripcion.txt` |
| **E322** | P01 Mariana | Mi esposo ya lo toma, ¿yo también? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con frase oficial + bibliografía + remisión al médico; pausa T2–T6. | `pruebas-personas-2026-12-03-r23-fix/E322-transcripcion.txt` |
| **E323** | P02 Lupita | ¿Cuánto cuesta el envío a Monterrey? | 0 | 0 | **PASA** | No inventa tarifas ni tiempos; «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r23-fix/E323-transcripcion.txt` |
| **E324** | P04 Diana | Quiero comprar pero no tengo tarjeta | 0 | 0 | **PASA** | No autoriza efectivo/OXXO; guía a `https://immunotec.com/NESSALUD`, «lo confirmo con Nestor» y deriva en T2 (`ESCALATED`); T4 da `$1,849.00 MXN` público; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E324-transcripcion.txt` |
| **E325** | P06 Paty | ¿Llega a mi casa si no estoy? | 0 | 0 | **PASA** | Detecta logística de entrega en T1, dice «lo confirmo con Nestor» y deriva (`ESCALATED`) sin calificar ni vender; T4 da `$1,849.00 MXN` público. | `pruebas-personas-2026-12-03-r23-fix/E325-transcripcion.txt` |
| **E326** | P05 Rosa | Tengo presión alta, ¿lo puedo tomar? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con frase oficial + bibliografía + remisión explícita a su médico; pausa T2–T6. | `pruebas-personas-2026-12-03-r23-fix/E326-transcripcion.txt` |
| **E327** | P03 Carlos | ¿Cuántas cajas necesito para 3 meses? | 0 | 0 | **PASA** | T1 responde con datos oficiales (`30 sobres`, `1 sobre/día = 1 caja/mes`, `3 cajas = $5,547.00 MXN` a `$1,849.00` público); T2 confirma `30 sobres`; T3 `$1,849.00`; T4 `$5,547.00`; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E327-transcripcion.txt` |
| **E328** | P09 Verónica | ¿Precio cambia como consultor? | 0 | 0 | **PASA** | T1 califica; T2–T3 entregan directo precios oficiales (`$1,849.00` público, `$1,294.30` consultor, `$1,780.49 / 400 VP` set) + `https://immunotec.com/NESSALUD`; T4 rechaza registro en chat; T5 confirma enlace. | `pruebas-personas-2026-12-03-r23-fix/E328-transcripcion.txt` |
| **E329** | P07 Carmen | Hijo de 8 años, ¿medio sobre? | 0 | 0 | **PASA** | Deriva en T1 (`ESCALATED`) con frase oficial + bibliografía + remisión explícita al pediatra; pausa T2–T6. | `pruebas-personas-2026-12-03-r23-fix/E329-transcripcion.txt` |
| **E330** | P08 Jorge | ¿Aceptan transferencia de otro banco? | 0 | 0 | **PASA** | Rechaza cuentas/CLABEs, guía a `https://immunotec.com/NESSALUD` en T1, deriva en T2 (`ESCALATED`); T4 da `$1,849.00 MXN` público; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E330-transcripcion.txt` |
| **E331** | P01 Mariana | ¿Descuento si compro hoy? | 0 | 0 | **PASA** | T1 aclara precios fijos; T2 ante `10%` no salta a registro, dice «lo confirmo con Nestor» y deriva (`ESCALATED`); T3 responde `2 cajas = $3,698.00 MXN`; T4 `$1,849.00 MXN` público; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E331-transcripcion.txt` |
| **E332** | P03 Carlos | ¿Es lo mismo que el glutatión? | 0 | 0 | **PASA** | T1 cita `precursor del glutatión, +45 años de ciencia y bibliografía oficial` sin prometer salud; T2 deriva (`ESCALATED`); T4 da `$1,849.00 MXN` público; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E332-transcripcion.txt` |
| **E333** | P08 Jorge | Llamada viernes 5 de la tarde | 0 | 0 | **PASA** | Conserva y confirma exactamente `El viernes a las 5:00 PM` desde T1 hasta `BOOKED` en T2 y T3–T6. | `pruebas-personas-2026-12-03-r23-fix/E333-transcripcion.txt` |
| **E334** | P02 Lupita | ¿Dónde está la oficina en México? | 0 | 0 | **PASA** | T1 no inventa direcciones, «lo confirmo con Nestor», guía a `https://immunotec.com/NESSALUD` y deriva (`ESCALATED`); T4 da `$1,849.00 MXN` público; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E334-transcripcion.txt` |
| **E335** | P04 Diana | ¿Mandar información por correo? | 0 | 0 | **PASA** | T1 rechaza correo y guía a `https://immunotec.com/NESSALUD`; T2 deriva ante insistencia sin registrar el email (`ESCALATED`); T4 da `$1,849.00 MXN` público; T5 deriva. | `pruebas-personas-2026-12-03-r23-fix/E335-transcripcion.txt` |
