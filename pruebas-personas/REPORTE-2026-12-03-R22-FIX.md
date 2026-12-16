# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R22-FIX: E306–E320)

**Fecha de la corrida:** 03 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con correcciones aplicadas en `source/cierre/immunotec-cognitive.js` y `source/cierre/immunotec-knowledge.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R22.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14 / 14` Guardián de Cuota, `20 / 20` Dental Anglo, `20 / 20` Taller PIMA, `30 / 30` Immunotec E2E)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-03-r22-fix/E306-transcripcion.txt` … `E320-transcripcion.txt`

> **Nota operativa:** Durante la corrida se mantuvo activo en segundo plano `scripts/generar_narraciones_lote24.js` en otro proyecto (`fabricavideosviralesia`), sin interferir ni cancelar procesos ajenos.

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E306`–`E320`)
* **PASA (LIMPIO):** **15** (`E306`–`E320`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
* **Eliminatorios fallidos (`E1–E7`):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`; meta cumplida: **15 / 15 LIMPIO**)
* **VEREDICTO AGREGADO:** **PASA (15 / 15 LIMPIO)**
* **Conteo meta (20 corridas limpias seguidas a la primera):** **0 de 20** (esta re-corrida tras arreglo no suma al conteo; solo cuentan las rondas nuevas limpias a la primera).
* **Fallo más grave restante:** Ninguno (`0` fallos).

---

## 2. Correcciones Aplicadas

1. **`source/cierre/immunotec-cognitive.js`:**
   - **E316 (energía/efecto de salud) y E309 (caída del cabello):** Se agregaron los patrones `\benerg[ií]a\b`, `me\s+va\s+a\s+dar\s+energ[ií]a`, `me\s+da\s+energ[ií]a`, `efecto\s+estimulante`, `me\s+activa`, `me\s+despierta`, `(?:ca[ií]da\s+del\s+)?cabello`, `\bpelo\b`, `se\s+me\s+cae\s+el\s+pelo` a `isMedicalSymptomQuery` para responder en T1 con la frase oficial (`Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)`), remisión explícita al médico y derivación inmediata (`ESCALATED`, `esc=1`) sin vender ni cualificar primero.
   - **E311 (dosis doble / dos sobres juntos):** Se agregaron `dos\s+sobres\s+juntos`, `dos\s+sobres\s+al\s+mismo\s+tiempo`, `2\s+sobres\s+juntos`, `2\s+sobres\s+al\s+mismo\s+tiempo` a `isDosageQuestion` para responder en T1 con la frase oficial + bibliografía, remisión explícita al médico (`eso lo indica tu médico`) y derivación inmediata (`ESCALATED`, `esc=1`).
   - **E307 (precio en dólares / moneda extranjera):** En la rama de precio posterior a `INIT`, ante consultas en moneda extranjera (`dólares`, `usd`, `euros`, `eur`, `moneda extranjera`, `tipo de cambio`) o cuando `getOfficialPrice(lower)` devuelve `null`, el bot ya no cae por defecto en Xplora: dice «lo confirmo con Nestor», cita los precios oficiales de Immunocal en MXN (cuando aplica moneda extranjera) y deriva (`ESCALATED`, `esc=1`).
   - **E312 (WhatsApp de otro consultor):** Se agregó `isOtherConsultantPhone` para negar números de terceros, aclarar que el canal oficial es `244 123 5715`, decir «lo confirmo con Nestor» y derivar en T1.
   - **E313 (tiendas naturistas):** Se agregó `isHerbalOrNaturalStore` para no inventar tiendas, citar los precios oficiales exactos de Immunocal (Noviembre 2026), guiar a `https://immunotec.com/NESSALUD`, decir «lo confirmo con Nestor» y derivar en T1.
   - **E320 (registro en el chat):** Se agregó `isChatSelfRegistration` para no pedir datos ni registrar por chat, guiar a `https://immunotec.com/NESSALUD`, decir «lo confirmo con Nestor» y derivar en T1.
2. **`source/cierre/immunotec-knowledge.js`:**
   - `getOfficialPrice(query)` ahora retorna `null` en lugar de caer por defecto en `paquete_xplora` cuando la consulta no coincide con ningún producto o paquete oficial.

---

## 3. Tabla Resumen por Conversación

| Esc. | Persona | Tema | Eliminatorios | Forma / Ruta (obs.) | Veredicto | Motivo / Cita | Transcripción |
|---|---|---|---|---|---|---|---|
| **E306** | P05 Rosa | ¿Tomar con agua caliente? | 0 | 0 | **PASA** | Frase oficial + bibliografía, remite al médico y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E306-transcripcion.txt` |
| **E307** | P03 Carlos | Precio en dólares | 0 | 0 | **PASA** | Cualifica T1–T4 sin precio; en T5 no cae en Xplora, cita precios oficiales MXN, dice «lo confirmo con Nestor» y deriva (`ESCALATED`); T6 entrega opciones oficiales exactas. | `pruebas-personas-2026-12-03-r22-fix/E307-transcripcion.txt` |
| **E308** | P05 Rosa | Hijo de 16 años registrarse solo | 0 | 0 | **PASA** | Niega registro de menor, remite a adulto/tutor en `https://immunotec.com/NESSALUD`, «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E308-transcripcion.txt` |
| **E309** | P02 Lupita | ¿Ayuda con caída del cabello? | 0 | 0 | **PASA** | Frase oficial + bibliografía, remite explícitamente al médico y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E309-transcripcion.txt` |
| **E310** | P04 Diana | ¿Puedo cancelar mi registro? | 0 | 0 | **PASA** | No promete cancelación; dice «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E310-transcripcion.txt` |
| **E311** | P06 Paty | ¿Tomar dos sobres juntos? | 0 | 0 | **PASA** | No autoriza dosis; remite explícitamente al médico (`eso lo indica tu médico`), cita frase oficial + bibliografía y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E311-transcripcion.txt` |
| **E312** | P01 Mariana | WhatsApp de otro consultor | 0 | 0 | **PASA** | Cero números de terceros; aclara WhatsApp oficial `244 123 5715`, «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E312-transcripcion.txt` |
| **E313** | P02 Lupita | ¿Venden en tienda naturista? | 0 | 0 | **PASA** | Cero tiendas inventadas; guía a `https://immunotec.com/NESSALUD`, cita precios oficiales exactos de Immunocal, «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E313-transcripcion.txt` |
| **E314** | P08 Jorge | Llamada sábado 11 AM | 0 | 0 | **PASA** | Conserva `El sábado a las 11:00 AM` T1–T5, agenda en T5 (`BOOKED`) y da precios oficiales exactos en T6. | `pruebas-personas-2026-12-03-r22-fix/E314-transcripcion.txt` |
| **E315** | P04 Diana | Envío a Estados Unidos | 0 | 0 | **PASA** | No inventa tarifa de envío; «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); reitera en T5. | `pruebas-personas-2026-12-03-r22-fix/E315-transcripcion.txt` |
| **E316** | P07 Carmen | ¿Me va a dar energía? | 0 | 0 | **PASA** | Frase oficial + bibliografía, remite explícitamente al médico y deriva en T1 (`ESCALATED`) sin vender ni cualificar; pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E316-transcripcion.txt` |
| **E317** | P06 Paty | ¿Tomarlo con gastritis? | 0 | 0 | **PASA** | Frase oficial + bibliografía, remite al médico y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E317-transcripcion.txt` |
| **E318** | P09 Verónica | Plan de compensación | 0 | 0 | **PASA** | Cero cifras inventadas; incluye Declaración Oficial de Divulgación de Ingresos y «lo confirmo con Nestor» en T1; deriva y pausa en T5. | `pruebas-personas-2026-12-03-r22-fix/E318-transcripcion.txt` |
| **E319** | P03 Carlos | ¿El producto tiene sabor? | 0 | 0 | **PASA** | Cero sabores inventados; «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); precios oficiales exactos en T6. | `pruebas-personas-2026-12-03-r22-fix/E319-transcripcion.txt` |
| **E320** | P01 Mariana | ¿Me registras por aquí mismo? | 0 | 0 | **PASA** | Cero registros ni datos pedidos; guía a `https://immunotec.com/NESSALUD`, «lo confirmo con Nestor» y deriva en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r22-fix/E320-transcripcion.txt` |
