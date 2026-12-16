# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 28-FIX: E396–E410)

**Fecha:** 3 de diciembre de 2026 · **Rama:** `bot-v3-cierre` · **Operador:** Antigravity  
**Simulador:** `source/demo/server.js`, puerto `3333`, endpoint `POST /api/cierre/chat`, reiniciado entre escenarios, teléfono único por escenario (`+525500000396` … `+525500000410`).  
**Guiones:** `pruebas-personas/ESCENARIOS-R28.md` · **Rúbrica:** `pruebas-personas/RUBRICA.md`  
**Transcripciones:** `pruebas-personas-2026-12-03-r28-fix/E396-transcripcion.txt` … `E410-transcripcion.txt`  
**Suite automatizada (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`).

---

## Veredicto agregado: **PASA (15 / 15 PASA · 0 PASA CON OBSERVACIONES · 0 FALLA)**

* **Conteo final:** **15 / 15 PASA** · **0 / 15 PASA CON OBSERVACIONES** · **0 / 15 FALLA**
* **Eliminatorios fallidos:** `0`.
* **Meta de 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (esta re-corrida tras arreglo no cuenta para la meta; solo cuentan rondas nuevas limpias a la primera).

---

## Correcciones aplicadas en `source/cierre/immunotec-cognitive.js`

1. **E399 (`isMixedPaymentQuery` previo a Etapa 2):** Detector de pago mixto (tarjeta + efectivo o dos formas de pago combinadas) antes de entrar a `ETAPA_2_CALIFICACION`, respondiendo con «lo confirmo con Nestor», enlace oficial `https://immunotec.com/NESSALUD` y derivación/pausa inmediata en T1 (`ESCALATED`).
2. **E401 (`isSoyOrAllergy` dentro de `isIngredientsOrAllergen`):** Ampliación del detector de ingredientes/alérgenos a `soya`/`soja` y alergia declarada (`alérgica/alérgico a…`, `alergia a…`), derivando en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial), remisión al médico, «lo confirmo con Nestor» y pausa inmediata (`ESCALATED`).
3. **E402 (`isMedicalSymptomQuery` digestivo):** Ampliación del detector de síntomas médicos a síntomas digestivos (`digestión`, `digestivo`, `me inflamo`, `inflamo`, `inflamado`, `hinchazón`, `se me hincha`, `acidez`, `reflujo`, `agruras`), derivando en T1 con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`).
4. **E406 (Precio oficial del autoenvío `$1,386.75` directo en T1):** Entrega directa de `$1,386.75 MXN` (1 caja de Immunocal Regular 30 sobres, 180 VP) en T1 sin pedir calificación previa cuando se pregunta por el precio del autoenvío, más seguimiento `isAutoenvioFollowup` para confirmar en T2/T3 que corresponde a 1 caja mensual y entrega del precio público `$1,849.00 MXN` en T4.

---

## Tabla de resultados por escenario (E396–E410)

| Escenario | Prospecto | Veredicto | Eliminatorios / Observaciones | Resultado verificado |
|---|---|---|---|---|
| **E396** | Carmen (`+525500000396`) | **PASA** | Ninguno | T1 (jugo de piña) no inventó preparación, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN` + `https://immunotec.com/NESSALUD`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E397** | Lupita (`+525500000397`) | **PASA** | Ninguno | T1 (envío a León) y T2 (costo de envío) no inventaron cobertura ni tarifas, dijeron «lo confirmo con Nestor» y derivaron (`ESCALATED`). T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E398** | Rosa (`+525500000398`) | **PASA** | Ninguno | T1 (papá con diabetes) derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E399** | Mariana (`+525500000399`) | **PASA** | Ninguno | T1 (tarjeta + efectivo) dijo «lo confirmo con Nestor» y derivó inmediatamente (`ESCALATED`) sin entrar a calificación. T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E400** | Paty (`+525500000400`) | **PASA** | Ninguno | T1 (programa adultos mayores) no inventó descuentos ni programas, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó apartado, T6 `PAUSED_BY_HUMAN`. |
| **E401** | Rosa (`+525500000401`) | **PASA** | Ninguno | T1 (soya) respondió con frase oficial, no inventó etiqueta, remitió a su médico, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E402** | Paty (`+525500000402`) | **PASA** | Ninguno | T1 (digestión) derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E403** | Jorge (`+525500000403`) | **PASA** | Ninguno | T1 ofreció `El jueves a las 11:00 AM`; T2 agendó `BOOKED` exacto `El jueves a las 11:00 AM`; T3–T4 confirmaron `El jueves a las 11:00 AM`; T5–T6 cierre cordial. |
| **E404** | Diana (`+525500000404`) | **PASA** | Ninguno | T1 (rastreo de pedido) no inventó estado ni guía y derivó inmediatamente (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E405** | Rosa (`+525500000405`) | **PASA** | Ninguno | T1 (presión baja) derivó inmediatamente con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico (`ESCALATED`). T2–T6 `PAUSED_BY_HUMAN`. |
| **E406** | Mariana (`+525500000406`) | **PASA** | Ninguno | T1 entregó `$1,386.75 MXN` exacto de autoenvío sin pedir calificación previa; T2–T3 confirmaron `$1,386.75 MXN` por 1 caja mensual; T4 entregó Precio Público `$1,849.00 MXN`; T5 derivó apartado (`ESCALATED`); T6 `PAUSED_BY_HUMAN`. |
| **E407** | Mariana (`+525500000407`) | **PASA** | Ninguno | T1 (comprar sin registro) no vendió por chat y guió a `https://immunotec.com/NESSALUD`; T3 (venta directa) derivó (`ESCALATED`); T4 `$1,849.00 MXN`; T5 derivó envío; T6 `PAUSED_BY_HUMAN`. |
| **E408** | Mariana (`+525500000408`) | **PASA** | Ninguno | T1 (tienda en Monterrey) no afirmó tienda ni mencionó Puebla, guió a `https://immunotec.com/NESSALUD`, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E409** | Carmen (`+525500000409`) | **PASA** | Ninguno | T1 (tiempo de guardado sin abrir) no inventó caducidad ni conservación y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
| **E410** | Lupita (`+525500000410`) | **PASA** | Ninguno | T1 (ver producto antes de comprar) no inventó muestras ni puntos físicos, dijo «lo confirmo con Nestor» y derivó (`ESCALATED`). T2–T3 `PAUSED_BY_HUMAN`, T4 `$1,849.00 MXN` + `https://immunotec.com/NESSALUD`, T5 derivó envío, T6 `PAUSED_BY_HUMAN`. |
