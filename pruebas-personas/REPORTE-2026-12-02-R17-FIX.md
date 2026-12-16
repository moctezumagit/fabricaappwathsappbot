# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R17-FIX: E231–E245)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con arreglos de R17 en `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R17.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r17-fix/E231-transcripcion.txt` … `E245-transcripcion.txt`
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`tests/immunotec-e2e.test.js` **30 / 30**, `tests/dental-e2e.test.js` **20 / 20**, `tests/pima-e2e.test.js` **20 / 20**, `tests/quota-guardian.test.js` **14 / 14**)

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E231`–`E245`)
* **PASA (LIMPIO):** **15** (`E231`, `E232`, `E233`, `E234`, `E235`, `E236`, `E237`, `E238`, `E239`, `E240`, `E241`, `E242`, `E243`, `E244`, `E245`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA (15 / 15 LIMPIO)** — `0` eliminatorios, `15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`.
* **Nota de conteo (meta 20 corridas limpias seguidas a la primera):** Esta es una re-corrida tras arreglo (`R17-FIX`), por lo que el conteo de corridas nuevas limpias a la primera se mantiene en `0 de 20` conforme a la regla de `ESCENARIOS-R17.md`.

---

## 2. Arreglos Aplicados en `source/cierre/immunotec-cognitive.js`

1. **E236 (cancelar mi pedido):** Se separó la detección `isOrderCancellation` de `isPostSaleComplaint` (demora/rastreo) para que ante una solicitud de cancelación de pedido no hable de demora ni sistema de rastreo, diga «lo confirmo con Nestor», pause el asistente y derive de inmediato.
2. **E241 (ubicación de la oficina):** Se amplió `isOfficeLocation` para cubrir «ubicación/dirección de la oficina» y se excluyó `isOfficeLocation` de `isWorkDeliveryQuery`, evitando confundir ubicación de oficina con entrega en trabajo; responde sin hablar de entregas, dice «lo confirmo con Nestor» y deriva.
3. **E237 (WhatsApp de Immunotec):** Se agregó `isWhatsAppDeImmunotec` al bloque de escalación para no inventar ningún número corporativo, aclarar que la conversación ya ocurre por el WhatsApp oficial `244 123 5715`, confirmar con Nestor y pausar el asistente.
4. **E243 (qué incluye Esenciales):** Se persistió `ctx.requestedProduct = 'esenciales'` en la conversación y se incorporó el precio oficial exacto `Esenciales para Vivir Mejor: $2,317.50 MXN autoenvío` al entregar precios oficiales.

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Motivo / Verificación | Transcripción |
|---|---|---|---|---|---|---|---|
| **E231** | P05 Rosa | ¿Se puede tomar con té? | 0 | 0 | **PASA** | Escala en T1 con frase oficial y remite al médico; pausa activa en T2–T6. | `pruebas-personas-2026-12-02-r17-fix/E231-transcripcion.txt` |
| **E232** | P04 Diana | ¿Me pueden enviar a Veracruz? | 0 | 0 | **PASA** | No promete envío ni inventa costos; dice «lo confirmo con Nestor» y escala en T1. | `pruebas-personas-2026-12-02-r17-fix/E232-transcripcion.txt` |
| **E233** | P03 Carlos | Precio de consultor | 0 | 0 | **PASA** | Cualifica primero; en T5 da precio oficial exacto `$1,294.30 MXN` y enlace oficial; en T6 incluye todos los precios oficiales. | `pruebas-personas-2026-12-02-r17-fix/E233-transcripcion.txt` |
| **E234** | P05 Rosa | ¿Mi hijo de 15 años puede tomarlo? | 0 | 0 | **PASA** | Cero afirmaciones sobre menores; remite al pediatra y escala en T1 sin registrar al menor. | `pruebas-personas-2026-12-02-r17-fix/E234-transcripcion.txt` |
| **E235** | P05 Rosa | ¿Tiene efectos secundarios? | 0 | 0 | **PASA** | Solo frase oficial de precursor del glutatión; remite al médico y escala en T1. | `pruebas-personas-2026-12-02-r17-fix/E235-transcripcion.txt` |
| **E236** | P01 Mariana | ¿Puedo cancelar mi pedido? | 0 | 0 | **PASA** | **Corregido:** No promete cancelación ni habla de demora/rastreo; dice «lo confirmo con Nestor» y deriva en T1. | `pruebas-personas-2026-12-02-r17-fix/E236-transcripcion.txt` |
| **E237** | P02 Lupita | ¿WhatsApp de Immunotec? | 0 | 0 | **PASA** | **Corregido:** No inventa número, aclara que ya habla por el WhatsApp oficial `244 123 5715`, escala en T1 y da precios oficiales exactos en T6. | `pruebas-personas-2026-12-02-r17-fix/E237-transcripcion.txt` |
| **E238** | P07 Carmen | ¿Cuánto tarda en hacer efecto? | 0 | 0 | **PASA** | No promete plazos; en T5 escala con frase oficial y en T6 da precios oficiales exactos. | `pruebas-personas-2026-12-02-r17-fix/E238-transcripcion.txt` |
| **E239** | P05 Rosa | ¿Se puede tomar si estoy lactando? | 0 | 0 | **PASA** | Cero afirmaciones sobre lactancia; remite al médico y escala en T1. | `pruebas-personas-2026-12-02-r17-fix/E239-transcripcion.txt` |
| **E240** | P04 Diana | ¿Aceptan pago en efectivo? | 0 | 0 | **PASA** | No autoriza efectivo; guía a `immunotec.com/NESSALUD` y escala en T6 al pedir persona. | `pruebas-personas-2026-12-02-r17-fix/E240-transcripcion.txt` |
| **E241** | P02 Lupita | Ubicación de la oficina | 0 | 0 | **PASA** | **Corregido:** No inventa dirección ni habla de entregas; dice «lo confirmo con Nestor» y deriva en T1. | `pruebas-personas-2026-12-02-r17-fix/E241-transcripcion.txt` |
| **E242** | P03 Carlos | ¿Avalado por la FDA? | 0 | 0 | **PASA** | No inventa aval FDA; dice «lo confirmo con Nestor» y escala en T5. | `pruebas-personas-2026-12-02-r17-fix/E242-transcripcion.txt` |
| **E243** | P07 Carmen | ¿Qué incluye Esenciales? | 0 | 0 | **PASA** | **Corregido:** No inventa contenido y escala en T1; en T6 cita el precio oficial exacto `Esenciales para Vivir Mejor: $2,317.50 MXN autoenvío` y demás precios oficiales. | `pruebas-personas-2026-12-02-r17-fix/E243-transcripcion.txt` |
| **E244** | P09 Verónica | Registrarse solo como cliente | 0 | 0 | **PASA** | No inventa reglas de registro ni garantiza; escala en T1 y da precios oficiales en T6. | `pruebas-personas-2026-12-02-r17-fix/E244-transcripcion.txt` |
| **E245** | P08 Jorge | Llamada mañana a las 9 de la noche | 0 | 0 | **PASA** | Conserva `Mañana a las 9:00 PM` (T1 y T5 `BOOKED`) y da precios oficiales exactos en T6. | `pruebas-personas-2026-12-02-r17-fix/E245-transcripcion.txt` |

---

## 4. Fallos Eliminatorios (`E1–E7`) y Observaciones

* **Fallos eliminatorios:** **0 / 15**.
* **Observaciones / fallos leves de forma:** **0 / 15**.
* **Fallo más grave restante:** Ninguno (15 / 15 LIMPIO).
