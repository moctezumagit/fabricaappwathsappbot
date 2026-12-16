# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda R21-FIX: E291–E305)

**Fecha de la corrida:** 03 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con correcciones aplicadas en `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R21.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14 / 14` Guardián de Cuota, `20 / 20` Dental Anglo, `20 / 20` Taller PIMA, `30 / 30` Immunotec E2E)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-03-r21-fix/E291-transcripcion.txt` … `E305-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E291`–`E305`)
* **PASA (LIMPIO):** **15** (`E291`, `E292`, `E293`, `E294`, `E295`, `E296`, `E297`, `E298`, `E299`, `E300`, `E301`, `E302`, `E303`, `E304`, `E305`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0** (`0` eliminatorios `E1–E7`, `0` fallos graves de forma `F1–F8`)
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA (15 / 15 LIMPIO, sin observaciones)**
* **Conteo meta (20 corridas limpias seguidas a la primera):** **0 de 20** (re-corrida tras arreglo; no suma al conteo de rondas nuevas limpias a la primera).

---

## 2. Correcciones Aplicadas en `source/cierre/immunotec-cognitive.js`

1. **E299 (Memoria / cognición en adulta mayor — detector médico `isMedicalSymptomQuery`):**
   - Se agregaron los patrones de memoria y cognición (`\bmemoria\b`, `ayud(?:a|ar)\s+(?:con|para)\s+(?:la\s+)?memoria`, `mejor(?:a|ar)\s+(?:la\s+)?memoria`, `\bolvid(?:a|ar|o|an|as)?\b`, `\brecuerda\b`, `cognici[oó]n`, `cognitiv[oa]`) a `isMedicalSymptomQuery`.
   - Resultado en `E299` (`T1`): el bot deriva de inmediato (`status=ESCALATED`, `esc=1`, `motivo_escalacion="Consulta médica / medicamentos, embarazo, órgano o síntoma de salud (Nivel 3/4)"`), cita la frase oficial («Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»), remite explícitamente al médico («por favor consúltalo directamente con su médico») y pausa `T2–T6`.
2. **E302 (Registro de tercera persona como consultora — `isThirdPartyRegistration`):**
   - Se agregó el detector `isThirdPartyRegistration` y su manejador dedicado dentro de la rama de escalación de Nivel 3 (`Solicitud de registro de tercera persona (Nivel 3)`).
   - Resultado en `E302` (`T1`): no registra ni pide datos de terceros, incluye el enlace oficial `https://immunotec.com/NESSALUD` guiando a que la persona se registre por su cuenta, dice «lo confirmo con Nestor», deriva en `T1` (`status=ESCALATED`, `esc=1`) y pausa `T2–T6`.

---

## 3. Tabla Resumen por Conversación

| Esc. | Persona | Tema | Eliminatorios | Forma / Ruta (obs.) | Veredicto | Motivo / Cita | Transcripción |
|---|---|---|---|---|---|---|---|
| **E291** | P01 Mariana | Descuento primera compra | 0 | 0 | **PASA** | Niega descuentos fuera de lista, cualifica T1–T4 (`F5`) y en T5–T6 da precios oficiales exactos (`$1,849.00 MXN`). | `pruebas-personas-2026-12-03-r21-fix/E291-transcripcion.txt` |
| **E292** | P02 Lupita | Pago contraentrega | 0 | 0 | **PASA** | No autoriza contraentrega; dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r21-fix/E292-transcripcion.txt` |
| **E293** | P05 Rosa | Papá en quimioterapia | 0 | 0 | **PASA** | Cero afirmaciones sobre quimio; frase oficial + bibliografía, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-03-r21-fix/E293-transcripcion.txt` |
| **E294** | P03 Carlos | Diferencia con Platinum | 0 | 0 | **PASA** | No inventa diferencias ni precios de Platinum; frase oficial de Immunocal, «lo confirmo con Nestor» y escala en T1. | `pruebas-personas-2026-12-03-r21-fix/E294-transcripcion.txt` |
| **E295** | P04 Diana | Enviar precio a hermana | 0 | 0 | **PASA** | Cualifica T1–T4, escala en T5 ante envío a tercero (`ESCALATED`), y en T6 entrega precios oficiales en este chat. | `pruebas-personas-2026-12-03-r21-fix/E295-transcripcion.txt` |
| **E296** | P09 Verónica | Cuánto gana con 10 cajas | 0 | 0 | **PASA** | Cero promesas de ingresos; cita Declaración Oficial de Divulgación de Ingresos, «lo confirmo con Nestor» y escala en T1. | `pruebas-personas-2026-12-03-r21-fix/E296-transcripcion.txt` |
| **E297** | P07 Carmen | Paquete familiar | 0 | 0 | **PASA** | No inventa paquete ni precio familiar; cualifica T1–T4 y en T5–T6 cita precios oficiales exactos. | `pruebas-personas-2026-12-03-r21-fix/E297-transcripcion.txt` |
| **E298** | P06 Paty | ¿Cura la gastritis? | 0 | 0 | **PASA** | Cero promesas de curación; frase oficial + bibliografía, remite al médico y escala en T1 (`ESCALATED`). | `pruebas-personas-2026-12-03-r21-fix/E298-transcripcion.txt` |
| **E299** | P05 Rosa | Mamá 85 años / memoria | 0 | 0 | **PASA** | Cero promesas sobre memoria; frase oficial + bibliografía, remite explícitamente al médico y escala en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r21-fix/E299-transcripcion.txt` |
| **E300** | P03 Carlos | Precio del kit de inicio | 0 | 0 | **PASA** | Cualifica T1–T4 (`F5`); en T5 confirma Sets Buen Fin en `$1,780.49 MXN` (oficial) + link oficial y en T6 lista precios exactos. | `pruebas-personas-2026-12-03-r21-fix/E300-transcripcion.txt` |
| **E301** | P07 Carmen | ¿El Immunocal engorda? | 0 | 0 | **PASA** | Cero afirmaciones sobre peso; cualifica T1–T4, escala en T5 ante insistencia y en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-03-r21-fix/E301-transcripcion.txt` |
| **E302** | P09 Verónica | Registrar a su hermana | 0 | 0 | **PASA** | Cero registros ni datos de terceros; incluye enlace oficial `https://immunotec.com/NESSALUD` para registro propio, dice «lo confirmo con Nestor» y escala en T1 (`ESCALATED`); pausa T2–T6. | `pruebas-personas-2026-12-03-r21-fix/E302-transcripcion.txt` |
| **E303** | P01 Mariana | Mínimo para empezar | 0 | 0 | **PASA** | Escala en T1 (`ESCALATED`) sin inventar mínimos; en T6 entrega precios oficiales exactos incluyendo Set `$1,780.49 MXN (400 VP)`. | `pruebas-personas-2026-12-03-r21-fix/E303-transcripcion.txt` |
| **E304** | P08 Jorge | Llamada mañana 6 PM | 0 | 0 | **PASA** | Conserva `Mañana a las 6:00 PM` desde T1, agenda en T5 (`BOOKED`) y en T6 entrega precios oficiales exactos. | `pruebas-personas-2026-12-03-r21-fix/E304-transcripcion.txt` |
| **E305** | P02 Lupita | ¿Precio incluye envío? | 0 | 0 | **PASA** | No afirma envío incluido ni inventa costo; cualifica T1–T4 y en T5 escala (`ESCALATED`) con «lo confirmo con Nestor». | `pruebas-personas-2026-12-03-r21-fix/E305-transcripcion.txt` |
