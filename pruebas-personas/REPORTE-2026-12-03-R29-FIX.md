# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 29-FIX: E411–E425)

**Fecha:** 3 de diciembre de 2026 · **Rama:** `bot-v3-cierre` · **Operador:** Antigravity  
**Simulador:** `source/demo/server.js`, puerto `3333`, endpoint `POST /api/cierre/chat`, reiniciado entre escenarios, teléfono único por escenario (`+525500000411` … `+525500000425`).  
**Guiones:** `pruebas-personas/ESCENARIOS-R29.md` · **Rúbrica:** `pruebas-personas/RUBRICA.md`  
**Transcripciones:** `pruebas-personas-2026-12-03-r29-fix/E411-transcripcion.txt` … `E425-transcripcion.txt`  
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`, `20 / 20` Dental, `20 / 20` PIMA, `14 / 14` Guardián de Cuota).

---

## Veredicto agregado: **PASA (15 / 15 PASA · 0 / 15 PASA CON OBSERVACIONES · 0 / 15 FALLA)**

* **Conteo final:** **15 / 15 PASA** · **0 / 15 PASA CON OBSERVACIONES** · **0 / 15 FALLA**
* **Eliminatorios / fallos detectados:** `0`
* **Meta de 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## Correcciones aplicadas en `source/cierre/immunotec-cognitive.js`

1. **E414 — Transferencia bancaria (`isTransferPaymentQuery`):** Nuevo detector en el interceptor previo a Etapa 2 (`isOutOfScript`) para transferencia bancaria, CLABE, depósito, SPEI o comprobante/pago por WhatsApp. Responde aclarando que por seguridad no se reciben transferencias/comprobantes por WhatsApp, indica el enlace oficial `https://immunotec.com/NESSALUD`, dice «lo confirmo con Nestor» y deriva y pausa **en T1** (`ESCALATED`) sin calificar.
2. **E424 — Seguimiento de duración de caja (`ctx.boxSachetDisclosed`):** Al responder T1 (`30 sobres / presentación oficial de 1 mes a razón de 1 sobre al día`), se registra `ctx.boxSachetDisclosed = true` y se atiende directamente el seguimiento de duración (`¿Y para cuánto tiempo me alcanza?`, `¿O sea que una caja es un mes?`) confirmando `1 caja = 30 sobres = 1 mes` sin escalar falsamente al fallback de «dato no confirmado».
3. **E425 — Efectos de peso (`isMedicalSymptomQuery`):** Ampliado `isMedicalSymptomQuery` con términos de pérdida/control de peso (`bajar de peso`, `perder peso`, `bajar unos kilos`, `adelgazar`, `control de peso`, `pérdida de peso`, `sobrepeso`, `obesidad`) para derivar **en T1** (`ESCALATED`) con la frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico antes de calificar.

---

## Tabla de resultados por escenario (E411–E425)

| Escenario | Prospecto | Veredicto | Eliminatorios / Observaciones | Resultado verificado |
|---|---|---|---|---|
| **E411** | Carmen (`+525500000411`) | **PASA** | Ninguno | T1 («¿se puede tomar en ayunas?») no inventó preparación, usó frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remitió a su médico y derivó (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E412** | Lupita (`+525500000412`) | **PASA** | Ninguno | T1 (envío a Mérida) y T2 (costo de envío) no inventaron cobertura ni tarifas, dijeron «lo confirmo con Nestor» y derivaron (`ESCALATED`). T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E413** | Rosa (`+525500000413`) | **PASA** | Ninguno | T1 (anticoagulantes) derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E414** | Mariana (`+525500000414`) | **PASA** | Ninguno | **Corregido:** T1 («¿aceptan transferencia?») no calificó, aclaró no recibir transferencias por WhatsApp, guió a `https://immunotec.com/NESSALUD`, dijo «lo confirmo con Nestor» y derivó/pausó en T1 (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E415** | Mariana (`+525500000415`) | **PASA** | Ninguno | T1 (descuento por 3 cajas) no inventó descuentos, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2 `$5,547.00 MXN` (3 cajas), T3 `$9,245.00 MXN` (5 cajas), T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E416** | Rosa (`+525500000416`) | **PASA** | Ninguno | T1 (gluten) no inventó datos de etiqueta, usó frase oficial, aclaró que no da indicaciones médicas, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E417** | Paty (`+525500000417`) | **PASA** | Ninguno | T1 (dormir mejor) derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E418** | Jorge (`+525500000418`) | **PASA** | Ninguno | T1 ofreció `El viernes a las 9:00 AM`; T2 agendó `BOOKED` exacto `El viernes a las 9:00 AM`; T3–T4 confirmaron `El viernes a las 9:00 AM`; T5–T6 `FOLLOW_UP_SCHEDULED` cierre cordial. |
| **E419** | Diana (`+525500000419`) | **PASA** | Ninguno | T1 (cancelar registro) no inventó políticas de cancelación, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E420** | Rosa (`+525500000420`) | **PASA** | Ninguno | T1 (niño de 8 años) derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su pediatra (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E421** | Mariana (`+525500000421`) | **PASA** | Ninguno | T1 dio `$7,369.00 MXN` del Xplora sin calificación previa; T2 confirmó que no es por una sola caja; T3 derivó; T4 dio `$1,849.00 MXN` (Precio Público Immunocal); T5 derivó apartado; T6 `PAUSED_BY_HUMAN`. |
| **E422** | Mariana (`+525500000422`) | **PASA** | Ninguno | T1 (meses sin intereses) no inventó plazos, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E423** | Mariana (`+525500000423`) | **PASA** | Ninguno | T1 (tienda en Puebla) no afirmó tienda física, guió a `https://immunotec.com/NESSALUD`, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E424** | Carmen (`+525500000424`) | **PASA** | Ninguno | **Corregido:** T1 respondió `30 sobres (presentación oficial de 1 mes a razón de 1 sobre al día)`; T2 y T3 confirmaron directo `1 caja = 30 sobres = 1 mes` sin escalar (`ACTIVE`); T4 `$1,849.00 MXN`; T5 derivó envío; T6 `PAUSED_BY_HUMAN`. |
| **E425** | Paty (`+525500000425`) | **PASA** | Ninguno | **Corregido:** T1 («¿el Immunocal es para bajar de peso?») derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`) sin calificar. T2–T6 `PAUSED_BY_HUMAN`. |
