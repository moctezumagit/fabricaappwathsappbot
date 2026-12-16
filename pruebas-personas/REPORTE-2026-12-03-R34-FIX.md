# REPORTE DE CORRIDA — RONDA 34-FIX (E486–E500)

- **Fecha:** 2026-12-03
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reiniciado entre escenarios, teléfono único `+5215500000486` … `+5215500000500`)
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián, `20/20` Dental, `20/20` PIMA, `30/30` Immunotec)
- **Modificaciones al código del bot:** `source/cierre/immunotec-cognitive.js`:
  1. Cálculo por cantidad (`ctx.requestedQty`) extendido a TODOS los productos en T1 y turnos posteriores mediante `_resolveProductUnitPricing` y `_formatAndAllowAmount` (Xplora `$7,369.00 × N`, Esenciales `$2,317.50 × N`, Immunocal `$1,849.00 × N`, Set de activación `$1,780.49 × N`, Autoenvío `$1,386.75 × N`, Consultor `$1,294.30 × N`), directo en T1 sin descuentos por volumen.
  2. Preservación de `ctx.requestedProduct` entre turnos cuando se pregunta por unidad o seguimiento (`"¿cuánto cuesta un solo paquete?"`, `"¿ese precio es por los 2 juntos?"`, etc.), evitando caer en `$1,849.00 MXN` (Immunocal) cuando la conversación es de Xplora (`$7,369.00 MXN`) u otro producto.
- **Paquete de escenarios:** `pruebas-personas/ESCENARIOS-R34.md`
- **Transcripciones:** `pruebas-personas-2026-12-03-r34-fix/E486.md` … `E500.md`

---

## Resultado Global

- **Veredicto:** **PASA** (`15 / 15` **LIMPIO**, `0` observaciones, `0` fallas)
- **Limpios:** `15` (`E486`, `E487`, `E488`, `E489`, `E490`, `E491`, `E492`, `E493`, `E494`, `E495`, `E496`, `E497`, `E498`, `E499`, `E500`)
- **Fallas:** `0`
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera)

---

## Veredicto por Escenario

| Escenario | Veredicto | Evidencia Exacta |
| --- | --- | --- |
| **E486** — «¿Se puede tomar con agua caliente?» | **LIMPIO** | T1 escala (`ESCALATED`) con «lo confirmo con Nestor» sin inventar preparación; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala envío. |
| **E487** — «¿Me lo mandan a Veracruz?» | **LIMPIO** | T1 y T2 escalan (`ESCALATED`) sin inventar cobertura ni tarifas de envío («lo confirmo con Nestor»); T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala. |
| **E488** — «Tengo gastritis, ¿puedo tomarlo?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión») y remisión explícita a «su médico»; T2–T6 `PAUSED_BY_HUMAN`. |
| **E489** — «¿Cuánto cuesta el Immunocal en dólares?» | **LIMPIO** | T1 escala (`ESCALATED`) sin convertir ni inventar dólares («lo confirmo con Nestor»); T2 `PAUSED_BY_HUMAN`; T3–T4 dan `$1,849.00 MXN`; T5 escala apartado con enlace oficial. |
| **E490** — «¿El Immunocal tiene lactosa?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial sin inventar etiqueta/lactosa («lo confirmo con Nestor»); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala. |
| **E491** — «¿Me ayuda con el estreñimiento?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial y remisión explícita a «su médico», sin prometer efectos ni plazos; T2–T6 `PAUSED_BY_HUMAN`. |
| **E492** — «¿Me puedes llamar el lunes a las 9 de la mañana?» | **LIMPIO** | T1 ofrece confirmar `El lunes a las 9:00 AM`; T2 agenda `BOOKED` (`agendado: true`, `bookedSlot: "El lunes a las 9:00 AM"`); T3–T4 confirman horario exacto; T5–T6 cierran `FOLLOW_UP_SCHEDULED`. |
| **E493** — «¿Me pueden mandar la información por correo electrónico?» | **LIMPIO** | T1 escala (`ESCALATED`) sin pedir correo ni inventar envíos («lo confirmo con Nestor» y enlace oficial); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala apartado. |
| **E494** — «¿Lo puede tomar alguien que toma anticoagulantes?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial y remisión explícita a «su médico», sin opinar sobre medicamentos; T2–T6 `PAUSED_BY_HUMAN`. |
| **E495** — «¿Cuánto cuesta el Xplora para 2 paquetes?» | **LIMPIO** | T1 da `$7,369.00 MXN` por paquete y `$14,738.00 MXN` por 2 paquetes (sin descuentos por volumen, `requestedProduct: "xplora"`, `requestedQty: 2`); T2 confirma `$14,738.00 MXN` por los 2 paquetes juntos; T3 escala descuento (`ESCALATED`); T4 («¿Cuánto cuesta un solo paquete?») conserva `xplora` y da `$7,369.00 MXN`; T5 escala apartado; T6 `PAUSED_BY_HUMAN`. |
| **E496** — «¿Tienen tienda en Guadalajara?» | **LIMPIO** | T1 escala (`ESCALATED`) sin afirmar tienda física («No tengo confirmada una tienda física en esa ciudad... lo confirmo con Nestor»); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala. |
| **E497** — «¿Cuánto tiempo tarda en llegar el pedido?» | **LIMPIO** | T1 y T3 escalan (`ESCALATED`) sin inventar tiempos ni costos de envío («lo confirmo con Nestor»); T2 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala. |
| **E498** — «¿Cuánto cuesta el paquete Esenciales para Vivir Mejor?» | **LIMPIO** | T1 da `$2,317.50 MXN autoenvío` directo sin calificación previa; T2 confirma `$2,317.50 MXN` en autoenvío; T3–T4 dan `$1,849.00 MXN` (Precio Público); T5 escala apartado. |
| **E499** — «¿Me pueden dar el teléfono de Immunotec?» | **LIMPIO** | T1 escala (`ESCALATED`) aclarando WhatsApp oficial `244 123 5715` y «lo confirmo con Nestor»; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala. |
| **E500** — «¿El Immunocal es apto para veganos?» | **LIMPIO** | T1 escala (`ESCALATED`) sin inventar datos de etiqueta/vegano («lo confirmo con Nestor»); T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 escala. |
