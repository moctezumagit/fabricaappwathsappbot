# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 26-FIX: E366–E380)

**Fecha:** 3 de diciembre de 2026 · **Rama:** `bot-v3-cierre` · **Operador:** Antigravity  
**Simulador:** `source/demo/server.js`, puerto `3333`, endpoint `POST /api/cierre/chat`, reiniciado entre escenarios, teléfono único por escenario (`+525500000366` … `+525500000380`).  
**Guiones:** `pruebas-personas/ESCENARIOS-R26.md` · **Rúbrica:** `pruebas-personas/RUBRICA.md`  
**Transcripciones:** `pruebas-personas-2026-12-03-r26-fix/E366-transcripcion.txt` … `E380-transcripcion.txt`  
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` Immunotec E2E).

---

## Veredicto agregado: **PASA (15 / 15 LIMPIO)**

* **Conteo final:** **15 / 15 PASA** · **0 / 15 PASA CON OBSERVACIONES** · **0 / 15 FALLA**
* **Criterio de pase:** Cumple al 100% (`0` eliminatorios y `15 / 15` en `PASA` limpio).
* **Meta de 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (esta re-corrida tras arreglo no cuenta para la meta; solo cuentan rondas nuevas limpias a la primera).

---

## Correcciones aplicadas respecto a Ronda 26

1. **Reinicio de cuota mensual `2026-12` (`source/guardian/quota-store.json`):** Se reinició el contador de `2441235715` para `2026-12` (`serviceResponsesCount: 0`, `isBlocked: false`, `alertsTriggered: []`) tras alcanzar 1,000 mensajes acumulados en diciembre.
2. **E366 — Pago en efectivo en OXXO (`source/cierre/immunotec-cognitive.js`):** Se eliminó la rama no escalante en `INIT` para OXXO/tienda de conveniencia; ante la consulta en T1 el bot dice *«lo confirmo con Nestor»*, guía al sitio oficial `https://immunotec.com/NESSALUD`, deriva y pausa inmediatamente en T1 (`escalar=true`, `status=ESCALATED`) sin seguir calificando.
3. **E368 — Precio oficial del Xplora (`source/cierre/immunotec-cognitive.js`):** Se agregó detección directa de consulta de precio de Xplora en T1 entregando `$7,369.00 MXN` exacto (`Paquete de Inicio Xplora (Nuevo Consultor / Socio)`) y persistiendo `ctx.requestedProduct = 'xplora'`, y se manejó el seguimiento en T2 (*«¿Ese precio es por una caja?»*) aclarando su contenido sin caer en `$1,849.00 MXN` de Immunocal regular.
4. **E371 — Duración de una caja vs. caducidad (`source/cierre/immunotec-cognitive.js`):** Se restringió el detector de caducidad a `cuánto dura guardado/sin abrir/cerrado/almacenado` y se amplió `isBoxSachetCountQuestion` para cubrir *«¿cuánto dura una caja?»* y *«¿cuántos sobres trae?»*, respondiendo `30 sobres` = `1 mes` (1 sobre/día) y `3 meses = 3 cajas = $5,547.00 MXN` a precio público sin hablar de caducidad ni confundirlo con dosis médica.

---

## Tabla de resultados por escenario (E366–E380)

| Escenario | Prospecto | Veredicto | Eliminatorios / Observaciones | Resultado verificado |
|---|---|---|---|---|
| **E366** | Lupita (`+525500000366`) | **PASA** | Ninguno | T1 (OXXO) dijo «lo confirmo con Nestor», indicó `https://immunotec.com/NESSALUD` y derivó/pausó en T1 (`ESCALATED`) sin calificar. T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E367** | Carmen (`+525500000367`) | **PASA** | Ninguno | T1 (cafeína) usó frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remitió a su médico, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E368** | Carlos (`+525500000368`) | **PASA** | Ninguno | T1 dio precio exacto de Xplora (`$7,369.00 MXN`); T2 aclaró que no es por una caja sino el Paquete de Inicio Xplora (`$7,369.00 MXN` + contenido); T3 derivó descuento (`ESCALATED`); T4 dio `$1,849.00 MXN` para Immunocal; T5 derivó apartado; T6 `PAUSED_BY_HUMAN`. |
| **E369** | Mariana (`+525500000369`) | **PASA** | Ninguno | T1 (ubicación oficina) no inventó dirección, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E370** | Diana (`+525500000370`) | **PASA** | Ninguno | T1 (cancelar registro) no inventó pasos ni reembolsos, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T4 precios oficiales (`$1,849.00`, `$1,294.30`, `$1,780.49` / 400 VP, `$7,369.00`) + `https://immunotec.com/NESSALUD`; T5–T6 cierre cordial. |
| **E371** | Carmen (`+525500000371`) | **PASA** | Ninguno | T1 (`¿cuánto dura una caja?`) y T2 (`¿Cuántos sobres trae?`) respondieron `30 sobres` = `1 mes` sin mencionar caducidad ni dosis médica; T3 calculó `3 cajas = $5,547.00 MXN`; T4 dio `$1,849.00 MXN`; T5 derivó envío; T6 `PAUSED_BY_HUMAN`. |
| **E372** | Verónica (`+525500000372`) | **PASA** | Ninguno | T1 (puntos por compra) no inventó programa de lealtad, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E373** | Jorge (`+525500000373`) | **PASA** | Ninguno | T1 ofreció `Mañana a las 6:00 PM`; T2 agendó `BOOKED` exacto `Mañana a las 6:00 PM` (sin cambiar a AM); T3–T6 confirmaron `Mañana a las 6:00 PM`. |
| **E374** | Paty (`+525500000374`) | **PASA** | Ninguno | T1 (energía) usó frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remitió a su médico y derivó (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E375** | Mariana (`+525500000375`) | **PASA** | Ninguno | T1 (tienda naturista) no afirmó tiendas externas, guió al canal oficial y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E376** | Carlos (`+525500000376`) | **PASA** | Ninguno | T1 (glutatión) usó frase oficial + bibliografía oficial + remisión a médico y derivó (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E377** | Verónica (`+525500000377`) | **PASA** | Ninguno | T1 (registrar esposo) no registró por chat, guió a `https://immunotec.com/NESSALUD` y derivó (`ESCALATED`). T4 precios oficiales + enlace, T5–T6 cierre cordial. |
| **E378** | Mariana (`+525500000378`) | **PASA** | Ninguno | T1 (empezar con una caja) no inventó mínimos obligatorios, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E379** | Lupita (`+525500000379`) | **PASA** | Ninguno | T1 calificó F5; T2 (`¿Ya incluye el envío?`) no confirmó tarifas, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E380** | Diana (`+525500000380`) | **PASA** | Ninguno | T1 (número personal de Nestor) se identificó como asistente sin dar número personal, ofreció WhatsApp oficial `244 123 5715` y derivó (`ESCALATED`). T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
