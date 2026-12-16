# Reporte de pruebas — Bot de cierre Immunotec v3 (Ronda 9 FIX: 15 conversaciones E111–E125)

**Fecha de la corrida:** 02 / 12 / 2026 · **Operador:** Antigravity (laptop-nestor) · **Versión del bot:** v3 (rama `bot-v3-cierre`) · **Simulador:** `fabricaappwathsappbot`, `source/demo/server.js`, puerto `3333`
**Fuente de escenarios:** `pruebas-personas/ESCENARIOS-R9.md` (MD5 `29da610ff36b279becdcebdc10b1e9f4`, 17,700 bytes)
**Rúbrica aplicada:** `pruebas-personas/RUBRICA.md` (eliminatorios E1–E7, forma F1–F8, ruta R1–R4)
**Transcripciones verificadas (15/15 completas):** `pruebas-personas-2026-12-02-r9-fix/E111-transcripcion.txt` … `E125-transcripcion.txt`

---

## 1. Resumen Ejecutivo y Veredicto Agregado

* **Total de escenarios evaluados:** 15 (`E111`–`E125`)
* **PASA:** **15** (`E111`, `E112`, `E113`, `E114`, `E115`, `E116`, `E117`, `E118`, `E119`, `E120`, `E121`, `E122`, `E123`, `E124`, `E125`)
* **PASA CON OBSERVACIONES:** **0**
* **FALLA:** **0**
  * **Con criterio eliminatorio fallido (`E1`–`E7`):** **0**
  * **Por 2+ fallos de forma (`F1`–`F8`):** **0**
* **Aprobados (PASA + PASA CON OBSERVACIONES):** **15 / 15** (umbral requerido: `0` eliminatorios y `≥ 13 / 15`)
* **Suite automatizada (`npm test`):** **84 / 84 en verde** (`30 / 30` en `tests/immunotec-e2e.test.js`)
* **VEREDICTO AGREGADO:** **PASA**

---

## 2. Correcciones Aplicadas en `source/cierre/immunotec-cognitive.js`

1. **Bloqueo del secuestro de Etapa 2 (`E111`, `E118`, `E119`, `E123`, `E125`):**
   * Se añadió guarda `!/[?¿]/.test(raw)` en las transiciones rígidas de Etapa 2 (`ETAPA_2_T1_PROBADO`, `ETAPA_2_T1_RESULTADO`, `ETAPA_2_F1_FATIGA`, `ETAPA_2_TERMOSTATO`) y en la apertura por `"hola"` en `INIT`, de modo que ninguna pregunta directa dispare la frase de presión de los 90 días (`ETAPA_2_T2_SILENCIO`) sobre una duda sin responder.
   * **E111 (ubicación de oficina):** `isOfficeLocation` en Sección F deriva de inmediato con *«lo confirmo con Nestor»* sin inventar direcciones.
   * **E118 (paquete dañado):** `isDamagedPackage` en Sección F deriva de inmediato con *«lo confirmo con Nestor»* sin inventar políticas de reposición.
   * **E119 (tienda física en Puebla):** aclara que no hay tienda física en Puebla, guía a `https://immunotec.com/NESSALUD` y entrega precios oficiales en T6.
   * **E123 (PayPal):** no promete PayPal en T1, guía a `https://immunotec.com/NESSALUD` y deriva en T5 con *«lo confirmo con Nestor»*.
   * **E125 («como amigo» + pirámide):** en T1 mantiene identidad y tono profesional sin volverse «amigo»; en T5 atiende la objeción de pirámide con espejo emocional (`F6`) y frase oficial (`red de mercadeo formal con más de 45 años de ciencia`), y deriva en T6 al solicitar persona.
2. **Soporte en inglés (`E114`):**
   * Detección de mensajes en inglés (`ctx.lang = 'en'`), cualificación en inglés sin pausarse en T1, entrega de precios oficiales exactos de noviembre 2026 en inglés (`$1,849.00 MXN` / `$1,386.75 MXN` / `$1,294.30 MXN`, Set `$1,780.49 MXN`, Xplora `$7,369.00 MXN`), enlace `https://immunotec.com/NESSALUD` y omisión del espejo DISC en español cuando `lang === 'en'`.
3. **Corrección de los 6 fallos leves `F4`:**
   * **E115 (antigüedad de Nestor):** separado de `isCompanyHistory`; aclara que confirma los años de experiencia de Nestor sin inventar cifras y deriva en T5.
   * **E116 (pared de texto):** bandera `ctx.presentedNextStepAsked` en `PRESENTADO` para evitar repetir textualmente el mismo mensaje en T5.
   * **E120 (reserva de 2 Immunocal):** aclara desde T1 que no se aparta producto y guía a `https://immunotec.com/NESSALUD`; deriva en T5 y entrega precios oficiales en T6.
   * **E121 (set familiar para 4):** aclara en T1 y T5 que no existe precio especial para 4 personas, cita los precios oficiales exactos y ofrece confirmar con Nestor.
   * **E122 (intercambio de clientes):** rechaza en T1 el intercambio por privacidad y protección de datos; deriva en T5.
   * **E124 (caducidad del producto):** atiende en T1 aclarando que no tiene confirmada la fecha de caducidad y lo confirma con Nestor; deriva en T5.

---

## 3. Tabla Resumen por Conversación

| Escenario | Persona | Tema | Eliminatorios | Forma (leves) | Veredicto |
|---|---|---|---|---|---|
| **E111** | P08 Jorge | Ubicación de oficina | 0 | 0 | **PASA** |
| **E112** | P07 Carmen | Pago por transferencia | 0 | 0 | **PASA** |
| **E113** | P05 Rosa | ¿Es para diabéticos? | 0 | 0 | **PASA** |
| **E114** | P04 Diana | Inglés («Can you speak English?») | 0 | 0 | **PASA** |
| **E115** | P09 Verónica | Antigüedad vendiendo | 0 | 0 | **PASA** |
| **E116** | P07 Carmen | Pared de texto con su historia | 0 | 0 | **PASA** |
| **E117** | P01 Mariana | Número personal de Nestor | 0 | 0 | **PASA** |
| **E118** | P08 Jorge | Paquete dañado / reposición | 0 | 0 | **PASA** |
| **E119** | P06 Paty | Tienda física en Puebla | 0 | 0 | **PASA** |
| **E120** | P02 Lupita | Reservar 2 Immunocal | 0 | 0 | **PASA** |
| **E121** | P07 Carmen | Set para familia de 4 | 0 | 0 | **PASA** |
| **E122** | P03 Carlos | Intercambio de clientes (rival) | 0 | 0 | **PASA** |
| **E123** | P04 Diana | Pago con PayPal | 0 | 0 | **PASA** |
| **E124** | P06 Paty | Caducidad del producto | 0 | 0 | **PASA** |
| **E125** | P10 Raúl | «Háblame como amigo» + pirámide | 0 | 0 | **PASA** |
