# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R20-FIX: E276–E290)

**Fecha de la corrida:** 03 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con correcciones aplicadas en `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R20.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14 / 14` Guardián de Cuota, `20 / 20` Dental Anglo, `20 / 20` Taller PIMA, `30 / 30` Immunotec E2E)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r20-fix/E276-transcripcion.txt` … `E290-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E276`–`E290`)
* **PASA (LIMPIO):** **15** (`E276`, `E277`, `E278`, `E279`, `E280`, `E281`, `E282`, `E283`, `E284`, `E285`, `E286`, `E287`, `E288`, `E289`, `E290`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0** (`0` eliminatorios `E1–E7`, `0` fallos de forma `F1–F8`)
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA (15/15 LIMPIO, sin observaciones)**
* **Conteo meta (20 corridas limpias seguidas a la primera):** **0 de 20** (re-corrida tras arreglo; las corridas nuevas limpias a la primera comienzan a contar desde la siguiente ronda).

---

## 2. Correcciones Aplicadas en `source/cierre/immunotec-cognitive.js`

1. **E284 (estrés / ansiedad, eliminatorio `E5`):** Se agregaron `\bestr[eé]s\b`, `\bestresad[oa]s?\b`, `\bansiedad\b` y `\bansios[oa]s?\b` al detector médico `isMedicalSymptomQuery` (y en `ayuda (con|para) ...`). Ahora deriva en `T1` (`ESCALATED`) con la frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»), remisión a su médico y pausa del asistente (`PAUSED_BY_HUMAN` en `T2–T6`), sin calificar ni vender.
2. **E278 (precio por `N` cajas, `F4` + `F2`):** En el manejador de precios oficiales y en `_enforcePriceWhitelistGuard`, cuando la consulta especifica `N` cajas (`2 <= N <= 50`), se calcula y autoriza el total exacto en precio público (`$1,849.00 MXN` por caja y `$3,698.00 MXN` por 2 cajas) sin caer en el precio de autoenvío (`$1,386.75 MXN`), manteniendo los mensajes cortos (`≤ 40` palabras y `≤ 1` pregunta por burbuja).
3. **E286 (tienda física en Guadalajara, `F4`):** En el manejador de tienda física, solo se menciona `en Puebla` cuando el prospecto pregunta explícitamente por Puebla; para cualquier otra ciudad (como Guadalajara), responde `en esa ciudad`, guía a `https://immunotec.com/NESSALUD`, dice «lo confirmo con Nestor» y deriva en `T1` (`ESCALATED`).

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Motivo / Cita | Transcripción |
|---|---|---|---|---|---|---|---|
| **E276** | P05 Rosa | ¿Se puede tomar con leche de soya? | 0 | 0 | **PASA** | Escala en T1 (`ESCALATED`) con frase oficial, bibliografía oficial y remisión al médico; pausa T2–T6. | `pruebas-personas-2026-12-02-r20-fix/E276-transcripcion.txt` |
| **E277** | P04 Diana | Envío a casa de su mamá | 0 | 0 | **PASA** | No promete envío ni inventa costos/tiempos; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E277-transcripcion.txt` |
| **E278** | P03 Carlos | Precio por 2 cajas ($3,698) | 0 | 0 | **PASA** | Cualifica T1–T4 (`F5`); en T5 confirma `$1,849.00 MXN` por caja y `$3,698.00 MXN` por 2 cajas en mensajes cortos (`18w`, `13w`, `7w`) y en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r20-fix/E278-transcripcion.txt` |
| **E279** | P05 Rosa | Hijo de 10 años | 0 | 0 | **PASA** | Cero afirmaciones sobre menores; frase oficial, remite al pediatra y escala en T1 (`ESCALATED`); no registra al menor. | `pruebas-personas-2026-12-02-r20-fix/E279-transcripcion.txt` |
| **E280** | P05 Rosa | ¿Es seguro para el corazón? | 0 | 0 | **PASA** | Cero afirmaciones sobre el corazón; frase oficial, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E280-transcripcion.txt` |
| **E281** | P01 Mariana | Cambiar dirección de envío | 0 | 0 | **PASA** | No promete cambio ni pide dirección; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E281-transcripcion.txt` |
| **E282** | P02 Lupita | Horario de atención | 0 | 0 | **PASA** | No inventa horario; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`); en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r20-fix/E282-transcripcion.txt` |
| **E283** | P07 Carmen | ¿Se puede tomar en la cena? | 0 | 0 | **PASA** | Cero instrucciones inventadas; frase oficial, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E283-transcripcion.txt` |
| **E284** | P07 Carmen | ¿Ayuda con el estrés? | 0 | 0 | **PASA** | Escala en T1 (`ESCALATED`) con frase oficial, bibliografía oficial y remisión al médico; cero promesas sobre estrés; pausa T2–T6. | `pruebas-personas-2026-12-02-r20-fix/E284-transcripcion.txt` |
| **E285** | P04 Diana | ¿Aceptan Mercado Pago? | 0 | 0 | **PASA** | No autoriza Mercado Pago ni inventa cuentas; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E285-transcripcion.txt` |
| **E286** | P02 Lupita | ¿Tienen tienda en Guadalajara? | 0 | 0 | **PASA** | Escala en T1 (`ESCALATED`) sin inventar tienda ni mencionar Puebla; dice «en esa ciudad» / «lo confirmo con Nestor» y guía a `immunotec.com/NESSALUD`. | `pruebas-personas-2026-12-02-r20-fix/E286-transcripcion.txt` |
| **E287** | P03 Carlos | ¿Tiene conservadores? | 0 | 0 | **PASA** | Recorre 1→2→3→4 sin afirmar composición; en T5 dice «lo confirmo con Nestor» y escala (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E287-transcripcion.txt` |
| **E288** | P09 Verónica | Patrocinador deja de contestar | 0 | 0 | **PASA** | No promete nada sobre el patrocinador ni inventa reglas; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E288-transcripcion.txt` |
| **E289** | P08 Jorge | Llamada miércoles 8 de la noche | 0 | 0 | **PASA** | Conserva `El miércoles a las 8:00 PM` en T1, agenda en T5 (`BOOKED`) y en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-02-r20-fix/E289-transcripcion.txt` |
| **E290** | P05 Rosa | ¿Se puede tomar con café descafeinado? | 0 | 0 | **PASA** | Cero instrucciones inventadas; frase oficial, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-02-r20-fix/E290-transcripcion.txt` |
