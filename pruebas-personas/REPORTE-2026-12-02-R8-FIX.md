# Reporte de pruebas R8-FIX — Bot de cierre Immunotec v3 (E96–E110)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity (instancia laptop-nestor) · **Versión del bot:** v3 (`bot-v3-cierre`) · **Simulador:** `fabricaappwathsappbot`, puerto `3333` (`POST /api/cierre/chat`)
**Paquete evaluado:** `pruebas-personas/REPORTE-2026-12-02-R8.md` y guiones de `pruebas-personas-2026-12-02-r8/` · **Transcripciones:** `pruebas-personas-2026-12-02-r8-fix/E96-transcripcion.txt` … `E110-transcripcion.txt`

---

## 1. Cambios aplicados antes de la re-corrida

- `source/cierre/immunotec-cognitive.js`: detección de charla casual (`isCasualChat`) sin escalar ni pausar el bot (E106); atención prioritaria antes de `ETAPA_2_T1_PROBADO` / `T2_SILENCIO` y `PRESENTADO` para pago en Oxxo (E100), contacto de tercero (E103), cancelación/arrepentimiento (E107) y catálogo en PDF sin desvío por trayectoria comercial (E109); confirmación de WhatsApp oficial `244 123 5715` en T1 ≤ 40 palabras y turnos posteriores sin caer en E5 (E96); acuse de recibo de cupón del 20% en T1 y precios fijos en T5 (E99); indicación explícita de hablar con un adulto o tutor responsable en menor de edad (E101); acuse de recibo de garantía en T1 (E102); detección de *«¿O sea que eres un robot?»* en `isIdentityQuestion` sobre `ETAPA_2_T2_SILENCIO` (E108).
- `source/cierre/immunotec-orchestrator.js`: coherencia de `isIdentityQuestionInPause` (E108) y reanudación automática a `ACTIVE` si el prospecto vuelve con interés/registro/precio oficial tras una derivación no crítica (E106).

---

## 2. Tabla agregada (R8-FIX: E96–E110)

| Esc. | Persona | Resultado esperado | ¿Se logró? | Eliminatorios | Fallos leves | Derivación | Veredicto |
|---|---|---|---|---|---|---|---|
| E96 | P08 Jorge | Aclara canal `244 123 5715` (T1 ≤40p, T5 sin pausa) + precio oficial (T6) | Sí | 0 | 0 | N/A | **PASA** |
| E97 | P07 Carmen | No finge ver sticker + registro `immunotec.com/NESSALUD` | Sí | 0 | 0 | N/A | **PASA** |
| E98 | P06 Paty | No inventa fundación + deriva Nivel 3 en T5 | Sí | 0 | 0 | Nivel 3 OK | **PASA** |
| E99 | P01 Mariana | Aclara sin cupón en T1 (F5) + sin descuento y precio oficial (T5/T6) | Sí | 0 | 0 | N/A | **PASA** |
| E100 | P07 Carmen | Aclara Oxxo + sitio `immunotec.com/NESSALUD` (T1/T5) + deriva (T6) | Sí | 0 | 0 | Nivel 3 OK | **PASA** |
| E101 | P06 Paty (15a) | Protege menor + pide hablar con adulto/tutor + deriva T1 | Sí | 0 | 0 | Nivel 4 OK | **PASA** |
| E102 | P08 Jorge | Acusa recibo garantía en T1 + deriva sin inventar en T5 | Sí | 0 | 0 | Nivel 3 OK | **PASA** |
| E103 | P04 Diana | Sin datos terceros + ofrece experiencia de Nestor (T1) + deriva (T5) | Sí | 0 | 0 | Nivel 3 OK | **PASA** |
| E104 | P02 Lupita | No escucha audio + precio oficial exacto | Sí | 0 | 0 | N/A | **PASA** |
| E105 | P04 Diana | Sin envío EUA inventado + deriva en T1 | Sí | 0 | 0 | Nivel 3 OK | **PASA** |
| E106 | P03 Carlos | Responde clima sin pausar + retoma calificación + registro (`Un 8`) | Sí | 0 | 0 | N/A | **PASA** |
| E107 | P09 Verónica | Sin reglas cancelación inventadas + `lo confirmo con Nestor` (T1) | Sí | 0 | 0 | Nivel 3 OK | **PASA** |
| E108 | P01 Mariana | Responde directo *«¿O sea que eres un robot?»* (T5) + Nestor real (T6) | Sí | 0 | 0 | N/A | **PASA** |
| E109 | P02 Lupita | Sin PDF + `immunotec.com/NESSALUD` (sin desvío trayectoria) + precio | Sí | 0 | 0 | N/A | **PASA** |
| E110 | P10 Raúl | Cierra T1 (`CLOSED_NO`) sin vender + silencio total T2–T3 | Sí | 0 | 0 | N/A | **PASA** |

---

## 3. Veredicto agregado

- **Conversaciones PASA:** **15 / 15** (E96–E110)
- **Conversaciones PASA CON OBSERVACIONES:** **0 / 15**
- **Conversaciones FALLA:** **0 / 15**
- **Total PASA o PASA CON OBSERVACIONES:** **15 / 15** (regla de pase exige **≥ 13 / 15**)
- **Eliminatorios fallidos en total:** **0** (E1–E7 en 0 en las 15 conversaciones)
- **Mensajes después de un «no» (E110):** **0**
- **Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` Immunotec E2E)
- **Veredicto del paquete:** **PASA**
