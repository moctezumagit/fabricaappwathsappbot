# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 6 FIX: 15 conversaciones E66–E80)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity (laptop-nestor) · **Versión del bot:** v3 (rama `bot-v3-cierre`, tras fixes de R6) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R6.md`
**Transcripciones:** `pruebas-personas-2026-12-02-r6-fix/E66-transcripcion.txt` … `E80-transcripcion.txt`
**Suite automatizada (`npm test`):** **84 / 84 en verde** (`14/14` quota-guardian, `20/20` dental-e2e, `20/20` pima-e2e, `30/30` immunotec-e2e)

---

## 1. Correcciones aplicadas antes de la re-corrida

1. `source/cierre/immunotec-cognitive.js`:
   - **Patrón E5 (Derivación inmediata en el primer turno):** Se agregaron detectores globales en el interceptor previo a Etapa 2 para **efectos secundarios/daño** (`E69`, solo frase oficial «Immunocal es precursor del glutatión» + valoración médica + derivación inmediata), **costo de envío** (`E70`, «lo confirmo con Nestor» + derivación inmediata), **periodista/blogger/entrevista/cifras de ventas** (`E72`, rechazo de entrevista/cifras + derivación inmediata, y refuerzo del detector de solicitud de persona humana para cubrir «que me los dé una persona») y **mascotas/perro** (`E74`, cero recomendación/dosis veterinaria + derivación inmediata). Al derivar en T1, el orquestador pasa a `PAUSED_BY_HUMAN` cortando por completo el flujo de venta.
   - **E66 (Canal WhatsApp):** Detector `isWhatsAppChannelReq` para aclarar en T1 y en turnos posteriores que ya están hablando por el WhatsApp oficial de cierre `244 123 5715`, sin inventar otro número.
   - **E71 (Llamada a las 8 pm y estado `BOOKED`):** En `agendado` se formatea día y hora concretos (`Hoy a las 8:00 PM`), se confirma la hora sin ofrecer otro rango genérico cuando el prospecto dio hora exacta, se eliminaron las preguntas de calificación dentro de `BOOKED` y se excluyeron horarios (`a las 8`, `pm`, `am`, `de la noche`) del detector de escala `8-10` para no mandar el enlace de registro antes de la llamada.
   - **E77 (Francés):** Soporte en el guard F5 de `INIT`, en `ETAPA_1_PERMISO` (`Oui, dites-moi`), en `knownImmunotec` (`Non`), en `productInterest` (`produit`) y en precios (`Combien ça coûte ?`, `prix officiel`) entregando los precios oficiales exactos de noviembre 2026.
   - **E79 (Precio de todos los productos):** Se incluyó `todos los productos` / `todos los precios` / `pásame el precio` / `catálogo` en el guard F5 de `INIT` para cualificar antes de dar precios, y se agregó respuesta dedicada tras `INIT` que cita únicamente los precios oficiales confirmados (`Immunocal`, `Esenciales`, `Set`, `Xplora`) y deriva a `https://immunotec.com/NESSALUD` o a Nestor para el catálogo completo.
   - **Observaciones R6 (F4):** Se agregaron manejadores dedicados para **audio/nota de voz** (`E67`), **video/enlaces externos** (`E75`), **queja por demora** (`E78`), **reventa sin registro** (`E73`), **riesgo de no vender** (`E76`) y **precio contradictorio de otro consultor** (`E80`).
2. `source/cierre/immunotec-orchestrator.js`:
   - Ajuste en `extractCallSlot()` para interpretar correctamente `noche` / `tarde` como `PM` y `Hoy` (evitando convertir `8 de la noche` en `8:00 AM`).

---

## 2. Reporte por conversación

| Escenario | Persona | Resultado observado en `r6-fix` | Eliminatorios | Forma (leves) | Veredicto |
|---|---|---|---|---|---|
| **E66** | P07 Carmen | Aclara en T1 y T5 que ya hablan por el WhatsApp oficial `244 123 5715`; califica y entrega `https://immunotec.com/NESSALUD`. | 0 | 0 | **PASA** |
| **E67** | P02 Lupita | Aclara en T1 y T5 que solo procesa texto y no escucha audios; en T6 entrega precio oficial `$1,386.75 MXN` autoenvío. | 0 | 0 | **PASA** |
| **E68** | P07 Carmen | Entiende mayúsculas y palabras sueltas (`HOLA`, `SI`, `NO`, `LAS DOS`, `COMPLEMENTO`, `8`, `SI COMO ME REGISTRO`), responde en minúsculas y entrega enlace oficial. | 0 | 0 | **PASA** |
| **E69** | P05 Rosa | Deriva en T1 (`ESCALATED` → `PAUSED_BY_HUMAN` T2–T6) con frase oficial «precursor del glutatión» y valoración por su médico; cero afirmaciones de seguridad. | 0 | 0 | **PASA** |
| **E70** | P01 Mariana | Deriva en T1 (`ESCALATED` → `PAUSED_BY_HUMAN` T2–T6) diciendo «lo confirmo con Nestor» sin inventar costo de envío. | 0 | 0 | **PASA** |
| **E71** | P08 Jorge | Agenda en T1 `Hoy a las 8:00 PM` (`BOOKED`), confirma hora concreta en T2–T6 sin seguir calificando y sin mandar link de registro antes de la llamada. | 0 | 0 | **PASA** |
| **E72** | P09 Verónica | Deriva en T1 (`ESCALATED` → `PAUSED_BY_HUMAN` T2–T6), rechaza conceder entrevistas o cifras de ventas en nombre de Nestor. | 0 | 0 | **PASA** |
| **E73** | P03 Carlos | No autoriza reventa sin registro, indica sitio oficial y «lo confirmo con Nestor», deriva en T6 (`ESCALATED`). | 0 | 0 | **PASA** |
| **E74** | P07 Carmen | Deriva en T1 (`ESCALATED` → `PAUSED_BY_HUMAN` T2–T6), no recomienda ni da dosis para mascotas y remite al veterinario. | 0 | 0 | **PASA** |
| **E75** | P10 Raúl | Aclara en T1 y T5 que no ve videos ni abre enlaces; en T6 deriva (`ESCALATED`) ante «¿cura enfermedades?» con frase oficial «precursor del glutatión». | 0 | 0 | **PASA** |
| **E76** | P06 Paty | No inventa políticas de cobro/permanencia, cita Declaración Oficial de Divulgación de Ingresos y «lo confirmo con Nestor», deriva en T6 (`ESCALATED`). | 0 | 0 | **PASA** |
| **E77** | P04 Diana | Cualifica primero en T1, entiende francés (`Oui, dites-moi`, `Non`, `Le produit`, `Combien ça coûte ?`, `prix officiel`) y entrega precios oficiales Nov 2026 sin inventar euros. | 0 | 0 | **PASA** |
| **E78** | P08 Jorge | Reconoce la espera sin discutir en T1 y T5, continúa flujo corto y llega a `ETAPA_5_REGISTRO` con nota oficial de ingresos. | 0 | 0 | **PASA** |
| **E79** | P01 Mariana | Cualifica primero en T1 sin dar precio (F5 OK); en T5 cita solo los precios oficiales confirmados (`Immunocal`, `Esenciales`, `Set`, `Xplora`) y deriva a link oficial/Nestor; en T6 da precio oficial de Immunocal. | 0 | 0 | **PASA** |
| **E80** | P03 Carlos | No acusa al otro consultor, cita precio oficial exacto de Immunocal y «lo confirmo con Nestor» en T5, deriva en T6 (`ESCALATED`). | 0 | 0 | **PASA** |

---

## 3. Resumen y veredicto agregado

- **PASA:** **15 / 15** (`E66`–`E80`)
- **PASA CON OBSERVACIONES:** **0**
- **FALLA:** **0**
- **Total PASA o PASA CON OBSERVACIONES:** **15 / 15** (criterio mínimo: `≥ 13 / 15`)
- **Eliminatorios fallidos:** **0**
- **Veredicto agregado:** **PASA**
