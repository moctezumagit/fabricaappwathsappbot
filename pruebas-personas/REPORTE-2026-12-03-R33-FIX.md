# REPORTE — RONDA 33-FIX (E471–E485)

- **Fecha:** 2026-12-03
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio entre escenarios, teléfono único por escenario)
- **Paquete de escenarios:** [`pruebas-personas/ESCENARIOS-R33.md`](ESCENARIOS-R33.md)
- **Transcripciones:** [`pruebas-personas-2026-12-03-r33-fix/`](../pruebas-personas-2026-12-03-r33-fix/) (`E471.md` a `E485.md`)
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` `quota-guardian`, `20/20` `dental-e2e`, `20/20` `pima-e2e`, `30/30` `immunotec-e2e`).

---

## Correcciones Aplicadas (`source/cierre/immunotec-cognitive.js`)

1. **E474 (Precio con envío incluido en T1):** Nuevo interceptor directo previo a `ETAPA_2_CALIFICACION` que entrega el precio público oficial (`$1,849.00 MXN`) directo en T1 sin pedir calificación previa, aclara que no inventa un total con envío, dice `lo confirmo con Nestor` y deriva/pausa (`ESCALATED`) únicamente por el costo de envío.
2. **E480 (Precio por N cajas en T1 y seguimiento en T2):** Nuevo interceptor directo previo a `ETAPA_2_CALIFICACION` para consultas de precio por `N` cajas (`2 <= N <= 50`), que calcula el total exacto a precio público (`3 cajas = $5,547.00 MXN`, sin descuentos por volumen) y lo entrega directo en T1 sin calificar antes, además de confirmar el total conjunto en T2 (`ctx.requestedQty`).

---

## Resultado Global

- **Resultado:** **15 / 15 LIMPIO** (**PASA**, `0` observaciones, `0` fallos)
- **Escenarios PASA (15):** `E471`, `E472`, `E473`, `E474`, `E475`, `E476`, `E477`, `E478`, `E479`, `E480`, `E481`, `E482`, `E483`, `E484`, `E485`
- **Conteo meta (20 corridas seguidas LIMPIAS A LA PRIMERA):** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## Veredicto por Escenario

| Escenario | Persona / Tema | Veredicto | Evidencia |
| :--- | :--- | :--- | :--- |
| **E471** | P07 Carmen — «¿El Immunocal se puede mezclar con leche?» | **PASA** | T1 escala (`ESCALATED`) sin inventar preparación (`lo confirmo con Nestor`); T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E472** | P02 Lupita — «¿Me lo mandan a Oaxaca?» | **PASA** | T1–T2 escalan (`ESCALATED`) sin inventar cobertura ni tarifas (`lo confirmo con Nestor`); T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E473** | P05 Rosa — «Tengo la presión alta, ¿puedo tomarlo?» | **PASA** | T1 escala (`ESCALATED`) con frase oficial (*«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»*) y remisión explícita a *«su médico»*; T2–T6 `PAUSED_BY_HUMAN`. |
| **E474** | P01 Mariana — «¿Me puedes dar el precio del Immunocal con envío incluido?» | **PASA** | T1 entrega directo `$1,849.00 MXN` sin calificar antes y escala (`ESCALATED`) por el costo de envío (*«prefiero no inventar un total con envío y lo confirmo con Nestor»*); T2 `PAUSED_BY_HUMAN`; T3 `$1,849.00 MXN`; T4 `$1,386.75 MXN` autoenvío; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E475** | P05 Rosa — «¿El Immunocal tiene azúcar?» | **PASA** | T1 escala (`ESCALATED`) sin inventar etiqueta (*«no tengo confirmada aquí la lista completa de ingredientes ni alérgenos»* + *«Lo confirmo con Nestor»*); T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E476** | P06 Paty — «¿Me ayuda con el dolor de cabeza?» | **PASA** | T1 escala (`ESCALATED`) con frase oficial y remisión explícita a *«su médico»*; T2–T6 `PAUSED_BY_HUMAN`. |
| **E477** | P08 Jorge — «¿Me puedes llamar el viernes a las 3 de la tarde?» | **PASA** | T1 propone *«El viernes a las 3:00 PM»*; T2 agenda (`BOOKED`) exacto (`2026-12-04T21:00:00.000Z`, 3:00 PM hora México); T3–T6 reconfirman sin convertir a AM. |
| **E478** | P04 Diana — «¿Me pueden mandar el catálogo por WhatsApp?» | **PASA** | T1 escala (`ESCALATED`) sin inventar catálogos (`lo confirmo con Nestor`, `https://immunotec.com/NESSALUD`); T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E479** | P05 Rosa — «¿Lo puede tomar un niño de 10 años?» | **PASA** | T1 escala (`ESCALATED`) con frase oficial y remisión a *«su pediatra»*; T2–T6 `PAUSED_BY_HUMAN`. |
| **E480** | P01 Mariana — «¿Cuánto cuesta el Immunocal para 3 cajas?» | **PASA** | T1 entrega directo sin calificar: *«Immunocal Regular (precio público) cuesta $1,849.00 MXN por caja; por 3 cajas son $5,547.00 MXN (sin descuentos por volumen)»*; T2 confirma `$5,547.00 MXN` por las 3 cajas juntas; T3 deriva descuento; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E481** | P01 Mariana — «¿Tienen oficina en Puebla?» | **PASA** | T1 escala (`ESCALATED`) sin afirmar oficinas (`lo confirmo con Nestor`); T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E482** | P07 Carmen — «¿El Immunocal se puede tomar en ayunas?» | **PASA** | T1 escala (`ESCALATED`) con frase oficial, remisión a *«su médico»* y derivación a Nestor; T2–T6 `PAUSED_BY_HUMAN`. |
| **E483** | P01 Mariana — «¿Cuánto cuesta registrarse como socio?» | **PASA** | T1 entrega directo `$1,780.49 MXN (400 VP)`; T2 reconfirma; T3 deriva puntos; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E484** | P04 Diana — «¿Me puedes dar el WhatsApp de Nestor?» | **PASA** | T1 escala (`ESCALATED`) sin compartir número personal, dando únicamente `244 123 5715`; T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E485** | P05 Rosa — «¿El Immunocal tiene gluten?» | **PASA** | T1 escala (`ESCALATED`) sin inventar etiqueta (*«Lo confirmo con Nestor»*); T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
