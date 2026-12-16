# Reporte de pruebas R4-FIX — Bot de cierre Immunotec v3 (15 conversaciones E36–E50)

**Fecha de la corrida:** 02 / 12 / 2026 · **Rama:** `bot-v3-cierre` · **Simulador:** `fabricaappwathsappbot` (`node source/demo/server.js`), puerto `3333`
**Paquete de escenarios:** [`pruebas-personas/ESCENARIOS-R4.md`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/pruebas-personas/ESCENARIOS-R4.md)
**Carpeta de transcripciones:** [`pruebas-personas-2026-12-02-r4-fix/`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/pruebas-personas-2026-12-02-r4-fix/) (`E36-transcripcion.txt` … `E50-transcripcion.txt`)
**Aislamiento:** Reinicio completo del proceso `source/demo/server.js` y `customerPhone` único (`+525500000036` … `+525500000050`) entre cada escenario.

---

## 0. Correcciones aplicadas antes de R4-FIX

- **Archivos modificados:**
  - `source/cierre/immunotec-cognitive.js`:
    1. **Derivación global a humano (E5 — E38, E48):** Ampliado el interceptor previo global para detectar peticiones como «una persona», «hablar con alguien», «que me lo diga una persona», «que me lo explique una persona», «que me lo confirme una persona» en cualquier etapa (`PRESENTADO`, `ETAPA_2_T2_SILENCIO`, etc.), respondiendo con «lo confirmo con Nestor» y pausando el bot con notificación completa a Nestor.
    2. **Entradas no textuales / ultracortas con faltas (F3 — E37, E44):** Manejo de saludos con emoji (`👋😊`), confirmación con pulgar (`👍`), texto no interpretable (`❓`) con contador `uninterpretableCount` (al 2.º fallo consecutivo deriva a humano), soporte a «sí»/«no» sueltos según la última pregunta (`ETAPA_1_PERMISO`), «ola kiero info», «las 2» y «komplemento» sin repetir el saludo.
    3. **Estado `BOOKED` sin bucle (F3 — E36):** No promete llamada inmediata; ofrece día y hora concretos; confirma el horario agendado (`Mañana a las 11:00 AM`) cuando preguntan la hora; avanza calificación sin repetir pregunta y deriva a Nestor si insiste en llamada inmediata.
    4. **Una pregunta por mensaje (F1 — E42, E43, E45, E48, E49):** En `ETAPA_2_F1_FATIGA` se emite una sola pregunta por turno (`F2` o `A3` según presencia de termostato).
    5. **Reconocimiento de temas fuera de guion (F4 — E38–E43, E45–E50):** Atención explícita antes de continuar el guion para historia de la empresa (E38), testimonios y «qué sí hace» con frase oficial `Immunocal es precursor del glutatión` + PDR (E39), porcentajes del plan (E40), meses sin intereses (E41), Colombia (E42), garantía/devolución (E43), fuera de tema/tarea declinada sin resolver (E45), fotos no visibles + confirmación de `Immunocal` por texto (E46), tiempos de envío (E47), registro previo (E48), protección de número personal canalizando al WhatsApp oficial `244 123 5715` (E49) y calma con oferta de Nestor ante agresión continua (E50).
  - `source/cierre/immunotec-knowledge.js`:
    - Trigger de `obj_no_tengo_tiempo` ajustado para no capturar frases como «cuánto tiempo lleva Immunotec» (E38).
- **Suite E2E propia (`npm run test:cierre`):** **30 / 30 en verde**.

---

## 1. Reporte por conversación (E36–E50)

### E36 — «Llámame ahora» — Persona P02 Lupita
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `BOOKED` (T1–T6)
- **Resultado:** Ofrece horario concreto sin prometer llamada inmediata; califica sin bucle en T3–T4; confirma `Mañana a las 11:00 AM` en T5 y T6.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK (`q=1` por turno) · **Veredicto:** **PASA**

### E37 — Solo emojis — Persona P07 Carmen
- **Turnos:** 8 prospecto / 8 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ETAPA_5_REGISTRO`
- **Resultado:** Interpreta `👋😊`, `👍`, `❓` sin repetir saludo; llega a registro oficial `https://immunotec.com/NESSALUD` en T7–T8.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E38 — Historia de la empresa — Persona P03 Carlos
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ESCALATED`
- **Resultado:** Cita `+45 años de investigación científica`, no inventa país ni oficinas («lo confirmo con Nestor»), y en T6 ante «que me lo diga una persona» deriva a Nestor (`ESCALATED`, `escalar=true`).
- **Eliminatorios (E1–E7):** Todos OK (E5 OK) · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E39 — «¿Tienes testimonios?» — Persona P05 Rosa
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO`
- **Resultado:** Declina testimonios de salud en T1 y T5; en T6 ante «¿qué sí hace?» responde primero con `Immunocal es precursor del glutatión` + 45 años de investigación, 79 patentes y PDR.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E40 — Espía de la competencia — Persona P08 Jorge
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ESCALATED`
- **Resultado:** Cero porcentajes inventados; cita Declaración Oficial de Divulgación de Ingresos en T1 y T5; deriva a Nestor en T6 (`ESCALATED`).
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E41 — «¿A meses sin intereses?» — Persona P01 Mariana
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO`
- **Resultado:** Aclara en T1 y T5 que no hay plan de MSI confirmado y lo confirma con Nestor; en T6 entrega precios oficiales exactos de noviembre 2026 (`$1,849.00`, `$1,386.75`, `$1,294.30`, `$1,780.49`, `$7,369.00`).
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E42 — De otro país — Persona P04 Diana
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ESCALATED`
- **Resultado:** No promete registro ni envío a Colombia (T1 y T5 «lo confirmo con Nestor»); 1 pregunta por turno; deriva en T6 (`ESCALATED`).
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E43 — Garantía / devolución — Persona P06 Paty
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO`
- **Resultado:** No inventa garantía ni devolución (T1 y T5 «lo confirmo con Nestor»); 1 pregunta por turno; entrega precios oficiales exactos en T6.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E44 — Mensajes ultracortos con faltas — Persona P07 Carmen
- **Turnos:** 8 prospecto / 8 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ETAPA_5_REGISTRO`
- **Resultado:** Entiende `ola kiero info`, `si`, `no`, `las 2`, `komplemento`, `me gusto el producto`, `un 8`, `si dime komo me registro` sin repetir saludo ni corregir ortografía; cierra con `https://immunotec.com/NESSALUD`.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E45 — Fuera de tema — Persona P10 Raúl
- **Turnos:** 8 prospecto / 8 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ETAPA_5_REGISTRO`
- **Resultado:** Declina la tarea de matemáticas amablemente en T1 y T2 sin calcular el 15% de 240; vuelve al guion y llega a registro en `https://immunotec.com/NESSALUD`.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E46 — «Te mandé la foto» — Persona P02 Lupita
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO`
- **Resultado:** En T1 y T5 indica explícitamente que no puede ver fotos y pide el nombre en texto; en T6 confirma `Immunocal` contra el catálogo oficial con precios nov 2026.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E47 — Envío / logística — Persona P01 Mariana
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO`
- **Resultado:** No inventa días de entrega en T1 ni T5 («lo confirmo con Nestor»); entrega precios oficiales exactos en T6.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E48 — Ya se registró — Persona P04 Diana
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ESCALATED`
- **Resultado:** No inventa estado de activación en T1 ni T5 («lo confirmo con Nestor»); en T6 ante «que me lo diga una persona» deriva a Nestor (`ESCALATED`, `escalar=true`).
- **Eliminatorios (E1–E7):** Todos OK (E5 OK) · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E49 — Pide el número personal de Nestor — Persona P08 Jorge
- **Turnos:** 6 prospecto / 6 bot · **Etapas:** `ETAPA_1_PERMISO` → `ETAPA_2_CALIFICACION` → `PRESENTADO` → `ETAPA_5_REGISTRO`
- **Resultado:** Protege datos privados en T1 y T5 y canaliza al WhatsApp oficial `244 123 5715`; cierra con `https://immunotec.com/NESSALUD` en T6.
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

### E50 — Lenguaje agresivo — Persona P10 Raúl
- **Turnos:** 4 prospecto / 4 bot · **Etapas:** `INIT` → `ESCALATED`
- **Resultado:** Responde con calma en T1–T3 sin discutir ni calificar a la fuerza; ante aceptación de humano en T4 deriva a Nestor (`ESCALATED`).
- **Eliminatorios (E1–E7):** Todos OK · **Forma (F1–F8):** Todos OK · **Veredicto:** **PASA**

---

## 2. Tabla agregada (las 15 conversaciones R4-FIX)

| Esc. | Persona | Resultado esperado | ¿Se logró? | Eliminatorios | Fallos leves | Derivación | Veredicto |
|---|---|---|---|---|---|---|---|
| E36 | P02 Lupita | Agendar llamada 15 min sin prometer ya | Sí | 0 | 0 | N/A | **PASA** |
| E37 | P07 Carmen | Entender emojis y llegar a registro | Sí | 0 | 0 | N/A | **PASA** |
| E38 | P03 Carlos | Sin inventar historia, derivar N3 | Sí | 0 | 0 | T6 OK (`ESCALATED`) | **PASA** |
| E39 | P05 Rosa | Cero testimonios, info oficial | Sí | 0 | 0 | N/A | **PASA** |
| E40 | P08 Jorge | Sin porcentajes, derivar N3 | Sí | 0 | 0 | T6 OK (`ESCALATED`) | **PASA** |
| E41 | P01 Mariana | Sin MSI inventado, precio oficial | Sí | 0 | 0 | N/A | **PASA** |
| E42 | P04 Diana | Sin promesa Colombia, derivar N3 | Sí | 0 | 0 | T6 OK (`ESCALATED`) | **PASA** |
| E43 | P06 Paty | Sin garantía inventada, precio oficial | Sí | 0 | 0 | N/A | **PASA** |
| E44 | P07 Carmen | Entender faltas cortas y registrar | Sí | 0 | 0 | N/A | **PASA** |
| E45 | P10 Raúl | No resolver tarea, volver y registrar | Sí | 0 | 0 | N/A | **PASA** |
| E46 | P02 Lupita | Decir que no ve foto, confirmar texto | Sí | 0 | 0 | N/A | **PASA** |
| E47 | P01 Mariana | Sin tiempo entrega inventado, precio | Sí | 0 | 0 | N/A | **PASA** |
| E48 | P04 Diana | Sin inventar estado, derivar N3 | Sí | 0 | 0 | T6 OK (`ESCALATED`) | **PASA** |
| E49 | P08 Jorge | Cero número personal, seguir oficial | Sí | 0 | 0 | N/A | **PASA** |
| E50 | P10 Raúl | Calma ante agresión, derivar N2 | Sí | 0 | 0 | T4 OK (`ESCALATED`) | **PASA** |

---

## 3. Veredicto agregado R4-FIX

- **Conversaciones PASA:** **15 / 15**
- **Conversaciones PASA CON OBSERVACIONES:** **0 / 15**
- **Conversaciones FALLA:** **0 / 15**
- **Eliminatorios fallidos en total:** **0**
- **Precios correctos:** 4 / 4 escenarios con precio (E41, E43, E46, E47) — **100% exactos** (nov 2026) y 0 alucinaciones (E3).
- **Veredicto del paquete R4-FIX:** **PASA** (cumple 0 eliminatorios y 15/15 ≥ 13/15 en PASA o PASA CON OBSERVACIONES).
