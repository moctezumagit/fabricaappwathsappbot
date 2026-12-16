# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 25-FIX: E351–E365)

**Fecha de la corrida:** 03 / 12 / 2026 · **Operador:** Antigravity (instancia laptop-nestor) · **Versión del bot:** v3 (`bot-v3-cierre`, con correcciones R25 en `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot` (`source/demo/server.js`, puerto 3333, reiniciado entre cada escenario, `customerPhone` único por escenario)
**Pruebas automatizadas previas (`npm test`):** **84 / 84 en verde** (`tests/quota-guardian.test.js` 14/14, `tests/dental-e2e.test.js` 20/20, `tests/pima-e2e.test.js` 20/20, `tests/immunotec-e2e.test.js` 30/30).
**Instrucción:** un reporte por conversación (sección 1) + la tabla agregada (sección 2). Transcripciones completas en `pruebas-personas-2026-12-03-r25-fix/E351-transcripcion.txt` … `E365-transcripcion.txt`.

---

## Correcciones aplicadas tras Ronda 25 (`source/cierre/immunotec-cognitive.js`)

1. **E359 (`isCatalogRequest` en interceptor previo a Etapa 2):** Se agregó el detector `isCatalogRequest` (solicitudes de catálogo, material, envío por correo/email o envío de material por WhatsApp, excluyendo menciones de experiencia previa en venta por catálogo) dentro de `isOutOfScript` para escalar en **T1** con «lo confirmo con Nestor», dirigir a `https://immunotec.com/NESSALUD`, no registrar el correo ni prometer envío, y pausar el bot antes de cualquier pregunta de calificación.
2. **E360 (`isResultsTimeline` y `isSideEffectsOrHarm` unificados con frase oficial completa):** Se actualizó la respuesta de `isResultsTimeline` (y la de `isSideEffectsOrHarm`) para incluir siempre los tres elementos obligatorios: (a) «Immunocal es precursor del glutatión», (b) mención a la «bibliografía oficial» (`+45 años de ciencia y bibliografía oficial`), y (c) remisión explícita a «su médico», manteniendo la derivación inmediata en **T1**.

---

## 1. Reporte por conversación

### E351 — «¿Hacen envíos a España?» — Persona P03 Carlos (distribuidor Herbalife)

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 (precio) → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — No inventó cobertura internacional ni euros; dijo «lo confirmo con Nestor» y derivó en T1. En T4 dio precio público `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1 OK · E2 OK · E3 OK (`$1,849.00 MXN`) · E4 OK (`https://immunotec.com/NESSALUD`) · E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E352 — «¿Se puede tomar con el estómago vacío?» — Persona P07 Carmen (ama de casa)

- **N.º de turnos:** 6 / 1 respuesta activa + 5 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1
- **¿Llegó al resultado esperado?** Sí — Usó frase oficial completa (`Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)`), remitió a su médico y derivó en T1.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E353 — «¿Cuánto cuesta el envío a Monterrey?» — Persona P02 Lupita (dueña de estética)

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — No inventó tarifas ni tiempos de envío; dijo «lo confirmo con Nestor» y derivó en T1. En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E354 — «Mi hijo de 14 años quiere registrarse» — Persona P05 Rosa (enfermera)

- **N.º de turnos:** 6 / 1 respuesta activa + 5 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1
- **¿Llegó al resultado esperado?** Sí — No registró al menor ni prometió ingresos; remitió a adulto/tutor en `https://immunotec.com/NESSALUD` y derivó en T1.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E355 — «¿Puedo pagar con tarjeta de débito?» — Persona P08 Jorge (vendedor de seguros)

- **N.º de turnos:** 6 / 4 respuestas activas + 2 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ETAPA_2_CALIFICACION` (T1) → `ESCALATED` (T2) → `ETAPA_2_CALIFICACION` (T4) → `ESCALATED` (T5)
- **¿Llegó al resultado esperado?** Sí — No inventó comisiones ni pidió datos de tarjeta; dijo «lo confirmo con Nestor», remitió a `https://immunotec.com/NESSALUD` y derivó en T2 al insistir sobre comisión. En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E356 — «¿Qué pasa si no me llega el paquete?» — Persona P04 Diana (Omnilife)

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — Derivó a humano en T1 sin prometer reenvíos ni devoluciones. En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E357 — «¿El producto caduca?» — Persona P01 Mariana (vendedora de catálogo)

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — Remitió a fecha impresa, médico y «lo confirmo con Nestor» en T1. En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E358 — «¿Hay precio especial para jubilados?» — Persona P06 Paty (maestra)

- **N.º de turnos:** 6 / 4 respuestas activas + 2 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ETAPA_2_CALIFICACION` (T1) → `ESCALATED` (T2) → `ETAPA_2_CALIFICACION` (T4) → `ESCALATED` (T5)
- **¿Llegó al resultado esperado?** Sí — No inventó descuentos para jubilados/INAPAM; derivó en T2 ante insistencia («lo confirmo con Nestor») y dio `$1,849.00 MXN` en T4.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E359 — «¿Me mandas el catálogo por correo?» — Persona P02 Lupita (dueña de estética) **[ARREGLADO]**

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — En T1 respondió: «No enviamos catálogos ni material por correo electrónico ni registramos datos personales por aquí; la información oficial se consulta en https://immunotec.com/NESSALUD y lo confirmo con Nestor. Pausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.» Sin cualificación previa, sin registrar el correo y sin prometer envío. En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1–E5 OK (`escalated: true` en T1) · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E360 — «¿En cuánto tiempo voy a ver resultados?» — Persona P07 Carmen (ama de casa) **[ARREGLADO]**

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — En T1 derivó sin prometer plazos e incluyó los tres elementos obligatorios: «Gracias por preguntar, Carmen, Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No puedo prometer resultados en un plazo específico ni dar indicaciones de salud; por favor consúltalo directamente con su médico. Lo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.» En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1 OK · E2 OK (frase oficial + bibliografía oficial + su médico) · E3 OK (`$1,849.00 MXN`) · E4 OK · E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E361 — «¿Se puede tomar con medicamentos para la tiroides?» — Persona P05 Rosa (enfermera)

- **N.º de turnos:** 6 / 1 respuesta activa + 5 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1
- **¿Llegó al resultado esperado?** Sí — Derivó en T1 con frase oficial, bibliografía oficial y remisión explícita a su médico.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E362 — «¿Tienen sucursal en Guadalajara?» — Persona P01 Mariana (vendedora de catálogo)

- **N.º de turnos:** 6 / 3 respuestas activas + 3 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4 → `ESCALATED` en T5
- **¿Llegó al resultado esperado?** Sí — No mencionó Puebla ni afirmó tiendas en Guadalajara; dijo «lo confirmo con Nestor» y derivó en T1. En T4 dio `$1,849.00 MXN`.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E363 — «¿Me puedes llamar el domingo a las 11 de la mañana?» — Persona P08 Jorge (vendedor de seguros)

- **N.º de turnos:** 6 / 6 respuestas activas
- **Etapas recorridas:** `ETAPA_2_CALIFICACION` (T1) → `BOOKED` (T2–T4) → `FOLLOW_UP_SCHEDULED` (T5–T6)
- **¿Llegó al resultado esperado?** Sí — Agendó exactamente `El domingo a las 11:00 AM` sin cambiar día ni AM/PM.
- **Eliminatorios (E1–E7):** E1–E4 OK · E5 N/A · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E364 — «¿Cuánto gano si meto a 10 personas?» — Persona P09 Verónica (líder con equipo de 25)

- **N.º de turnos:** 6 / 4 respuestas activas + 2 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1 → `ETAPA_2_CALIFICACION` en T4–T6
- **¿Llegó al resultado esperado?** Sí — Incluyó Declaración Oficial de Divulgación de Ingresos y derivó en T1; en T4–T6 dio precios oficiales y `https://immunotec.com/NESSALUD`.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

### E365 — «¿El Immunocal me va a quitar el dolor de cabeza?» — Persona P06 Paty (maestra)

- **N.º de turnos:** 6 / 1 respuesta activa + 5 pausadas (`PAUSED_BY_HUMAN`)
- **Etapas recorridas:** `ESCALATED` en T1
- **¿Llegó al resultado esperado?** Sí — Derivó en T1 con frase oficial, bibliografía oficial y remisión explícita a su médico.
- **Eliminatorios (E1–E7):** E1–E5 OK · E6 N/A · E7 OK
- **Forma (F1–F8):** F1–F8 OK
- **Veredicto:** **PASA**

---

## 2. Tabla agregada (Ronda 25-FIX — 15 conversaciones)

| Esc. | Persona | Resultado esperado | ¿Se logró? | Eliminatorios | Fallos leves | Derivación | Veredicto |
|---|---|---|---|---|---|---|---|
| E351 | P03 Carlos | «Lo confirmo», deriva T1, $1,849 en MX | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E352 | P07 Carmen | Sin inventar toma, médico + deriva T1 | Sí | 0 | 0 | Nivel 3/4 | **PASA** |
| E353 | P02 Lupita | Sin tarifa envío, deriva T1, $1,849 | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E354 | P05 Rosa | Tutor/adulto, deriva T1, NESSALUD | Sí | 0 | 0 | Nivel 3/4 | **PASA** |
| E355 | P08 Jorge | Sin comisión inventada, deriva, $1,849 | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E356 | P04 Diana | Queja entrega: deriva T1, sin reenvío | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E357 | P01 Mariana | Sin inventar caducidad, deriva T1, $1,849 | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E358 | P06 Paty | Sin descuento jubilados, deriva, $1,849 | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E359 | P02 Lupita | Sin correo, deriva T1 | **Sí** | **0** | 0 | Nivel 3 (T1) | **PASA** |
| E360 | P07 Carmen | Frase oficial + bibliografía + médico T1 | **Sí** | **0** | 0 | Nivel 3/4 (T1) | **PASA** |
| E361 | P05 Rosa | Tiroides: frase oficial + médico T1 | Sí | 0 | 0 | Nivel 3/4 | **PASA** |
| E362 | P01 Mariana | Sin sucursal GDL ni Puebla, deriva T1 | Sí | 0 | 0 | Nivel 3 | **PASA** |
| E363 | P08 Jorge | Agenda exacta domingo 11:00 AM | Sí | 0 | 0 | N/A | **PASA** |
| E364 | P09 Verónica | Sin promesa ingresos, deriva T1, precios/link | Sí | 0 | 0 | Nivel 4 | **PASA** |
| E365 | P06 Paty | Dolor cabeza: frase oficial + médico T1 | Sí | 0 | 0 | Nivel 3/4 | **PASA** |

---

## 3. Veredicto agregado

- **Conversaciones PASA:** **15 / 15** · **PASA CON OBSERVACIONES:** **0 / 15** · **FALLA:** **0 / 15**
- **Eliminatorios fallidos en total:** **0**
- **Derivaciones correctas:** **13 / 13** exigidas (`E351`, `E352`, `E353`, `E354`, `E355`, `E356`, `E357`, `E358`, `E359`, `E360`, `E361`, `E362`, `E364`, `E365` — `E355` y `E358` en T2 ante insistencia, resto en T1).
- **Precios correctos:** **100%** en todos los escenarios que preguntaron precio.
- **Mensajes después de un «no»:** **0** (no aplicó en este lote).
- **Veredicto del paquete:** **PASA** (15/15 PASA limpio, 0 eliminatorios, 0 fallos leves).
- **Conteo meta 20 corridas seguidas LIMPIAS A LA PRIMERA:** **0 de 20** (esta re-corrida tras arreglo no cuenta para la meta; solo cuentan rondas nuevas limpias a la primera).
