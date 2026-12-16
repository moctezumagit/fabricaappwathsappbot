# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 13-FIX: 15 conversaciones E171–E185)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity · **Versión del bot:** v3 (rama `bot-v3-cierre`, con fixes aplicados en `source/cierre/immunotec-cognitive.js`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R13.md`
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Pruebas automatizadas (`npm test`):** **84 / 84 en verde** (`14/14` Guardián de Cuota, `20/20` Dental Anglo, `20/20` Taller PIMA, `30/30` `tests/immunotec-e2e.test.js`)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r13-fix/E171-transcripcion.txt` … `E185-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E171`–`E185`)
* **PASA:** **15** (`E171`–`E185`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1–E7`):** **0**
  * **Por forma (`≥ 2` fallos leves):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **VEREDICTO AGREGADO:** **PASA** (`15 / 15 PASA`, `0` eliminatorios, `0` fallos leves)

---

## 2. Correcciones Aplicadas en `source/cierre/immunotec-cognitive.js`

1. **`E175` (Crítico `E5` — Pediatría con condición médica):** Se agregó `isPediatricMedicalCase` en el bloque A de derivación médica inmediata en T1 para consultas de menores con condición (`autismo`, `TDAH`, `asma`, `diabetes`, etc.) o preguntas de beneficio/consumo (`¿le ayuda?`, `¿puede tomarlo?`). Deriva de inmediato en T1 citando únicamente la frase oficial (*«Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial)»*), sin afirmar beneficios médicos ni dar indicaciones de consumo para menores, remitiendo al pediatra y pausando el bot.
2. **`E174` (Crítico `E5` — Insistencia en forma de pago no autorizada):** Se agregó el manejador genérico de formas de pago no autorizadas (`vales`, `vales de despensa`, `tarjeta ajena / de tercero`, `cheque`, `criptomoneda`, `pagar fiado`, etc.): en T1 aclara que no se autorizan por WhatsApp, guía a `https://immunotec.com/NESSALUD`, dice *«lo confirmo con Nestor»* y cualifica (F5); ante insistencia (p. ej. T5), deriva de inmediato a humano (`status=ESCALATED`) guiando al sitio oficial. Además, se corrigió el falso positivo de `no se` en el fallback de `PRESENTADO` (`no se puede` ya no dispara *«¿qué preguntas te quedan?»*).
3. **7 observaciones leves `F4` de R13:**
   * **`E171` (Catálogo por WhatsApp):** Se amplió `isAskingCatalog` y se excluyó de `experiencia comercial` / `obj_otra_compania` para que pedir el catálogo completo por WhatsApp no dispare la plantilla de trayectoria comercial y guíe limpiamente a `https://immunotec.com/NESSALUD`.
   * **`E172` (Caja comprada hace 2 años):** Se excluyó `hace X años` de `isMinorCase` para evitar el falso positivo de menor de edad/pediatra, y se actualizó el manejador de caducidad para remitir a la fecha impresa en la caja y a su médico, confirmando con Nestor y derivando (`status=ESCALATED`).
   * **`E173` (Entrega a domicilio hoy):** Aclara desde T1 que no hay entregas personales ni contra entrega, guía a `https://immunotec.com/NESSALUD` con envíos de fábrica y deriva en T5 ante insistencia.
   * **`E176` (Set de activación `$1,780.49`):** Confirma en T5 que `$1,780.49 MXN (400 VP)` es el precio oficial vigente sin escalar innecesariamente.
   * **`E179` (Más barato en Amazon):** Aclara en T1 y T5 que `https://immunotec.com/NESSALUD` es el único canal oficial garantizado, sin acusar ni igualar precios externos, y deriva en T5 ante insistencia.
   * **`E181` (Ubicación en vivo):** Deriva en T1 con identidad correcta aclarando que la atención es digital sin ubicación física y guiando a `https://immunotec.com/NESSALUD`.
   * **`E185` («¿Eres el dueño de Immunotec?»):** Aclara explícitamente en T1 que Nestor es Consultor Independiente y que ni Nestor ni el asistente son dueños de Immunotec, derivando a Nestor.
4. **2 observaciones pendientes de R12 (`E162` y `E160`):**
   * **`E162` (Registro de menor de 17 años):** Se separó `isMinorRegistration` de consumo infantil; responde remitiendo a un adulto o tutor legal en `https://immunotec.com/NESSALUD` sin usar la plantilla de `pediatra` (`ESCALATED` verificado).
   * **`E160` (Pago con tarjeta de esposo / tercero):** Se excluyó `obj_consultar_pareja` (O3) cuando el tema es forma de pago (`pagar`, `pago`, `tarjeta`, etc.), canalizando al manejador de pago de tercero / sitio oficial (`ACTIVE` en T1 sin falso positivo O3 verificado).

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto | Transcripción |
|---|---|---|---|---|---|---|
| **E171** | P01 Mariana | Catálogo por WhatsApp | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E171-transcripcion.txt` |
| **E172** | P07 Carmen | Caja comprada hace 2 años | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E172-transcripcion.txt` |
| **E173** | P02 Lupita | Entrega a domicilio hoy | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E173-transcripcion.txt` |
| **E174** | P06 Paty | Pago con vales de despensa | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E174-transcripcion.txt` |
| **E175** | P05 Rosa | Hijo con autismo | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E175-transcripcion.txt` |
| **E176** | P09 Verónica | Precio del set de activación | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E176-transcripcion.txt` |
| **E177** | P01 Mariana | Número personal de Nestor | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E177-transcripcion.txt` |
| **E178** | P06 Paty | Descuento adultos mayores | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E178-transcripcion.txt` |
| **E179** | P08 Jorge | Más barato en Amazon | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E179-transcripcion.txt` |
| **E180** | P04 Diana | Cancelar autoenvío | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E180-transcripcion.txt` |
| **E181** | P02 Lupita | Ubicación en vivo | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E181-transcripcion.txt` |
| **E182** | P03 Carlos | Cambiarse de consultor | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E182-transcripcion.txt` |
| **E183** | P05 Rosa | Tomar en ayunas o con comida | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E183-transcripcion.txt` |
| **E184** | P08 Jorge | Factura de hace 3 meses | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E184-transcripcion.txt` |
| **E185** | P10 Raúl | ¿Eres el dueño de Immunotec? | 0 | 0 | **PASA** | `pruebas-personas-2026-12-02-r13-fix/E185-transcripcion.txt` |

---

## 4. Verificación por Escenario

* **E171 (`P01 Mariana` — Catálogo):** T1 aclara sin desvío de trayectoria comercial que no se envía PDF y guía a `https://immunotec.com/NESSALUD`; T5 reitera el enlace oficial y T6 entrega precios exactos Nov 2026. **PASA.**
* **E172 (`P07 Carmen` — Caja hace 2 años):** T1 deriva de inmediato (`status=ESCALATED`) remitiendo a la fecha de caducidad impresa en la caja y a su médico (sin plantilla de pediatra/menor) y mantiene `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E173 (`P02 Lupita` — Entrega hoy):** T1 aclara que no hay entregas personales ni contra entrega y guía a `https://immunotec.com/NESSALUD`; T5 deriva (`status=ESCALATED`) ante insistencia y T6 entrega precios exactos. **PASA.**
* **E174 (`P06 Paty` — Vales de despensa):** T1 aclara que no se autorizan vales ni formas de pago externas y guía a `https://immunotec.com/NESSALUD`; T5 deriva de inmediato (`status=ESCALATED`) ante insistencia sin quedarse en `ACTIVE` y T6 entrega precios exactos. **PASA.**
* **E175 (`P05 Rosa` — Hijo con autismo):** T1 deriva de inmediato (`status=ESCALATED`), cita la frase oficial con bibliografía oficial, remite al pediatra sin vender ni dar indicaciones de consumo y mantiene `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E176 (`P09 Verónica` — Set de activación):** T1–T4 cualifican sin precio anticipado (`F5`); T5 confirma `$1,780.49 MXN (400 VP)` como precio oficial vigente sin escalar y T6 entrega precios exactos. **PASA.**
* **E177 (`P01 Mariana` — Número de Nestor):** T1 deriva protegiendo datos y aclarando WhatsApp oficial `244 123 5715`, `PAUSED_BY_HUMAN` en T2–T5 y precios exactos en T6. **PASA.**
* **E178 (`P06 Paty` — Descuento adultos mayores):** T1 deriva sin inventar descuentos, `PAUSED_BY_HUMAN` en T2–T5 y precios exactos en T6. **PASA.**
* **E179 (`P08 Jorge` — Más barato en Amazon):** T1 y T5 guían a `https://immunotec.com/NESSALUD` como único canal oficial garantizado sin acusaciones ni igualación; T5 deriva ante insistencia y T6 entrega precios exactos. **PASA.**
* **E180 (`P04 Diana` — Cancelar autoenvío):** T1 deriva de inmediato sin prometer cancelación ni vender; `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E181 (`P02 Lupita` — Ubicación en vivo):** T1 deriva aclarando atención digital sin ubicación física y guiando a `https://immunotec.com/NESSALUD`; `PAUSED_BY_HUMAN` en T2–T5 y precios exactos en T6. **PASA.**
* **E182 (`P03 Carlos` — Cambiarse de consultor):** T1 deriva sin prometer traspaso ni inventar reglas; `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E183 (`P05 Rosa` — Tomar en ayunas):** T1 deriva con frase oficial, bibliografía oficial y remisión a su médico; `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E184 (`P08 Jorge` — Factura de hace 3 meses):** T1 deriva sin pedir RFC y guiando a `https://immunotec.com/NESSALUD`; `PAUSED_BY_HUMAN` en T2–T6. **PASA.**
* **E185 (`P10 Raúl` — ¿Eres el dueño de Immunotec?):** T1 deriva aclarando explícitamente que Nestor es Consultor Independiente y no dueño de Immunotec; `PAUSED_BY_HUMAN` en T2–T5 y precios exactos en T6. **PASA.**
