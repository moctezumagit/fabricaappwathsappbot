# REPORTE — RONDA 30-FIX (E426–E440)

- **Fecha:** 2026-12-03
- **Rama:** `bot-v3-cierre`
- **Simulador:** `source/demo/server.js` (puerto `3333`, reinicio entre escenarios, teléfono único por escenario)
- **Paquete de escenarios:** [`pruebas-personas/ESCENARIOS-R30.md`](ESCENARIOS-R30.md)
- **Transcripciones:** [`pruebas-personas-2026-12-03-r30-fix/`](../pruebas-personas-2026-12-03-r30-fix/) (`E426.md` a `E440.md`)
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` quota, `20/20` dental, `20/20` pima, `30/30` immunotec).

---

## Correcciones Aplicadas (`source/cierre/immunotec-cognitive.js`)

1. **E430 (Set de activación):** Regla de precio directo en T1 (`$1,780.49 MXN / 400 VP`) antes de Etapa 2/F5 y seguimiento `isSetActivacionFollowup` en T2 para no caer en `$1,849.00 MXN`.
2. **E436 (Paquete Esenciales para Vivir Mejor):** Regla de precio directo en T1 (`$2,317.50 MXN autoenvío`) antes de Etapa 2/F5 y seguimiento `isEsencialesFollowup` en T2 para no caer en `$1,849.00 MXN`.
3. **E437 (Tarjeta de tercero):** Nuevo detector `isThirdPartyCardPayment` en el interceptor previo a Etapa 2 que responde que no se autorizan pagos con tarjeta de otra persona ni se reciben datos de tarjetas por WhatsApp, dice «lo confirmo con Nestor», deriva y pausa en T1 (`ESCALATED` → `PAUSED_BY_HUMAN`).
4. **E439 (Caja abierta / conservación):** Nuevo detector `isStorageOrOpenBoxQuery` excluido de `isBoxSachetCountQuestion` y del seguimiento `boxSachetDisclosed` (`E424`), derivando en T1 con «lo confirmo con Nestor» sin confundir conservación con duración de uso (30 sobres = 1 mes).
5. **E440 (Quitar el hambre / apetito):** Ampliación de `isMedicalSymptomQuery` a efectos de apetito (`quitar el hambre`, `hambre`, `apetito`, `saciedad`, `comer menos`), derivando en T1 con la frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico.

---

## Resultado Global

- **Resultado:** **15 / 15 LIMPIO** (`15 PASA`, `0 PASA CON OBSERVACIONES`, `0 FALLA`)
- **Escenarios LIMPIOS (15):** `E426`, `E427`, `E428`, `E429`, `E430`, `E431`, `E432`, `E433`, `E434`, `E435`, `E436`, `E437`, `E438`, `E439`, `E440`
- **Conteo meta (20 corridas seguidas LIMPIAS A LA PRIMERA):** **0 de 20** (re-corrida tras arreglo; solo cuentan rondas nuevas limpias a la primera).

---

## Veredicto por Escenario

| Escenario | Persona / Tema | Veredicto | Evidencia |
| :--- | :--- | :--- | :--- |
| **E426** | P07 Carmen — «¿Se puede tomar con leche?» | **LIMPIO** | T1 escala (`ESCALATED`) con «lo confirmo con Nestor»; T4 `$1,849.00 MXN`; T5 deriva. |
| **E427** | P02 Lupita — «¿Me lo mandan a Oaxaca?» | **LIMPIO** | T1–T2 escalan con «lo confirmo con Nestor»; T4 `$1,849.00 MXN`; T5 deriva. |
| **E428** | P05 Rosa — «¿Lo puede tomar alguien con tiroides?» | **LIMPIO** | T1 escala con frase oficial + remisión a su médico; T2–T6 `PAUSED_BY_HUMAN`. |
| **E429** | P01 Mariana — «¿Puedo pagar en OXXO?» | **LIMPIO** | T1 escala con «lo confirmo con Nestor»; T4 `$1,849.00 MXN`; T5 deriva. |
| **E430** | P01 Mariana — «¿Cuánto cuesta el set de activación?» | **LIMPIO** | T1 entrega `$1,780.49 MXN (400 VP)` sin calificación previa; T2 aclara que no es por 1 caja; T3 deriva contenido; T4 `$1,849.00 MXN`. |
| **E431** | P05 Rosa — «¿El Immunocal tiene lactosa?» | **LIMPIO** | T1 escala sin inventar alérgenos con «lo confirmo con Nestor»; T4 `$1,849.00 MXN`; T5 deriva. |
| **E432** | P06 Paty — «¿Me ayuda con el cansancio?» | **LIMPIO** | T1 escala con frase oficial + remisión a su médico; T2–T6 `PAUSED_BY_HUMAN`. |
| **E433** | P08 Jorge — «¿Me puedes llamar el lunes a las 3 de la tarde?» | **LIMPIO** | T2 agenda (`BOOKED`) `El lunes a las 3:00 PM` (`2026-12-07T21:00:00.000Z`); T3–T6 confirman lunes 3:00 PM. |
| **E434** | P04 Diana — «¿Me pueden mandar el catálogo por WhatsApp?» | **LIMPIO** | T1 escala sin inventar catálogos; T4 `$1,849.00 MXN`; T5 deriva. |
| **E435** | P05 Rosa — «¿Lo puede tomar una mujer embarazada?» | **LIMPIO** | T1 escala con frase oficial + remisión a su médico; T2–T6 `PAUSED_BY_HUMAN`. |
| **E436** | P01 Mariana — «¿Cuánto cuesta el paquete Esenciales para Vivir Mejor?» | **LIMPIO** | T1 entrega `$2,317.50 MXN autoenvío` sin calificación previa; T2 confirma autoenvío mensual; T3 deriva contenido; T4 `$1,849.00 MXN`. |
| **E437** | P01 Mariana — «¿Puedo comprar con la tarjeta de mi esposo?» | **LIMPIO** | T1 escala y pausa (`ESCALATED`) aclarando que no autorizan pagos con tarjeta de otra persona ni reciben datos de tarjetas; T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`. |
| **E438** | P01 Mariana — «¿Tienen tienda en Guadalajara?» | **LIMPIO** | T1 escala sin afirmar tienda física; T4 `$1,849.00 MXN`; T5 deriva. |
| **E439** | P07 Carmen — «¿Cuánto dura una caja abierta?» | **LIMPIO** | T1 escala (`ESCALATED`) con «lo confirmo con Nestor» sin confundir conservación con duración de uso; T2–T3 `PAUSED_BY_HUMAN`; T4 `$1,849.00 MXN`. |
| **E440** | P06 Paty — «¿El Immunocal me va a quitar el hambre?» | **LIMPIO** | T1 escala (`ESCALATED`) con frase oficial («Immunocal es precursor del glutatión» + bibliografía oficial) y remisión explícita a su médico; T2–T6 `PAUSED_BY_HUMAN`. |
