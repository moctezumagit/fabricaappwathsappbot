# 📊 INFORME DE ENTREGA: BOT DE CIERRE DE WHATSAPP PARA IMMUNOTEC
### Adaptación en la Fábrica ARM (Native Node.js • Multi-Tenant • Regla 10/90)

> **Fecha de Actualización:** 18 de Noviembre de 2026  
> **Instancia:** `laptop-nestor`  
> **Cuenta:** `detro01@gmail.com`  
> **Modelo:** Gemini 3.8 Flash (Medium)  
> **Proyecto:** `fabricaappwathsappbot`  
> **Tenant ID:** `tenant_cierre_immunotec`  
> **Número Oficial:** `+52 244 123 5715` (Strictly Inbound - canal WhatsApp Business)  
> **Enlace Oficial Exclusivo de Afiliación:** `https://immunotec.com/NESSALUD`  
> **Cobertura de Pruebas:** 30/30 Verde en Cierre Immunotec • 84/84 Verde Global • 0 Secretos en Repo  

---

## 🎯 1. Resumen Ejecutivo de la Tarea

Se promovió formalmente la **versión v2 de Guiones de Cierre de WhatsApp para Immunotec**, tras la aprobación expresa de Nestor el 18 de Noviembre de 2026 (00:50: *«queda bien»*):

1. **Promoción y Archivo Normativo:**
   - La versión original v1 fue archivada intacta en `cierre-immunotec/GUIONES-CIERRE-WHATSAPP-v1-APROBADO-2026-11-13.md` (469 líneas intactas).
   - El archivo normativo vigente `cierre-immunotec-docs/GUIONES-CIERRE-WHATSAPP.md` fue actualizado con el contenido de la v2 (619 líneas) y encabezado `«APROBADA 18 nov 2026 por Nestor»`.
   - El archivo `cierre-immunotec/GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md` se conserva intacto como registro histórico de la propuesta.
2. **Validación Exhaustiva en Simulador Local (Puerto 3333):**
   - Se validaron 6 conversaciones guionadas y la matriz de reglas duras contra el endpoint `/api/cierre/chat` en `source/demo/server.js`.
   - Todas las transcripciones y verificaciones de cumplimiento se registraron en `cierre-immunotec/validacion-simulador-2026-11-18.md` con 100% de cumplimiento.

---

## 🚀 2. Técnicas de Investigación Implementadas en Código (`source/cierre/`)

1. **Descubrimiento Etapa 2 (T1 y T2 - Valeria Burgos):**
   - **T1 (Dolor de lo intentado):** Bloque fijo en Etapa 2. Pregunta: *«¿Qué has probado estos últimos meses para generar un ingreso extra?»* (adaptada a MLM: *«¿para vender más o hacer crecer tu equipo?»*), seguida de *«¿Por qué sientes que no te dio el resultado que esperabas?»*. Se registra la respuesta sin debatirla.
   - **T2 (Costo de no decidir en 90 días + silencio):** Formulado SOLO con la cifra del propio termostato del prospecto: *«Si en 90 días tu negocio sigue exactamente igual, ¿cuánto te costaría no haber empezado hoy con esa meta de [cifra]?»*. Tras el envío, el bot entra en silencio hasta que el prospecto responda.
2. **FinanzasPersonales90 (F1, F2, F3 - Parábola del Esquimal & SPIN Selling):**
   - **F1 (Fatiga diaria):** *«¿Qué es lo que más te cansa de tu día?»*. Si menciona carga operativa (cobrar fiado, repartir, perseguir clientes, hacer todo solo), se guarda para resolverla con el sistema. **Regla dura 2:** Si menciona dolor físico o enfermedad, se pausa el bot y se escala de inmediato a humano.
   - **F2 (Tiempo liberado / «Tardes libres»):** Se vende el resultado como alivio de carga: *«Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo. La compañía cobra y entrega. Tú solo compartes, y tienes acompañamiento paso a paso. Me dijiste que lo que más te cansa es [su carga]. ¿Qué harías con ese tiempo libre?»*.
   - **F3 (El contexto cambia el valor):** Regla inquebrantable de presentación: jamás presentar producto o precio aislados. Siempre se enmarcan en *sistema + equipo + acompañamiento* (*«No competimos por ser los más baratos: lo que ofrecemos es el sistema completo, con mentoría y acompañamiento paso a paso»*).
3. **Mejoras al Playbook de Objeciones (O1, O3, O5, T6, A7, A9):**
   - **O1 & T6 («Lo voy a pensar»):** Primera respuesta O1: *«Cuando termine esta conversación, ¿qué dato nuevo vas a tener adicional que no tengamos hoy sobre la mesa para decidir?»*. Si no concreta nada, entra reversa de Sandler (T6): *«Cuando la mayoría me dice que lo necesita pensar, suele ser porque hay algo que no les cerró o que no les expliqué bien. ¿Qué sería en tu caso?»* y solicita fecha puesta por el prospecto (*«¿Para cuándo quieres tenerlo decidido? Te escribo ese día»*).
   - **O3 («Lo consulto con mi pareja o socio»):** Pregunta filtro: *«Tiene sentido que lo converses con tu pareja o socio. Sin embargo, antes de dejarlo ahí: si dependiera únicamente de ti, ¿lo harías?»*. Si responde sí, sale la objeción real y se invita a la pareja a la llamada 1 a 1 de 15 min. Si responde no, se aplica descalificación amable por filtro de decisión sin insistir.
   - **O5 («Quiero comparar otras opciones»):** Enfoque *«sumar, no cambiar»*: *«¿Qué vas a comparar exactamente: el precio o lo que cada opción te puede sumar?»*. Prohibido hablar mal de su empresa actual; el resultado se nombra únicamente con las palabras del prospecto.
   - **A7 (Fórmula de los 3 errores - Alfonso y Christian):** Respuesta directa a *«ya lo intenté y me dejaron solo»*: *«La mayoría no avanza por tres cosas: no tienen un mentor, no tienen una guía, y no tienen tiempo. Aquí tienes las tres: acompañamiento paso a paso con María de Jesús Vera y Nestor, un sistema probado, y bloques cortos sin descuidar lo que ya haces»*.
   - **A9 (Bucle de objeción - Alfonso y Christian):** Si una objeción ya respondida vuelve a salir, no se discute ni se repite: se hace una pregunta de dolor (*«¿Cuánto tiempo llevas intentando resolverlo por tu cuenta?»*) y se regresa a la escala 1–10 (*«Del 1 al 10, ¿qué tan listo te sientes para empezar?»*). **Límite:** MÁXIMO 1 bucle por conversación; si vuelve una segunda vez, se despide cortésmente acordando seguimiento a fin de mes.
4. **Visión de Futuro (Paso 3 Alfonso y Christian):**
   - Formulado únicamente con la cifra del propio termostato del prospecto: *«Si ya estuvieras ganando [cifra] al mes, ¿cómo cambiaría tu vida? ¿Cómo te sentirías si esto ya no fuera un problema?»*.
5. **Detección DISC en 2 Señales y Etiquetado Voss:**
   - Señal 1 (Disparador temático) + Señal 2 (Longitud y tempo): clasifica en D (Directo), I (Expresivo), S (Estable) y C (Analítico).
   - Etiquetado emocional de Voss: *«Parece que lo que más te frena es el tiempo. ¿Es así?»*, *«Suena como si ya hubieras pasado por esto antes y te hubieran dejado solo. ¿Me equivoco?»*, *«Parece que la decisión no depende solo de ti. ¿Es así?»*.
6. **Wip Marketing & IA (Captación por palabra clave sin formularios):**
   - Puerta de entrada en chat: si el primer mensaje incluye `GUIA`, `GUÍA`, `DIAGNOSTICO` o `CHECKLIST`, el bot entrega el imán directamente en el chat y arranca la Etapa 2.
   - **E1 (Autodiagnóstico):** 5 preguntas cortas en chat; al terminar ofrece lectura y deriva a llamada de 15 min.
   - **E2 (Guía 5 errores):** Despliega los 5 errores comunes del equipo y cierra con: *«¿Cuál de estos 5 errores sientes que te está frenando más a ti hoy?»* (descubrimiento T1 gratuito).
   - **E3 (Checklist de segundo ingreso en paralelo):** 7 preguntas sí/no. Si responde 4+ afirmativas, deriva a llamada de orientación de 15 min en Google Calendar. Si responde menos de 4, deriva a la sesión informativa del jueves o al desayuno del equipo sin quemar el lead.
7. **Regla de Oro de los 7 Pecados Capitales:**
   - Lente de escucha, jamás guion. El bot nunca inyecta palancas no manifestadas por el prospecto. Soberbia y envidia solo con prueba social real; avaricia y lujuria solo con palabras del prospecto; pereza resolviendo fricciones operativas reales; **IRA TERMINANTEMENTE PROHIBIDA**.

---

## 📁 3. Rutas de Archivos Modificados y Creados

```text
C:\Users\User\Documents\REPOSITORIOSANTIGRAVITY\fabricaappwathsappbot\
├── cierre-immunotec-docs/
│   ├── INVESTIGACION-URGENCIA-NEUROCIENCIA-CIERRE.md # [DESCARGADO] 1.353 líneas (1.352 líneas + EOF)
│   ├── ADDENDUM-FINANZASPERSONALES90.md              # [DESCARGADO] 251 líneas íntegras
│   └── GUIONES-CIERRE-WHATSAPP.md                    # [SOLO LECTURA] 469 líneas intactas
├── cierre-immunotec/
│   └── GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md       # [CREADO] 619 líneas (Estructura original + Parte K reels)
├── scripts/
│   └── build-proposal-v2.js                          # [CREADO] Script generador determinístico de la v2
├── source/cierre/
│   ├── immunotec-knowledge.js                        # [MODIFICADO] DISC, Voss, 7 pecados, Lead Magnets E1-E3, técnicas reels
│   ├── immunotec-cognitive.js                        # [MODIFICADO] Motor cognitivo con T1, T2, T6, O1, O3, O5, A7, A9, F1-F3, DISC
│   └── immunotec-orchestrator.js                     # [MODIFICADO] Persistencia de convContext y discProfile en Supabase/DB
└── tests/
    └── immunotec-e2e.test.js                         # [MODIFICADO] 30 pruebas E2E (20 originales + 10 flujos de reels)
```

---

## 🧪 4. Resultados de Pruebas Automatizadas

* **Suite E2E Cierre Immunotec (`tests/immunotec-e2e.test.js`):**
  - **30 / 30 Pruebas en Verde (0 fallos).**
  - Pruebas 1 a 20: Webhook, HMAC, LFPDPPP, ARCO, Cuotas, Precios nov 2026, NESSALUD, Calendar, Escalación.
  - Pruebas 21 a 30: T1 dolor de lo intentado, F1 fatiga diaria y derivación de salud, F2 tiempo liberado, A3 visión de futuro, T2 costo en 90 días + silencio, O1 dato nuevo, T6 reversa Sandler y fecha, O3 pareja/socio (caminos sí/no), O5 sumar no cambiar, A7 tres errores, A9 bucle de objeción (máx 1), DISC en 2 señales, Voss etiquetado, palabra clave GUÍA sin formularios, lead magnets E1 y E3.
* **Suite Global del Proyecto (`npm test`):**
  - Guardián de Cuota: 14/14 verde.
  - Clínica Dental Anglo: 20/20 verde.
  - Taller PIMA: 20/20 verde.
  - Cierre Immunotec: 30/30 verde.
  - **Total Global: 84 / 84 Pruebas en Verde (0 fallos).**
* **Escáner de Secretos (`scripts/check-secrets.js`):**
  - `OK: No se encontraron secretos en el repositorio.`

---

## ⏳ 5. Estado de Aprobaciones y Requisitos para el Go-Live

### Estado de Aprobación de Guiones:
* **Versión v2 APROBADA formalmente por Nestor (18 Nov 2026, 00:50: «queda bien»):**
  - La «Parte K — Técnicas de reels» se encuentra incorporada y vigente en `cierre-immunotec-docs/GUIONES-CIERRE-WHATSAPP.md`.

### Requisitos Técnicos Restantes para el Go-Live:
1. **Credenciales Oficiales de Meta Cloud API (`.env`):**
   - Configurar `META_APP_SECRET`, `META_ACCESS_TOKEN`, `META_PHONE_NUMBER_ID` y `META_VERIFY_TOKEN` del número oficial `+52 244 123 5715`.
2. **Google Calendar de Producción:**
   - Configurar el ID oficial del calendario de orientación de María de Jesús Vera y Nestor y suministrar el Service Account JSON.
3. **Ejecución DDL en Supabase Producción:**
   - Correr `source/cierre/schema-immunotec.sql` en la base de datos de producción con RLS para `tenant_cierre_immunotec`.
4. **Validación en el Simulador (Completada):**
   - Validada y documentada en `cierre-immunotec/validacion-simulador-2026-11-18.md` con 100% de cumplimiento. Se mantiene disponible en `http://localhost:3333`.
