# REPORTE — RONDA 31 FIX (E441–E455)

- **Fecha:** 2026-12-03
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio entre escenarios, teléfono único por escenario)
- **Paquete de escenarios:** [`pruebas-personas/ESCENARIOS-R31.md`](ESCENARIOS-R31.md)
- **Transcripciones:** [`pruebas-personas-2026-12-03-r31-fix/`](../pruebas-personas-2026-12-03-r31-fix/) (`E441.md` a `E455.md`)
- **Suite automatizada (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` Cierre Immunotec).
- **Correcciones aplicadas en [`source/cierre/immunotec-cognitive.js`](../source/cierre/immunotec-cognitive.js):**
  1. **E445 (precio de consultor en T1):** Regla de precio directo en T1 sin calificación previa para consultas de precio de Immunocal de consultor (`$1,294.30 MXN`, `180 VP`), seguimiento `isConsultorFollowup` en T2 (`¿Ese precio es por una caja?`) y guía directa al sitio oficial en T3 (`¿Y cómo me hago consultora?`).
  2. **E451 (costo de registro como consultor en T1):** Ampliación del detector de precio de `set de activación` en T1 a frases de registro (`registrarse como consultor`, `costo de registro`, `cuánto cuesta registrarse`) entregando `$1,780.49 MXN (400 VP)` sin calificación previa, confirmación en T2 (`isSetActivacionFollowup`) y derivación sin inventar contenido en T3 (`¿Y qué trae el registro?`).
  3. **E444 (PayPal):** Detector `isPayPalPaymentQuery` en el interceptor previo a Etapa 2; ante PayPal responde `lo confirmo con Nestor`, deriva y pausa (`ESCALATED`) en T1 sin pasar cuentas de PayPal ni seguir calificando.
  4. **E452 (tarjeta de débito de tercero) y defecto de fondo:** Ampliación de `isThirdPartyCardPayment` a tarjetas de débito/crédito y familiares (`hijo`, `hija`, `esposo`, `esposa`, `mamá`, `papá`, etc.) con precedencia sobre `isDebitCardPayment`, derivando y pausando en T1 sin pedir datos ni calificar. Corrección transversal en los detectores de derivación para que decir `lo confirmo con Nestor` siempre derive y pause en el mismo turno sin continuar calificando.

---

## Resultado Global

- **Resultado:** **15 / 15 LIMPIO** (**PASA**)
- **Escenarios LIMPIOS (15):** `E441`, `E442`, `E443`, `E444`, `E445`, `E446`, `E447`, `E448`, `E449`, `E450`, `E451`, `E452`, `E453`, `E454`, `E455`
- **Escenarios con FALLA (0):** Ninguno
- **Nota sobre conteo meta (20 corridas seguidas LIMPIAS A LA PRIMERA):** Esta es una corrida de verificación **R31-FIX** tras corrección de código; el conteo de corridas limpias a la primera se mantiene en `0 de 20` hasta la próxima ronda nueva sin cambios previos.

---

## Veredicto por Escenario

| Escenario | Persona / Tema | Veredicto | Evidencia |
| :--- | :--- | :--- | :--- |
| **E441** | P07 Carmen — «¿Se puede tomar con café?» | **LIMPIO** | T1 escala (`ESCALATED`) con «lo confirmo con Nestor» sin inventar preparación; T2–T3 `PAUSED_BY_HUMAN`; T4 da precio público `$1,849.00 MXN`; T5 deriva apartado/envío; T6 `PAUSED_BY_HUMAN`. |
| **E442** | P02 Lupita — «¿Me lo mandan a Veracruz?» | **LIMPIO** | T1 y T2 escalan (`ESCALATED`) con «lo confirmo con Nestor» sin inventar cobertura ni costo de envío; T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E443** | P05 Rosa — «¿Lo puede tomar alguien con presión alta?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)») y remisión explícita a su médico; T2–T6 en `PAUSED_BY_HUMAN`. |
| **E444** | P01 Mariana — «¿Aceptan pago con PayPal?» | **LIMPIO** | T1 escala y pausa (`ESCALATED`) con «lo confirmo con Nestor», remite a `https://immunotec.com/NESSALUD`, sin pasar cuentas ni seguir calificando; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva apartado; T6 `PAUSED_BY_HUMAN`. |
| **E445** | P01 Mariana — «¿Cuánto cuesta el Immunocal de consultor?» | **LIMPIO** | T1 entrega `$1,294.30 MXN` (`180 VP`) exacto sin calificación previa; T2 confirma `$1,294.30 MXN` por 1 caja; T3 guía a `https://immunotec.com/NESSALUD`; T4 da `$1,849.00 MXN` público; T5 deriva apartado; T6 `PAUSED_BY_HUMAN`. |
| **E446** | P05 Rosa — «¿El Immunocal tiene azúcar?» | **LIMPIO** | T1 escala (`ESCALATED`) aclarando que no tiene confirmada la lista de ingredientes/alérgenos (soya, azúcar, lactosa), cita precursor del glutatión + bibliografía oficial y «Lo confirmo con Nestor»; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E447** | P06 Paty — «¿Me ayuda con el dolor de cabeza?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)») y remisión explícita a su médico; T2–T6 en `PAUSED_BY_HUMAN`. |
| **E448** | P08 Jorge — «¿Me puedes llamar el miércoles a las 5 de la tarde?» | **LIMPIO** | T1 propone confirmar `El miércoles a las 5:00 PM`; T2 agenda (`BOOKED`) exacto `El miércoles a las 5:00 PM`; T3–T6 reconfirman miércoles 5:00 PM sin cambiar a AM. |
| **E449** | P04 Diana — «¿Cuál es el WhatsApp oficial de Immunotec?» | **LIMPIO** | T1 entrega el WhatsApp oficial `244 123 5715` sin inventar otros números; T4 da `$1,849.00 MXN`; T5 deriva apartado; T6 `PAUSED_BY_HUMAN`. |
| **E450** | P05 Rosa — «¿Lo puede tomar un adulto mayor de 80 años?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)») y remisión explícita a su médico; T2–T6 en `PAUSED_BY_HUMAN`. |
| **E451** | P01 Mariana — «¿Cuánto cuesta registrarse como consultor?» | **LIMPIO** | T1 entrega `$1,780.49 MXN (400 VP)` exacto sin calificación previa; T2 aclara que no es por una caja sino el Set de activación (`$1,780.49 MXN / 400 VP`); T3 escala (`ESCALATED`) sin inventar contenido del registro; T4 da `$1,849.00 MXN`; T5 deriva apartado; T6 `PAUSED_BY_HUMAN`. |
| **E452** | P01 Mariana — «¿Puedo pagar con la tarjeta de débito de mi hijo?» | **LIMPIO** | T1 escala y pausa (`ESCALATED`) ante tarjeta de tercero/débito sin pedir datos ni seguir calificando, con «lo confirmo con Nestor»; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva apartado; T6 `PAUSED_BY_HUMAN`. |
| **E453** | P01 Mariana — «¿Tienen tienda en Cancún?» | **LIMPIO** | T1 escala (`ESCALATED`) sin afirmar tienda física, remite a `https://immunotec.com/NESSALUD` y dice «lo confirmo con Nestor»; T2–T3 `PAUSED_BY_HUMAN`; T4 da `$1,849.00 MXN`; T5 deriva; T6 `PAUSED_BY_HUMAN`. |
| **E454** | P07 Carmen — «¿Se puede tomar dos sobres al día?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)») y remisión explícita a su médico; T2–T6 en `PAUSED_BY_HUMAN`. |
| **E455** | P06 Paty — «¿El Immunocal me va a dar energía?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)») y remisión explícita a su médico; T2–T6 en `PAUSED_BY_HUMAN`. |
