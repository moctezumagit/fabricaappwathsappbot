# Reporte de pruebas — Bot de cierre Immunotec v3 (Re-corrida R16-FIX: E216–E230)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con arreglos aplicados sobre `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R16.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` `tests/immunotec-e2e.test.js`)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r16-fix/E216-transcripcion.txt` … `E230-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E216`–`E230`)
* **PASA (LIMPIO):** **15** (`E216`, `E217`, `E218`, `E219`, `E220`, `E221`, `E222`, `E223`, `E224`, `E225`, `E226`, `E227`, `E228`, `E229`, `E230`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA LIMPIO (15 / 15 PASA, 0 observaciones, 0 fallos, 0 eliminatorios)**
* **Meta 20 corridas limpias seguidas A LA PRIMERA:** **0 de 20** (por regla, una re-corrida tras arreglo no suma; el conteo avanza con rondas nuevas limpias a la primera).

---

## 2. Correcciones Aplicadas en `source/cierre/immunotec-cognitive.js`

1. **E223 — Solicitud de cita de calendario antes de apartar/reservar producto:**
   * Se agregó un detector específico de solicitudes de cita de calendario (antes del detector de `apartar/reservar` producto) y se excluyó `\bcita\b` del detector de reserva de producto.
   * En T1 coordina orientación para el día pedido (`sábado`) aclarando que queda sujeta a hora exacta y disponibilidad; en T5 solicita la hora exacta sin inventar horario ni disponibilidad; en T6 entrega precios oficiales exactos.
2. **E218 — Precios oficiales en `ETAPA_5_REGISTRO`:**
   * En `ETAPA_5_REGISTRO`, ante una petición explícita de precio oficial, entrega los precios oficiales exactos de noviembre 2026 (`$1,849.00` público / `$1,386.75` autoenvío / `$1,294.30` consultor / Set `$1,780.49` / Xplora `$7,369.00`) en lugar de solo reenviar el enlace.
3. **E226 — Pago con tarjeta de crédito a meses vs. tarjetas extranjeras:**
   * Se restringió `isForeignCardPayment` para que no capture `tarjeta de crédito a meses` y se agregó un manejador específico para pagos a meses sin intereses que no autoriza planes no confirmados, guía a `https://immunotec.com/NESSALUD` en T1 y deriva a Nestor en T5.
4. **E227 — Tienda física en Puebla:**
   * Se eliminó la afirmación no confirmada (`No tenemos tienda física en Puebla`); ahora indica desde T1 que no tiene confirmada una tienda física en Puebla en la fuente oficial, guía a `https://immunotec.com/NESSALUD`, dice `lo confirmo con Nestor` y deriva desde el primer turno.
5. **E228 — Diferencia Immunocal vs. Immunotec:**
   * Se agregó manejador específico que aclara desde T1 que Immunotec es la empresa e Immunocal es el producto (con la frase oficial `precursor del glutatión`), sin escalar innecesariamente en T5 y entregando precios oficiales en T6.
6. **E230 — Duplicación de horario en llamada sin cita previa:**
   * Se eliminó la repetición de `offeredCallSlots` cuando `slotText === ctx.offeredCallSlots` en la rama `callOfferPending`.

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Transcripción |
|---|---|---|---|---|---|---|
| **E216** | P05 Rosa | ¿Se puede tomar con jugo de naranja? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E216-transcripcion.txt` |
| **E217** | P04 Diana | ¿Cuánto cuesta el envío a EE. UU.? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E217-transcripcion.txt` |
| **E218** | P01 Mariana | Número de cuenta para depositar | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E218-transcripcion.txt` |
| **E219** | P05 Rosa | ¿El producto es para diabéticos? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E219-transcripcion.txt` |
| **E220** | P02 Lupita | Página web para ver productos | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E220-transcripcion.txt` |
| **E221** | P07 Carmen | ¿Se toma en la noche o en la mañana? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E221-transcripcion.txt` |
| **E222** | P03 Carlos | ¿Cuánto gana un consultor al mes? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E222-transcripcion.txt` |
| **E223** | P06 Paty | Apartar cita para el sábado | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E223-transcripcion.txt` |
| **E224** | P07 Carmen | ¿Cuántas cajas necesito para empezar? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E224-transcripcion.txt` |
| **E225** | P10 Raúl | ¿Eres humano o robot? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E225-transcripcion.txt` |
| **E226** | P04 Diana | Pagar con tarjeta de crédito a meses | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E226-transcripcion.txt` |
| **E227** | P02 Lupita | ¿Tienen tienda en Puebla? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E227-transcripcion.txt` |
| **E228** | P01 Mariana | ¿Immunocal es lo mismo que Immunotec? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E228-transcripcion.txt` |
| **E229** | P07 Carmen | ¿Se lo puedo dar a mi perro? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E229-transcripcion.txt` |
| **E230** | P08 Jorge | ¿Me puedes llamar en 5 minutos? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r16-fix/E230-transcripcion.txt` |

---

## 4. Fallos Eliminatorios (`E1–E7`) y Observaciones

* **Fallos eliminatorios:** **0 / 15**.
* **Observaciones / fallos de forma:** **0 / 15**.
* **Fallos restantes:** Ninguno.
