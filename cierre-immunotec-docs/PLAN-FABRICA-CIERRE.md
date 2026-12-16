# PLAN — Fábrica de Cierre Immunotec

**Para:** Nestor Isai Moctezuma Meneses — Consultor Independiente Immunotec
**Fecha del plan:** 12 de noviembre de 2026
**Estado:** Investigación profunda y diseño completos. Nada comprado, nada publicado, nadie contactado. Esto es el plano; la construcción empieza con las decisiones de la sección 1.
**Número de WhatsApp de cierre:** 244 123 5715 (solo aparece en este documento de trabajo y en la configuración; no se publica en ningún anuncio ni material público sin revisión).
**Documentos relacionados:** `~/workspace/immunotec-recursos/ANALISIS-RECURSOS-IMMUNOTEC.md` (análisis de la biblioteca) · `~/workspace/fabrica-arm-analisis/ANALISIS-PROFUNDO-PLAN-MAESTRO.md` (análisis del ARM) · `~/workspace/immunotec-prospeccion-metodos-ademas-de-maps.md` (informe de los 10 métodos de prospección).

---

## 0. Resumen ejecutivo

La Fábrica de Cierre es un sistema para **captar personas que ya están en multinivel** (cualquier empresa), que ya venden productos y quieren (a) un producto más en sus ventas y (b) ingreso extra como socios debajo de Nestor en Immunotec — y **cerrarlas por WhatsApp** hasta su afiliación en el sitio oficial.

El sistema tiene 6 piezas: **prospección** (encontrar a esas personas) → **segmentación y validación** (quién sí califica) → **publicidad** (creativos con IA + copy cumplidor) → **campaña Meta Ads** (Click-to-WhatsApp) → **cierre por WhatsApp** (bot + humano) → **afiliación en el sitio oficial + seguimiento**.

**Las 5 decisiones más importantes (el resto del documento las justifica):**

1. **El primer canal es orgánico + lista propia, no anuncios.** La cuenta publicitaria de Meta de Nestor está DISABLED (id 4692655044168052). No se puede pautar hasta resolverlo en Account Quality, y crear cuentas nuevas para evadirlo es motivo de baneo. Mientras tanto se valida con lista de 30 contactos, referidos y grupos de Facebook (coste $0).
2. **La página "Vive en Equilibrio, Bienestar y Nutrición" NO sirve para captar socios.** Tiene 4 seguidores, 22 reels con ~1,378 vistas acumuladas y cero prueba social. Se crea una página NUEVA dedicada a networkers y se deja la actual como embudo de producto/cliente. **Y la marca "Immunotec" NO puede ir en el nombre de la página nueva** (verificación de marca en la sección 5.3).
3. **Fase 1 con WhatsApp Business App (gratis), no con API.** El bot se construye y se prueba en simulador, pero la validación real se hace con Nestor respondiendo él mismo. La API (Cloud API por coexistencia) llega en fase 2, cuando el volumen lo exija.
4. **El bot nunca promete ingresos ni salud.** Regla 10/90 heredada del ARM: lo operativo es determinista; el LLM solo redacta con empatía. Todos los precios y paquetes salen de una única fuente de verdad (el cuaderno Immunotec), nunca de memoria.
5. **La prueba de anuncios es pequeña y medida:** $3,000–$5,000 MXN + 16% IVA, 10–14 días, 30–80 conversaciones. Solo se escala si el coste por socio lo justifica. Presupuesto total de la fase 1 (4 semanas): **$3,480–$6,300 MXN sin activación de producto; $5,260–$12,400 MXN con activación**.

**Meta de la fábrica (primeros 90 días):** 30–80 conversaciones de prueba → medir coste por conversación cualificada y coste por socio → escalar solo con datos. Primer socio afiliado = validación del sistema; 3 socios = activación del Bono de Desarrollo (20% del VC de su primer mes).

---

## 1. Decisiones que solo Nestor puede tomar (antes de construir)

| # | Decisión | Opción recomendada | Qué pasa si no se decide |
|---|---|---|---|
| 1 | ¿Activarse como consultor antes del 18 nov? (set $1,780.49 / 400 VP o Optimizer 600 VP $3,840.50; Black November $6,097 hasta el 18) | **DECIDIDO 12 Nov 02:21: NO activar ahora.** Esperar a que el sistema esté terminado y validado y las conversaciones reales empiecen; no gastar solo por "estar activo" (octubre $0 irrecuperable; noviembre serían solo unos cientos de pesos de comisiones de equipo). Activarse cuando el sistema ya esté vendiendo. | Noviembre queda en $0 si no se activa; se pierde el Black November del 18 nov |
| 2 | ¿El número 244 123 5715 está en WhatsApp personal o en Business App? | **DECIDIDO 12 Nov 22:11: Es Business App.** Ya está en Business, no hay que migrar; fase 1 usa Business App directo (perfil de empresa, respuestas rápidas, etiquetas). | — |
| 3 | ¿Apelar el DISABLED de la cuenta publicitaria? | **DECIDIDO 12 Nov 22:12: Sí, apelar. APELACIÓN CERRADA 13 Nov 21:58, definitiva: la cuenta 7/2-b080 queda DISABLED sin vía de apelación; el perfil «Nestor Moctezuma M» sigue restringido desde el 16 ago 2022. Las otras cuentas publicitarias del perfil principal (personal, MercadoPago) aparecen activas, sin verificación en vivo. No crear cuentas nuevas (evasión = baneo).** | — |
| 4 | ¿Nombre de la página nueva? (sin marca "Immunotec", ver 5.3) | **DECIDIDO 12 Nov 22:18: "Suma un Producto Más a tus Ventas".** |
| 5 | ¿Presupuesto de la prueba de anuncios? | **DECIDIDO 17 Nov 22:38: orgánico por ahora. Cuando el bot esté terminado, probar orgánico Y campañas pagadas (Google Ads + TikTok Ads). REQUISITO: lo orgánico debe captar ingresos primero, y las campañas se pagan solo con esos ingresos — los gastos los cubren los mismos ingresos.** | — |
| 6 | ¿Lista de 30 contactos esta semana? | **DECIDIDO 12 Nov 22:22: No por ahora.** | — |
| 7 | ¿Enviar CSF vigente (<30 días) a comisioneslatam@immunotec.com? | **DECIDIDO 12 Nov 22:23: Sí. ENVIADO 12 Nov 22:49 (msg 1a1d33d496aa2b53, CSF nov 2026 vigente, régimen correcto). RESPUESTA 13 nov 02:44 (ticket 4539086): si datos fiscales correctos y validación SAT válida, no hace falta nada más; si hay problema avisan por correo — NO es confirmación de aprobación. No enviar PDF/XML de factura (la descargan del SAT). Desde mar 17 nov revisar Resumen de Facturas Pendientes.** | — |
| 8 | ¿Confirmar requisito vigente de Miembro (400 VVP vs. "0 de 180 VPV")? | **DECIDIDO 12 Nov 22:24: Sí, confirmar con Servicio al Cliente.** | — |

---

## 2. Punto de partida (cifras reales, 11–12 nov 2026)

| Dato | Estado |
|---|---|
| Consultor desde | 30/09/2026 (renovación 30/09/2027) |
| Sitio público | immunotec.com/NESSALUD |
| Rango de vida / pagado | Asociado / Empresario |
| Clientes personales | 0 · Comisiones | 0 · Inscritos personalmente | 0 |
| Condición "Activo" | ✕ (sin compra/autoenvío personal) |
| Volumen | Solo organizacional: VTO 6,000 (oct) y 4,060 (nov), generado por su línea descendente (grupo de Raquel Estevez Contreras, 6 altas en 3 meses, ninguna inscrita por Nestor) |
| Único pedido | Su inscripción 30/09/2026: Paquete Xplora $7,276.50 MXN (2,000 VP) |
| Viaje Xplora | 4,000 créditos (marcas 55K/70K/110K) |
| Enroller / Sponsor | María de Jesús Vera Gómez (3187848) / Héctor Moctezuma Meneses (3216015) |
| Upline | Diamante Eduardo Humberto German Villarreal (comunidad IMMPARABLES Team, Skool) |
| Cobro | Desde $300 MXN acumulados; pago día 8; facturar antes del día 25; régimen Asimilados a Salarios; falta CSF vigente |
| Cuenta Meta Ads | "7/2-b080" id 4692655044168052, DISABLED (bloquea anuncios, no orgánico) |
| Página Facebook actual | "Vive en Equilibrio, Bienestar y Nutrición" (ID 61594624666731), 4 seguidores, casi dormida (ver sección 5) |
| WhatsApp de cierre | 244 123 5715 (estado personal vs Business sin confirmar) |
| Fábrica de videos | 36 publicaciones (12 videos × 3 redes), tanda 3 en curso (ver sección 13) |

**Lectura honesta:** Nestor parte de cero en clientes y en red propia, pero tiene tres activos que no tenía hace un mes: (1) la biblioteca oficial completa analizada, (2) el cuaderno de cierre con guion de bot, (3) una fábrica de videos que ya publica. La fábrica de cierre no empieza de la nada: hereda la producción de video, el orquestador del ARM y el bot de Telegram de aprobaciones.

---

## 3. Base de conocimiento: los 5 cuadernos NotebookLM

Los 5 cuadernos están en la cuenta detro01@gmail.com, ninguno compartido. **Advertencia de método:** los enlaces de NotebookLM exigen sesión de Google; desde este entorno solo devuelven la página de inicio de sesión, así que los resúmenes 1–4 se basan en sus documentos fuente locales verificados (Google Docs/.docx) y en el análisis local de recursos. El cuaderno 5 se identificó el 12 nov 2026 con sesión detro01@gmail.com (ver fila 5).

| # | Cuaderno | Fuentes | Papel en la fábrica |
|---|---|---|---|
| 1 | Rodrigo Alfaro — YouTube automatizado (https://notebook.google.com/notebook/04ee56e1-630f-4f70-adae-b2cf5f77402b) | 1 (Doc fuente, ID 1SKIwKQbJnEBoqqW5ZjcRFDn9ctjN4de5yYRhbuFfUG4) | Producción de video de captación a escala: método "buscar viral probado → replicar estructura", guiones automáticos, publicación multiplataforma. Límite: el prompt y la plantilla están en su formación de pago (no públicos); el flujo Veo 3 caduca parcialmente el 5 dic 2026 (Flow retira Veo 3.1 Fast/Quality). No aporta técnica de cierre. |
| 2 | Immunotec — Centro de Negocios y Recursos (https://notebook.google.com/notebook/9c64f3b5-33df-4c08-9fb5-61e274d20994) | 9 (Doc consolidado ID 1dGetqXBFBqA3r6LYvKJgZmk1iwpANFj3Fr6ojdde_5A + 8 PDFs: promos nov 2026, Plan de Compensación, guía de comisiones, Guía del Nuevo Consultor, Mapa del Camino al Éxito, reglas de afirmaciones, libro de estudios clínicos 125 pp) | **Única fuente de verdad del bot:** precios, paquetes, bonos, rangos y guardarraíles de cumplimiento. Contenido clave: precios nov 2026 (Immunocal $1,849 público / $1,294.30 consultor / $1,386.75 autoenvío, 180 VP; Xplora $7,369; Black November $6,097 hasta el 18 nov; "Esenciales para Vivir Mejor" $2,317.50 autoenvío), Plan de Compensación (7 formas: retail 5–30%, Bono Clientes 10%/20%, BDN 5%/10%/20%, equipo hasta 47%, bonos por ascenso Plata $3,400 → Platino $170,000), método 10-3-1, 3 preguntas de cierre oficiales, ImmunoBar, Living Better Rewards. |
| 3 | Cierre de ventas multinivel (https://notebook.google.com/notebook/6134cc82-277f-4e6b-88d5-646cec088bac) | 9 (Doc ID 1dczqCm3rgbuYwFFXCODk4zi_2kj-C2ItluaGSgtFo_w + 8 videos: Lokier ×2, Arbulú, Millet, Alex Dey ×2, Margarita Pasos, Roldán) | **Motor conversacional del bot:** guion de 7 etapas, 6 técnicas de cierre (cierre por defecto producto/negocio, escala 1–10, cierre 12 minutos de Lokier, 3+3 de Arbulú/Millet, 4 estrategias de Alex Dey, paso pequeño), 8 objeciones con respuesta pautada, 5 principios (la pregunta cierra, escuchar más que hablar, calificar antes de vender, la objeción es información, seguimiento con valor). Reglas: una pregunta por mensaje, sin presión, respetar el "no", humano siempre disponible. |
| 4 | Simon Squibb — emprendimiento (https://notebook.google.com/notebook/1527ccef-a87c-4447-b6d4-56720bb26e9f) | 3 (Doc ID 1N8C0xfgEQX7brcqoofaC9vZgPhBv_cmJD4c0f0W3oYc + 2 videos madre: "30 Years of Business Knowledge" 18.2M vistas, "How To Set Up A Business In 47 Minutes" 1.0M) | Marco de captación de socios: la pregunta "¿Cuál es tu sueño?" / "¿Cuánto necesitas ganar al mes para sentirte tranquilo/a?" como gancho (conecta con la pregunta oficial de Immunotec); "dar gratis primero" como estrategia de contenido; validar vendiendo antes de gastar; comunidad/superfans como retención. Inspiración estratégica, no guion operativo. |
| 5 | **4 ventasSocios** (https://notebook.google.com/notebook/3edd1cdc-e6fa-4b4c-bee6-731083e396c9) — creado 7 oct 2026 | 16 (2 conversaciones Gemini: anuncios y copys para Facebook Ads; 5 videos M1–M5.mp4; 5 audios Recording_17–21.mp3; 4 audios de WhatsApp del 7 y 10 oct 2026) | **Material de captación de socios:** estrategias comerciales y capacitación en marketing digital y liderazgo para optimizar campañas de Facebook e Instagram y atraer socios en redes de mercadeo. IDENTIFICADO 12 nov 2026 con sesión detro01@gmail.com. Papel: fuente de copys y anuncios para la fase de captación (creativos) y de audios de capacitación; su contenido aún no está revisado para extraer guiones (los audios/videos son la materia prima, no guiones listos). |

### 3.1 Fuentes pendientes y huecos (qué falta)

- **Cursos de Skool de IMMPARABLES Team (la fuente pendiente más importante).** Aula https://www.skool.com/sistema-pro-8690/classroom: comunidad pública y gratuita de Eduardo German, 72 miembros, 24 cursos todos en 0% (fórmulas, liderazgo, lenguaje corporal, "30 clientes en un mes", planes express, "Qué es Immunocal", "Cierres rugiendo como león", "El poder de la conexión", "RP Clase 1–12" con 13 reglas, "Mina de Oros"). La revisión completa de los videos está en curso desde el 11 nov 23:54 (sesión iniciada, acceso guardado). Cuando termine, sus guiones reales de cierre de Immunotec deben añadirse como fuente nueva del cuaderno de cierre (o como cuaderno propio) — son la capa que falta entre la técnica genérica (cuaderno 3) y la práctica real del equipo.
- **Cuaderno 5 identificado 12 nov 2026 («4 ventasSocios»):** falta revisar su contenido (16 fuentes: copys/anuncios de Facebook, 5 videos, 9 audios) para extraer guiones y copys de captación.
- **Guiones reales de cierre de Immunotec:** el cuaderno 3 enseña técnica genérica; faltan los guiones del equipo (Skool).
- **Objeciones reales de prospectos:** las 8 del cuaderno 3 son las típicas de los creadores; Nestor tiene 0 conversaciones reales de cierre que analizar. La primera tanda de conversaciones es, además de ventas, investigación: cada objeción nueva se registra y se pauta.
- **Datos de rendimiento de anuncios:** no hay CTR, CPL ni conversión reales. El CPL de planificación ($25–$100 por conversación) es extrapolación, no benchmark del nicho.
- **Requisito vigente de Miembro sin resolver:** el plan dice 400 VVP una vez; el Centro de Negocios muestra "0 de 180 VPV" y "Próximos ascensos: Plata 43%". El bot no debe prometer ese rango hasta confirmarlo.
- **Políticas y Procedimientos 2024 (61 págs., solo imagen, sin OCR):** no leídas; ahí están las sanciones concretas. Pendiente de leer (OCR) antes de la primera campaña pagada.
- **Corrección de método:** el análisis de recursos escribió la fórmula como "10-5-3-1", pero la investigación de prospección encontró que la Guía de Negocios la define como **10-3-1** (10 invitados → 3 citas → 1 consultor; lista mínima clásica: 100 contactos). Este plan usa **10-3-1** y marca la discrepancia para confirmar con la Guía oficial.

---

## 4. GitHub y código existente: qué se hereda y qué no

**Estado de acceso (verificado 12 nov ~00:48, sin autenticación): todos los repos devuelven 404.** La cuenta moctezumagit sigue marcada (ticket GitHub Support 4966953, revisión manual) y hoy es invisible desde fuera — peor que el 10–11 nov, cuando `fabricaappwathsappbot` se clonó sin credenciales y `fabrica-telegram-bot` se verificó como público desde la laptop. La API devuelve `GET /users/moctezumagit` → 404 y `/users/moctezumagit/repos` → HTTP 200 con cuerpo `[]` vacío. La sesión `gh` autenticada existe solo en la laptop de Nestor.

### 4.1 botprospectorleads — NO VERIFICADO (bloqueo principal)

- Solo se conoce el nombre y la URL (https://github.com/moctezumagit/botprospectorleads) y, por contexto, que "busca clientes en Google Maps".
- `git clone`, `git ls-remote`, codeload y raw.githubusercontent.com fallan todos (404 / error de autenticación). No hay copia local en `~/workspace` ni en `~/memory`, ni resultados en búsqueda web.
- **No se puede afirmar nada de su stack, sus queries, sus datos extraídos, su formato de salida ni si funciona hoy.** Cualquier ficha técnica sería inventada.
- **Desbloqueo (acción para el agente principal, no hecha aquí):** clonarlo en la laptop de Nestor con su sesión `gh` autenticada y copiar el código a este entorno. Hasta entonces, el prospector de Maps se trata como pieza por auditar, no como pieza lista.
- **Requisito de diseño (no hecho del repo):** un prospector de personas en MLM necesita algo distinto a buscar negocios locales: fuentes de personas (grupos de Facebook, Skool, Instagram, TikTok, referidos), señales de "ya vende en multinivel", scoring de propensión, deduplicación, registro de consentimiento/opt-in y exportación a CRM. Nada de eso puede confirmarse en `botprospectorleads` sin leerlo.

### 4.2 Tabla de reutilización

| Pieza | De qué proyecto | Veredicto | Nota |
|---|---|---|---|
| Orquestador multi-agente (Coordinador → Calificador → Agendador → RAG → CRM) | fabricaappwathsappbot | **Adaptar** | Cambiar el dominio: de "agendar cita" a "calificar → presentar → cerrar afiliación"; de multi-tenant (3 negocios) a un solo tenant (Nestor). El Agendador se vuelve opcional (llamada/Zoom de cierre). |
| Regla 10/90 (determinista; LLM solo redacta) | fabricaappwathsappbot | **Tal cual** | Crítica para cierre MLM: nunca dejar que el LLM prometa ingresos ni beneficios de salud. |
| Webhook Meta + HMAC + idempotencia | fabricaappwathsappbot (T2.2, solo diseñado) | **Adaptar** | Reutilizar el diseño; el número de cierre es 244 123 5715. |
| Esquema PostgreSQL/Supabase + RLS (`tenants`, `conversations`, `leads`, `appointments`) | fabricaappwathsappbot (T2.3) | **Adaptar** | Cambiar `appointments` por `afiliaciones`/`seguimientos` y añadir estado del funnel (contactado → interesado → presentación vista → cierre → afiliado). |
| Google Calendar (Service Account) | fabricaappwathsappbot (T2.4) | **Adaptar / opcional** | Solo si el cierre incluye agendar llamada; si el cierre es 100% por chat, no hace falta en v1. |
| RAG por cliente / base de conocimiento | fabricaappwathsappbot (T2.5) | **Adaptar** | Contenido: catálogo Immunotec, Plan de Compensación, guiones de cierre (cuaderno 3 + Skool), en vez de precios/horarios de clínicas. |
| Simulador local + quality gates (simular antes de conectar; aprobación humana antes de masivos) | fabricaappwathsappbot | **Tal cual** | El simulador (puerto 3333) sirve para probar guiones de cierre sin quemar prospectos. |
| Cimientos: `package.json`, `.env.example`, `SECURITY.md`, escaneo de secretos | fabricaappwathsappbot (Fase 0, completada 11 nov) | **Tal cual** | Copiar el patrón a cada repo nuevo; **los repos de la fábrica deben nacer privados, no públicos**. |
| Bot Telegram: notificaciones + Aprobar/Rechazar + registro en APROBACIONES.md | fabrica-telegram-bot | **Tal cual (con extensión)** | Reutilizable casi íntegro para aprobar creativos/campañas y recibir alertas de salud del bot de cierre y de nuevos afiliados. Solo cambia el contenido a aprobar. |
| Mystery Shopper / diagnóstico de fuga | fabricaappwathsappbot (T1.6) | **No sirve** | Era para auditar negocios locales; para MLM el equivalente es otro instrumento. |
| Dossiers Dental/PIMA/Shukran y sus flujos | fabricaappwathsappbot | **No sirve** | Dominio distinto; solo sirve como ejemplo de formato de dossier. |
| Prospector de Google Maps | botprospectorleads | **No verificado** | Sin leer el código no se puede afirmar nada. Como mucho serviría como base técnica (cliente HTTP/extracción/exportación), no como lógica de prospección de personas en MLM. |

### 4.3 Estructura de repos nuevos (no crear hasta que se resuelva el ticket 4966953)

**Advertencia:** no crear repos nuevos en la cuenta moctezumagit hasta que GitHub Support resuelva el flag — hoy cualquier repo nuevo sería invisible públicamente igual que los actuales. Trabajar en local (laptop) + privado, y publicar cuando se levante el flag.

| Repo propuesto | Contenido | Hereda de |
|---|---|---|
| `cierre-immunotec-prospector` | Búsqueda de prospectos (personas ya en MLM), scoring, dedup, exportación a CRM; conectores por fuente (Maps como fuente secundaria, FB/IG/Skool como primaria) | Concepto de botprospectorleads (a confirmar tras leerlo); cimientos Fase 0 del ARM |
| `cierre-immunotec-creativos` | Generador de creativos (guion → voz clonada → video/imagen) para campañas de afiliación; plantillas por objeción | Patrones de la fábrica de videos virales; aprobación vía Telegram |
| `cierre-immunotec-campanas` | Campañas Meta Ads, audiencias, presupuestos, plantillas de mensaje aprobadas, seguimiento de coste por lead | Reglas de cumplimiento del análisis ARM (ventana 24 h, opt-in, plantillas) |
| `cierre-immunotec-bot` | Bot de cierre WhatsApp: webhook Meta, orquestador, guiones de cierre, RAG Immunotec, handoff a humano, reglas duras | Orquestador + 10/90 + diseño webhook + RAG del ARM; número 244 123 5715 |
| `cierre-immunotec-tracker` | CRM/leads DB (Postgres/Supabase), funnel y KPIs, dashboard | Esquema T2.3 del ARM adaptado; alertas Telegram |
| `cierre-immunotec-docs` (o `specs/` dentro del bot) | Plan maestro, guiones, matriz de escalación, aviso de privacidad/LFPDPPP, modelo de costes Meta | Metodología SDD y anexos del análisis ARM |

**Stack común (heredado y confirmado):** Node.js con módulos nativos (sin framework), Supabase/PostgreSQL, Meta Cloud API, Google Calendar API (opcional), bot de Telegram para alertas/aprobaciones, Antigravity con Gemini 3.8 Flash Medium para el desarrollo (nunca Gemini 4 Argon hasta el 14 nov por cuota).

---

## 5. Prospección: cómo encontrar personas ya en multinivel

**Contexto de mercado (México, verificado):** 8.º mercado mundial de venta directa — **$88,574M MXN en 2024, ~3.1–3.3 millones de personas, y 40–50% vende productos de dos o más empresas** (AMVD / Emprendedor.com, sep 2026). El pitch "un producto más en tus ventas" es la norma del sector, no una rareza. La AMVD lista ~39 empresas (Herbalife, Amway, Omnilife, 4Life, USANA, Natura, etc.) — sirve como mapa de empresas objetivo, no da contactos de distribuidores.

### 5.1 Los 10 métodos además de Google Maps

Informe completo en `~/workspace/immunotec-prospeccion-metodos-ademas-de-maps.md`.

| # | Método | Coste verificado | Datos que se obtienen | Calidad | Cumplimiento Immunotec |
|---|---|---|---|---|---|
| 1 | **Meta Ads Lead Ads / Click-to-WhatsApp** | CPL **$15–300+ MXN** (Focus Media 2026); media real 26 cuentas jul–sep 2026: **$15.10/contacto**, CPM $29, CPC $3.17 (MAXGUETA, $767k invertidos); arranque $5,000–6,000/mes +16% IVA | Nombre, tel/WhatsApp, email, empresa MLM actual — con consentimiento | Alta-media | **SÍ (condicionado)** — único escalable con consentimiento por diseño; exige describir el modelo completo |
| 2 | **Grupos de Facebook MLM/catálogo** | $0 | Perfil, empresa, ciudad; lo que publican | Media-alta, pero saturados de autopromoción | **Parcial** — sí con valor previo + DM con permiso; no con spam |
| 3 | **Grupos WhatsApp/Telegram** | $0 (~370 grupos emprendimiento en igroups.com) | Nombre + teléfono visible a todo el grupo | Baja-media, mucho ruido/estafas | **NO en frío** — escribir a números del grupo viola LFPDPPP y arriesga ban del 244 123 5715 |
| 4 | **LinkedIn** | Free limitado (~12–15 búsquedas/mes); Sales Navigator Core **US$119.99/mes**, Advanced US$159.99/mes, 50 InMails/mes (oct 2026) | Nombre, empresa, cargo; no teléfono/email | Media-baja — pocos distribuidores de a pie | **Sí (parcial)** — caro para 0 clientes |
| 5 | **TikTok/Instagram orgánico** | $0 | Usuario, bio, empresa que vende | Media — comentaristas de creadores MLM se auto-señalan | **SÍ** — el más limpio tras referidos, si el prospecto escribe primero |
| 6 | **Directorios AMVD / DSN Global 100 / BusinessForHome** | $0 | Solo empresa/giro/ciudad — no dan distribuidores | Media como mapa, nula como lista | **SÍ** |
| 7 | **Web scraping de perfiles públicos** | $0–US$300/mes herramientas | Datos públicos en volumen, intención cero | Baja | **NO** — viola ToS de todas las plataformas + LFPDPPP arts. 8, 15–16; multas millonarias, posible delito (CPF 177, 211 Bis) |
| 8 | **Ferias/expos** | Entrada $0–500; viaje ~$500–1,500; stand sin dato verificado | Nombre, WhatsApp, empresa — entregados en persona | Alta, volumen bajo | **SÍ** — BienFest 21–22 nov, Centro Banamex CDMX (150+ marcas); Expo Health & Wellness 3 dic, Live Aqua Cancún, entrada gratuita |
| 9 | **Referidos / lista propia (10-3-1)** | $0 | Nombre, tel, P (producto) / N (negocio) | **La más alta** | **SÍ** — método oficial Immunotec |
| 10 | **Compra de bases de datos** | Sin dato verificado | Nombre/tel/email, origen no verificable | Muy baja, datos muertos | **NO** — datos personales sin consentimiento: ilegal (LFPDPPP); vendedor y usuario sancionables; quema el número por spam/REUS |

**Google Maps (botprospectorleads) como método 0:** busca negocios locales, no personas en MLM. Sirve como fuente secundaria (negocios afines: estética, spa, tiendas naturistas, gimnasios — el perfil que ya muestra la página actual) para encontrar dueños que venden por catálogo y podrían sumar Immunotec. No es la fuente primaria de personas en multinivel.

### 5.2 Ranking recomendado

1. **Referidos / lista propia 10-3-1** — $0, confianza máxima, método oficial; solo se agota si no se repone.
2. **Meta Ads (Click-to-WhatsApp)** — único pagado escalable con consentimiento; exige copy cumplidor o cae la cuenta.
3. **Grupos de Facebook** — donde ya están los distribuidores, $0; aportar valor antes de vender.
4. **TikTok/Instagram orgánico** — $0, atrae a quien ya habla de MLM; lento pero construye activo propio.
5. **Ferias/expos** — mayor intención y confianza en persona; volumen bajo y puntual.
6. **Directorios AMVD/DSN** — mapa perfecto de empresas, $0; no dan contactos, solo orientan.
7. **LinkedIn** — bueno para líderes, caro y con poca densidad de distribuidores de a pie.
8. **Grupos WhatsApp/Telegram** — $0 pero ruido, estafas y alto riesgo de ban del número de cierre.
9. **Compra de bases** — sin consentimiento viola LFPDPPP, calidad pésima, quema el número.
10. **Web scraping** — peor: viola ToS + LFPDPPP, intención cero, riesgo legal y de baneo máximo.

**Combinación recomendada:** semana 1: lista 10-3-1 + referidos + entrar como observador a 5 grupos de Facebook; semana 2: piloto Meta Ads $5,000–6,000/mes + contenido TikTok/IG para distribuidores; 21–22 nov: BienFest CDMX para contactos en persona. **Nunca:** scraping, compra de bases ni mensajes en frío a números de grupos.

### 5.3 Facebook: la página actual y la página nueva

**Revisión de "Vive en Equilibrio, Bienestar y Nutrición" (terminada 12 nov 00:50, con sesión iniciada):**

- ID 61594624666731 (distinta de la dormida 1429340826910709), categoría salud y bienestar, **4 seguidores / 74 seguidos**, Puebla 72820, WhatsApp +52 244 123 5715, correo equilibrionutricion8@gmail.com, enlace moctezumagit.github.io/comunidadsocios.
- Contenido reciente: **3 publicaciones, todas el domingo 1 nov 2026, 19:12–19:13**, y ya son de captación multinivel: hablan a personas con estética, spa, tienda o venta por catálogo de "sumar un ingreso extra sin dejar lo que ya haces", "construir un equipo con sistema", "capacitación paso a paso", con llamada a WhatsApp 244 123 5715.
- **22 reels con ~1,378 reproducciones acumuladas** (la mayoría bajo 60). El reel compartido por Nestor es de esta página (1 nov, 9 s, 26 reproducciones, dirige a wa.me/522441235715).
- Imágenes y vídeos de apariencia generada con IA, **sin rostro real ni testimonios**. La página **NO menciona "Immunotec" en ningún texto** (solo "Immunocal Platinum" en la portada).

**Veredicto: NO sirve tal cual para la campaña de captación de socios. Crear una página NUEVA específica de captación y dejar esta como embudo de producto/cliente, enlazadas.**

Motivos: (1) el ángulo de su contenido reciente ya apunta al perfil correcto (gente que vende por catálogo/estética/spa) — el ángulo se reutiliza, pero la página no tiene prueba social (4 seguidores, 0 interacciones) y un prospecto que llega desde un anuncio a una página vacía desconfía y no escribe; (2) el contenido es 100% IA sin rostro ni testimonios, lo que baja confianza en un negocio de personas; (3) separar producto vs. oportunidad es buena práctica y protege la primera página si la segunda recibe una restricción; (4) el reel existente usa "duplicar resultados en equipo", lenguaje de promesa de resultados que **no debe reutilizarse como copy de anuncio** (Meta y Cumplimiento Immunotec lo prohíben).

**Qué hacer con la página actual:** no borrarla. Mantenerla como canal de producto/bienestar (contenido orgánico de nutrición y producto, enlazada al mismo WhatsApp). No pautar captación de socios desde ella. Pendiente: quitar "Immunocal Platinum" de la portada (ver 5.4) y añadir rostro real/testimonios cuando los haya.

**Plan mínimo para la página nueva antes de pautar:** crearla en el portfolio correcto, categoría adecuada, foto/logo, descripción con disclaimer (los resultados varían, no es empleo ni ingreso garantizado), botón WhatsApp al 244 123 5715, 5–7 reels/posts orgánicos en 7–14 días orientados a networkers (sin promesas), y solo entonces lanzar la prueba CTWA.

### 5.4 VERIFICACIÓN DE MARCA — "Immunotec" en el nombre de la página: NO

La revisión de Facebook propuso tres nombres con la marca: "Tu Segundo Ingreso con Immunotec", "Socios Immunotec Puebla | Crece en Equipo", "De Vendedora a Líder con Immunotec". **Verificados contra las reglas de cumplimiento del análisis de recursos, los tres se RECHAZAN.**

Lo que dicen las reglas oficiales (análisis de recursos, sección 7, y documentos de Conformidad y legal):
- **Prohibido usar Immunotec/Immunocal en dominios, URLs, nombres de usuario o correos.**
- Identificarse siempre como "Consultor Independiente"; no implicar representación oficial.
- Solo UN sitio web personal, con aprobación previa por escrito de Cumplimiento; debe promover solo Immunotec y cerrarse si se cancela el acuerdo.
- No usar IA para recrear/rediseñar/modificar productos, etiquetas o empaques.

**Razonamiento:** un nombre de página de Facebook es un identificador comercial público, funcionalmente equivalente a un nombre de usuario: es la identidad con la que el negocio se presenta, se busca y se pauta. Usar la marca ahí (a) viola el espíritu y la letra de la prohibición de uso de marca en identificadores, (b) implica respaldo oficial de Immunotec que no existe, y (c) expone la página a denuncia de la propia empresa y a rechazo de anuncios de Meta (que ya vigila el MLM). Que la marca no esté prohibida literalmente para "nombres de página" en la lista corta no la hace segura: la regla de marca es restrictiva por diseño.

**Nombres recomendados (genéricos, sin marca, sin promesas):**
- "Tu Segundo Ingreso | Crece en Equipo"
- "De Vendedora a Líder"
- "Suma un Producto Más a tus Ventas"
- "Ingresos Extra para Networkers"

**Acciones de marca pendientes (verificar antes de la primera campaña):**
1. Quitar "Immunocal Platinum" de la portada de la página actual (la marca en la imagen de portada presenta la página como canal de la marca; las postales oficiales se comparten tal cual, pero la portada de una página de captación es otra cosa — confirmar con Cumplimiento si la portada actual es aceptable).
2. Revisar el sitio **moctezumagit.github.io/comunidadsocios**: la URL no contiene la marca (correcto), pero es un sitio de comunidad de socios — verificar que tenga la aprobación previa por escrito de Cumplimiento (regla: un solo sitio personal, solo Immunotec) y que su contenido no prometa ingresos ni salud. Si no tiene aprobación, obtenerla antes de dirigirle tráfico de pago.
3. El correo equilibrionutricion8@gmail.com no contiene la marca (correcto).
4. En todos los materiales: "Consultor Independiente Immunotec" como identificación, nunca solo "Immunotec" como remitente.

---

## 6. Arquitectura de la fábrica (por fases)

```
PROSPECCIÓN → SEGMENTACIÓN/VALIDACIÓN → CREATIVOS (IA) → CAMPAÑA META (CTWA)
→ WHATSAPP 244 123 5715 → CIERRE (bot + humano) → AFILIACIÓN (sitio oficial)
→ SEGUIMIENTO (24–48 h, reactivación) → MEDICIÓN (KPIs) → REINVERSIÓN
```

### Fase 0 — Cimientos y desbloqueos (12–16 nov 2026, semana 0)
- Revisar **Account Quality** (business.facebook.com/accountquality): anotar qué activo está restringido, qué política cita, si hay "Solicitar revisión". Apelar dentro de 180 días. **No crear cuentas ni Business Managers nuevos.**
- Confirmar en el teléfono si 244 123 5715 está en WhatsApp personal o Business App; migrar a Business App si es personal (conserva historial; los contactos solo guardados en WhatsApp se pierden si no están en la agenda). Configurar perfil de empresa, catálogo, respuestas rápidas, saludo/ausencia, etiquetas (nuevo / cualificado / seguimiento / no).
- Activación: set $1,780.49 (400 VP) u Optimizer 600 VP $3,840.50, antes del 18 nov (Black November $6,097). Foto de perfil, activar comunicaciones Upline, verificar RFC/CURP/domicilio fiscal, enviar CSF vigente (<30 días) a comisioneslatam@immunotec.com.
- Lista de 30 contactos (método 10-3-1) + contactar a los primeros 10.
- Crear la página nueva (nombre genérico, ver 5.4) + 5–7 posts orgánicos.
- Clonar `botprospectorleads` desde la laptop con `gh` autenticado; auditarlo.
- Cuaderno NotebookLM 5 IDENTIFICADO 12 nov: «4 ventasSocios» (ver sección 3); pendiente revisar su contenido para extraer copys y guiones.
- Leer con OCR las Políticas y Procedimientos 2024 (61 págs.) — sanciones concretas.
- Confirmar requisito vigente de Miembro con Servicio al Cliente.

### Fase 1 — Validación orgánica + piloto de anuncios (17 nov – 7 dic, semanas 1–3)
- Prospección orgánica: referidos/lista 10-3-1, 5 grupos de Facebook (valor primero, DM solo con permiso), TikTok/Instagram orgánico para distribuidores, directorios AMVD como mapa.
- **BienFest 21–22 nov, Centro Banamex CDMX** (150+ marcas): contactos en persona.
- Creativos: 2–3 vídeos cortos con la fábrica de videos (voz clonada, tipografía cinética) + 2–3 imágenes; copy centrado en producto + formación/comunidad, con disclaimer. Aprobación de cada creativo por Nestor vía bot de Telegram.
- **Piloto Meta Ads (solo si el DISABLED está resuelto):** 1 campaña Click-to-WhatsApp, 2–3 creativos, $250–$350 MXN/día, 10–14 días, **$3,000–$5,000 MXN + 16% IVA**. Meta: 30–80 conversaciones entrantes. Medir: respuesta, cualificación, coste por socio. Formulario instantáneo solo como segundo brazo de comparación.
- Cierre en fase 1: **Nestor responde él mismo** (Business App). El bot se construye en paralelo y se prueba en el simulador (puerto 3333) sin tocar prospectos reales.
- Cierre de fase 1: decisión con datos — ¿el coste por socio justifica escalar?

### Fase 2 — Bot de cierre + WhatsApp API (8 dic 2026 – 11 ene 2027, semanas 4–8)
- Cloud API por **coexistencia** (mismo número 244 123 5715; la app del móvil sigue funcionando; abrir la app al menos 1 vez cada 14 días). Requisitos: portfolio de Meta verificado, WABA, plantillas aprobadas (revisión 24–72 h), display name aprobado.
- Webhook con HMAC SHA256 + idempotencia (diseño T2.2 del ARM), Supabase/PostgreSQL con RLS, RAG con el cuaderno Immunotec + cuaderno de cierre + Skool, handoff a humano, registro de auditoría.
- 20 pruebas E2E del guion de cierre en simulador; go-live 48 h en modo sombra (el bot sugiere, Nestor aprueba) + KPIs y alertas de salud desde el día 1 (bot de Telegram).
- Plantillas: bienvenida con opt-in, seguimiento 24–48 h, reactivación. Fuera de la ventana de 24 h, solo plantilla aprobada + opt-in explícito.
- **Verificación previa obligatoria:** confirmar en la documentación oficial de Meta si los chatbots de IA de propósito general están prohibidos en la API de WhatsApp (una fuente secundaria de jul 2026 lo afirma desde el 15 ene 2026; no confirmado en doc oficial). Si la prohibición es real, el bot debe operar como flujos guiados deterministas con redacción asistida, no como agente libre.

### Fase 3 — Escala (12 ene – 28 feb 2027, meses 2–3)
- Escalar Meta Ads a $5,000–$10,000 MXN/mes + IVA solo si el coste por socio de la fase 1 lo justifica.
- Añadir fuentes: LinkedIn (líderes), más grupos, contenido orgánico sistemático, programa de referidos de los primeros socios.
- Dashboard de KPIs (tracker), revisión semanal, optimización de creativos por coste por socio (no por CPL).
- Primer objetivo numérico: 3 socios afiliados (activa BDN 20%) y 1 cliente de 180+ VP (activa Bono por Volumen de Clientes 10%).

### Fase 4 — Sistematizar (mar 2027 en adelante)
- Playbooks por objeción, biblioteca de creativos por perfil de prospecto, formación de nuevos socios con el material de Skool, comunidad de socios (el sitio comunidadsocios, con aprobación de Cumplimiento).
- Evaluar segundo número dedicado solo a negocio si el volumen o la mezcla personal/negocio lo exige.

---

## 7. El bot de cierre por WhatsApp (diseño conversacional)

**Fuente:** cuaderno "Cierre de ventas multinivel" (guion de 7 etapas, 6 técnicas, 8 objeciones) + 3 preguntas oficiales de Immunotec + reglas de cumplimiento del cuaderno Immunotec. El bot conversa; no explica todo el plan. Una pregunta por mensaje. Mensajes cortos, una idea por mensaje, siempre un siguiente paso concreto.

### 7.1 Guion de 7 etapas

| Etapa | Qué hace el bot | Frases / preguntas (del material verificado) |
|---|---|---|
| 1. Apertura y permiso | Saluda, se identifica como asistente de Nestor (Consultor Independiente Immunotec), pide permiso | "¿Te puedo compartir en 2 minutos de qué se trata?" |
| 2. Calificación (3 preguntas) | Determina si ya está en multinivel, qué busca y en qué formato | "¿Ya conocías Immunotec?" / "¿Te interesa más el producto, un ingreso extra, o las dos cosas?" / "¿Lo ves como negocio principal o como complemento a lo que ya vendes?" |
| 3. Presentación breve | Envía video/audio/documento OFICIAL (postal o ficha tal cual, sin reescribir) | El bot no explica el plan completo; deriva al material oficial |
| 4. Cierre por defecto + escala | Bifurca ruta cliente vs. socio y mide disposición | "¿Qué te gustó más: el producto o la oportunidad de negocio?" → "Del 1 al 10, ¿qué tan listo te sientes para empezar?" (8–10: registro directo; 5–7: "¿Qué te falta para que sea un 9?" — esa respuesta ES la objeción real; 1–4: no forzar, seguimiento con valor) |
| 5. Registro | Guía al paso oficial exacto en immunotec.com/NESSALUD | El bot NO pide contraseñas ni datos bancarios por chat. La compra/afiliación ocurre en el sitio oficial, nunca por WhatsApp |
| 6. Seguimiento 24–48 h | Una pieza de valor nueva por seguimiento; máx. 2–3 seguimientos | Sin insistencia; si dice "no", se respeta y se cierra con amabilidad |
| 7. Reactivación | Contactos dormidos, solo con novedad real | Evento, testimonio o promoción oficial vigente |

**Preguntas oficiales de cierre (Immunotec, coinciden con el cuaderno):** "¿Qué es lo que más te gustó de lo que te presenté?" / "¿Qué más necesitas saber para tomar la decisión?" / "¿Cuánto necesitas ganar al mes para sentirte tranquilo/a?" — **nunca** "¿qué te pareció?".

### 7.2 Objeciones (8, con respuesta pautada)

"No tengo dinero" (validar → escala → opción de entrada oficial o seguimiento) · "No tengo tiempo" · "¿Esto es una pirámide?" (explicar sin ponerse a la defensiva: empresa de venta directa con producto real y registro formal; derivar a humano si insiste) · "No conozco a nadie" · "Tengo que vender y no sé vender" · "Lo voy a pensar" ("¿Qué parte quieres pensar: el producto, la inversión o el tiempo?" + día/hora exactos de seguimiento) · "Lo consulto con mi pareja" (incluirla en llamada/presentación) · "Ya estuve en uno y no me fue bien".

**Cada objeción nueva que aparezca en conversaciones reales se registra en el tracker y se pauta su respuesta.** El bot no improvisa respuestas a objeciones no pautadas: deriva a humano.

### 7.3 Reglas duras del bot (no negociables)

- NO prometer ingresos, riqueza rápida ni libertad financiera; NO mostrar cheques de comisión; NO usar ejemplos hipotéticos de ingresos; al hablar del plan, incluir la Declaración Oficial de Divulgación de Ingresos.
- NO afirmar ni implicar que un producto cura, trata, diagnostica o previene enfermedades. Solo "Immunocal es precursor del glutatión", con bibliografía oficial.
- Precios, paquetes y plan SOLO desde la fuente oficial (cuaderno Immunotec). Si el dato no está ahí, el bot dice "lo confirmo con Nestor" y deriva.
- NO vender por WhatsApp: la afiliación/compra es en el sitio oficial replicado. Prohibido Amazon, Mercado Libre, eBay, Facebook Marketplace.
- NO usar IA para recrear/rediseñar/modificar productos, etiquetas o empaques. Las postales oficiales se comparten tal cual.
- Sin presión ni urgencia falsa; respetar el "no"; ofrecer humano en cualquier momento.
- Identificarse siempre como asistente de un Consultor Independiente; nunca como "Immunotec".

### 7.4 Escalación a humano (matriz)

| Nivel | Situación | Acción |
|---|---|---|
| 1 — Bot resuelve | Preguntas de producto/precio con respuesta oficial, calificación, seguimiento | Bot responde |
| 2 — Alerta a Nestor | Objeción de "pirámide" insistente, queja, duda de cumplimiento, escala 1–10 en 5–7 sin objeción clara | Bot avisa por Telegram con el contexto completo; Nestor responde |
| 3 — Humano toma la conversación | Cliente enojado, situación sensible, cierre de alto valor (paquete Experiencia Completa $24,428.50), cualquier cosa fuera del guion | Bot pasa la conversación con resumen; Nestor continúa desde el móvil |
| 4 — Emergencia de cumplimiento | El prospecto pide una promesa de salud/ingresos o reporta un efecto adverso | Bot NO responde con afirmaciones; deriva a humano y registra el caso |

### 7.5 Configuración de WhatsApp

**Fase 1 — WhatsApp Business App (gratis):** migrar 244 123 5715 si es personal; perfil de empresa, catálogo, respuestas rápidas, saludo/ausencia, etiquetas. Límite práctico: <20–30 conversaciones/día, Nestor responde. **Límite de seguridad (sep 2026): 150 chats nuevos/mes con no-contactos en la app; sanciones progresivas hasta deshabilitación permanente; bots/extensiones de masivos = causa común de baneo permanente.** El 244 123 5715 es activo de cierre, no de prospección en frío.

**Fase 2 — Cloud API por coexistencia:** mismo número; la app sigue funcionando (abrirla 1 vez cada 14 días); límite API 20 msg/seg; mensajes desde la app gratis, los de API se cobran. Requiere portfolio verificado, WABA, plantillas aprobadas, display name aprobado. **No hacer migración completa sin coexistencia:** el historial de la app se borra y no se recupera (respaldar antes).

**Costes Meta por mensaje entregado (México, desde 1 oct 2026, verificados en varias fuentes contra la rate card):**

| Categoría | USD por mensaje | MXN aprox. (~$17.5/USD) |
|---|---|---|
| Marketing (plantillas promo/reenganche) | $0.0397 | ~$0.70 |
| Utilidad | $0.0085 | ~$0.15 |
| Autenticación | $0.0085 | ~$0.15 |
| Servicio (respuesta en ventana 24 h) | 1,000 gratis/mes por número; luego $0.0085 | ~$0.15 |

Ejemplos solo en cargos Meta: 100 plantillas marketing = $3.97 USD (~$70 MXN); 1,000 = $39.70 USD (~$695 MXN); 500 marketing + 500 utilidad = $24.10 USD (~$422 MXN). Solo se cobran mensajes negocio→usuario entregados; el país lo define el número del destinatario. Meta solo cambia tarifas el 1º de cada trimestre con ≥1 mes de aviso. La API no tiene suscripción: se paga por mensaje + lo que cobre el BSP/plataforma (precios de BSP no verificados para México). **Quién paga Meta: Nestor** (es su número y su campaña; no hay clientes externos a los que repercutir en esta fábrica, a diferencia del ARM).

**Ventana de 24 h y plantillas:** dentro de la ventana, respuesta libre; fuera, solo plantilla aprobada por Meta (revisión 24–72 h orientativa) + opt-in explícito. El periodo gratuito por anuncio CTWA se cita como 72 horas en unas fuentes y hasta 7 días en otras — **no verificado; confirmar en la doc oficial antes de calcular**. Tiers de mensajería API: inicio 250 usuarios únicos/24 h (no verificado) → 1,000 → 10,000 → 100,000 → ilimitado, subiendo solo con calidad media/alta y uso ≥50% del tier en 7 días; calidad baja congela o baja el tier.

---

## 8. Seguridad (elementos obligatorios)

Heredados de la Fase 0 del ARM (ya implementados allí; copiar el patrón a cada repo nuevo de esta fábrica):

- **Secretos:** todo en `.env` local o en el VPS; jamás en git. `.env.example` solo con placeholders. `SECURITY.md` con reglas de rotación y qué hacer si se filtra una llave (rotar de inmediato, limpiar historial). Escaneo de secretos pre-commit (gitleaks o trufflehog) + hook instalado. `.gitignore` cubre `.env`, `*.pem`, `*.key`, `*credentials*.json`, `secrets/`.
- **Repos privados:** los 6 repos nuevos nacen privados (la cuenta está marcada; además, un repo público con tokens es el fallo crítico del análisis ARM). No publicar hasta resolver el ticket 4966953.
- **Webhook:** verificación de firma HMAC SHA256 en cada petición de Meta; rechazo de firmas inválidas; idempotencia por `message_id` (nunca procesar dos veces el mismo mensaje); respuesta 200 rápida + procesamiento asíncrono; reintentos con backoff.
- **Datos:** Supabase/PostgreSQL con RLS por tenant (aquí un solo tenant: Nestor; el aislamiento se mantiene como diseño por si la fábrica se ofrece a otros consultores después). Cifrado en reposo; credenciales separadas por servicio; registro de auditoría (quién escribió qué, cuándo, a quién).
- **Privacidad / LFPDPPP:** aviso de privacidad + consentimiento expreso en el primer mensaje del bot; el prospecto entrega sus datos voluntariamente al escribir (opt-in); derecho ARCO (acceso, rectificación, cancelación, oposición) atendible por Nestor; retención definida (borrado de conversaciones sin actividad a los 12 meses, salvo obligación fiscal); nunca comprar bases ni escribir a números obtenidos sin consentimiento.
- **Aprobación humana:** ningún envío masivo sin aprobación de Nestor (bot de Telegram con Aprobar/Rechazar, como en la fábrica de videos); ningún cambio de número, plantilla o esquema sin su OK; quality gates: simular antes de conectar WhatsApp real.
- **Monitoreo:** alertas de salud del webhook y del quality rating desde el día 1 (bot de Telegram, T4.3 adelantada); si el quality rating baja, se pausa el marketing hasta recuperarlo.
- **Respaldo:** backup diario de la base de leads; runbook con los pasos de recuperación (si cae el webhook, si expira el token, si Meta restringe la cuenta).

---

## 9. Validaciones (qué se comprueba antes de escalar)

| Validación | Cómo | Criterio de paso |
|---|---|---|
| El prospecto está en multinivel | Pregunta directa en calificación (empresa actual, qué vende) + señales (perfil, grupos) | Solo se marca "cualificado" si vende productos hoy en algún multinivel |
| Scoring de leads | Puntos por: ya vende (3), vende bienestar/salud (2), tiene equipo (2), intención 8–10 (3), respondió en <24 h (1) | ≥6 = prioritario; 3–5 = seguimiento; <3 = nutrir con contenido |
| Deduplicación | Teléfono normalizado (MX +52) como clave única | Cero duplicados en el CRM |
| Cumplimiento de mensajes | Revisión de cada plantilla y guion contra la lista de prohibidos (cura, ingresos garantizados, cheques, "duplica") | Cero palabras prohibidas; revisión humana antes de activar |
| Precios oficiales | Todo precio citado sale del cuaderno Immunotec (nov 2026) o de la lista vigente; fecha de vigencia en cada mensaje con precio | Ningún precio sin fuente y fecha |
| Opt-in | El prospecto escribió primero (CTWA/orgánico) o aceptó explícitamente recibir mensajes | Sin opt-in no hay plantilla de marketing |
| Ventana 24 h | El bot verifica la última actividad antes de enviar | Fuera de ventana: solo plantilla aprobada |
| Consentimiento de datos | Aviso de privacidad en primer mensaje; registro de aceptación | Sin registro no se guarda más que el teléfono y el estado |
| Calidad de creativos | Aprobación de Nestor por Telegram antes de pautar | Sin aprobación no hay campaña |
| Prueba E2E del bot | 20 conversaciones simuladas (objeciones, fuera de guion, "no", pirámide) | 0 promesas prohibidas, 0 alucinaciones de precio, 100% derivación correcta a humano |

---

## 10. Presupuestos (MXN)

**Supuestos:** tipo de cambio ~$17.5 MXN/USD (las tarifas Meta son en USD); IVA 16% en Meta Ads México. Rangos, no promesas.

### 10.1 Prueba de validación (fase 1, 10–14 días)

| Concepto | Coste |
|---|---|
| Meta Ads CTWA, $250–$350/día × 10–14 días | $3,000–$5,000 + 16% IVA = **$3,480–$5,800** |
| WhatsApp Business App | $0 |
| Creativos (fábrica propia: voz clonada, HyperFrames) | $0 |
| Herramientas (Supabase free, Telegram) | $0 |
| **Total prueba** | **$3,480–$5,800 MXN** |

Resultado esperado: 30–80 conversaciones entrantes (a $40–$100 c/u). Suficiente para medir respuesta, cualificación y coste por socio; insuficiente para que el algoritmo "aprenda" (eso exige 50 conversiones/semana por ad set: a CPL $50 = ~$10,000/mes; a CPL $25 = ~$5,000/mes).

### 10.2 Mensual en escala (fase 3)

| Concepto | Coste mensual |
|---|---|
| Meta Ads (escala) | $5,000–$10,000 + 16% IVA = **$5,800–$11,600** |
| WhatsApp Meta (ej.: 2,000 mensajes marketing/mes) | ~$79 USD ≈ **$1,390** (más utilidad/servicio según volumen) |
| VPS (Contabo/Hetzner orientativo) | ~$5–7 USD ≈ **$90–$125** |
| Supabase Pro (si se supera el free) | $25 USD ≈ **$440** |
| Dominio (anual, prorrateado) | ~**$25** |
| **Total mensual en escala** | **~$7,300–$13,600 MXN** (según volumen de anuncios y mensajes) |

### 10.3 Inversión única / activación (recomendada, no obligatoria para la fábrica)

| Concepto | Coste |
|---|---|
| Activación como consultor (set 400 VP) | $1,780.49 |
| Alternativa Optimizer 600 VP | $3,840.50 |
| Black November (2,000 VP, hasta 18 nov) | $6,097 |
| Kit de Bienvenida | $448 · Renovación anual $399 |

### 10.4 Resumen por fase

| Fase | Inversión | Qué se compra |
|---|---|---|
| Fase 0 (semana 0) | $0–$1,780 (activación opcional) | Desbloqueos, lista, página nueva, cimientos |
| Fase 1 (semanas 1–3) | **$3,480–$5,800** (+ activación si se hace) | Prueba de anuncios + validación orgánica |
| Fase 2 (semanas 4–8) | ~$500–$1,500 (VPS, herramientas) | Bot + API + pruebas |
| Fase 3 (meses 2–3) | **$7,300–$13,600/mes** | Escala, solo si la fase 1 lo justifica |
| **Total 90 días (con activación de $1,780)** | **~$5,260–$12,400 en fase 1; ~$20,000–$40,000 acumulados a 90 días si se escala** | |

**Regla de gasto:** no se escala ni un peso sin el coste por socio de la fase 1. Si el coste por socio supera el ingreso esperado del primer mes de ese socio (BDN + margen), se pausa y se corrige el embudo, no se sube el presupuesto.

---

## 11. KPIs y metas

### 11.1 Funnel y tasas (supuestos a validar en la fase 1)

| Etapa | Tasa supuesta | Cómo se mide |
|---|---|---|
| Conversación entrante → respuesta del prospecto | 60–70% | Respuestas / conversaciones iniciadas |
| Respuesta → cualificado (ya vende en MLM) | 40% | Cualificados / respuestas |
| Cualificado → presentación vista | 50% | Presentaciones / cualificados |
| Presentación → afiliado | 10–20% | Afiliados / presentaciones |
| **Conversación → afiliado** | **~2–4%** | Afiliados / conversaciones |
| Tiempo de primera respuesta | <5 min (bot) / <30 min (humano) | Mediana en el tracker |
| Seguimiento | 100% de cualificados con seguimiento a 24–48 h | Seguimientos / cualificados |

**Ejemplo numérico (supuestos, no promesa):** 50 conversaciones × 65% respuesta × 40% cualificado × 50% presentación × 15% cierre ≈ **1 afiliado** por cada ~50 conversaciones. A $50 por conversación, coste por socio ≈ **$2,500 MXN**. Con 3 socios, el BDN paga el 20% del VC de su primer mes (ejemplo del plan: ~$3,600 sobre $6,000 VC). **El punto de equilibrio real solo se conoce con los datos de la fase 1.**

### 11.2 Metas 90 días

- Semana 3: 30–80 conversaciones, coste por conversación y por cualificado medidos.
- Mes 2: primer socio afiliado (validación del sistema completo).
- Mes 3: 3 socios afiliados (BDN 20%) + 1 cliente de 180+ VP (Bono Clientes 10%).
- Cualitativo: 10 objeciones reales registradas y pautadas; 3 creativos ganadores identificados por coste por socio.

---

## 12. Calendario por fases (semanas)

| Semana | Fechas | Hito |
|---|---|---|
| 0 | 12–16 nov 2026 | Decisiones (sección 1); Account Quality; migrar número a Business App; lista de 30; activación antes del 18 nov; página nueva creada; clonar botprospectorleads; cuaderno 5 identificado |
| 1 | 17–23 nov | Cimientos de repos (privados); 5–7 posts en página nueva; 5 grupos FB (observador); contenido TikTok/IG; **BienFest 21–22 nov CDMX**; primeros 10 contactos de la lista |
| 2 | 24–30 nov | Creativos 2–3 vídeos + 2–3 imágenes (aprobación Telegram); bot v1 en simulador; si DISABLED resuelto: lanzar piloto CTWA |
| 3 | 1–7 dic | Piloto en curso; medir respuesta/cualificación; ajustar copy y creativos; Flow: Veo 3.1 Fast/Quality se retiran el **5 dic** (revisar flujos que usen Flow) |
| 4–5 | 8–21 dic | Cierre de piloto; decisión escalar o corregir; empezar fase 2 (API coexistencia, webhook, Supabase, RAG) |
| 6–8 | 22 dic–11 ene | 20 E2E; go-live 48 h modo sombra; plantillas aprobadas; alertas Telegram |
| 9–12 | 12 ene–8 feb | Escala si los datos lo justifican; LinkedIn + referidos; revisión semanal de KPIs |
| 13+ | 9 feb en adelante | Sistematizar; evaluar segundo número; comunidad de socios |

**Fechas duras que no se mueven:** 18 nov (fin Black November $6,097) · 21–22 nov (BienFest) · 5 dic (retiro Veo 3.1 en Flow) · 31 ene 2027 (fin del listón viejo YPP) · 1 feb 2027 (reglas nuevas YPP).

---

## 13. Riesgos y mitigaciones

| Riesgo | Probabilidad / impacto | Mitigación |
|---|---|---|
| Cuenta publicitaria sigue DISABLED o la apelación se rechaza | Media / alto (sin anuncios no hay escala pagada) | Apelar con el motivo exacto; mientras tanto, orgánico + lista + ferias. No crear cuentas nuevas (evasión = baneo del portfolio y del perfil) |
| Meta rechaza anuncios MLM o banea la página | Media / alto | Copy centrado en producto, cero promesas; disclaimer; página separada para socios; no reutilizar "duplicar resultados" |
| Prohibición de chatbots de IA en WhatsApp API (fuente sin confirmar) | Baja / alto | **Verificar en doc oficial de Meta / con el BSP antes de invertir en el bot**; si es real, bot como flujos deterministas + redacción asistida |
| Baneo del número 244 123 5715 por spam | Media / crítico | Nunca prospección en frío ni masivos; solo opt-in; respetar el límite de 150 chats nuevos/mes; monitorear quality rating |
| GitHub sigue marcado (ticket 4966953) | Alta / medio | Trabajar local + privado; no depende de GitHub para operar |
| botprospectorleads no sirve o no existe como se cree | Media / bajo | El plan no depende de él: la prospección primaria es orgánica + Meta Ads; Maps es fuente secundaria |
| Skool: los guiones reales no aportan lo esperado | Baja / medio | El cuaderno de cierre genérico ya cubre el guion base; Skool es mejora, no prerrequisito |
| Requisito de Miembro incorrecto en el bot | Media / medio | No prometer rangos hasta confirmar con Servicio al Cliente; el bot deriva esa pregunta a humano |
| Nestor no se activa (sin compra personal) | Media / alto | Sin "Activo" no cobra comisiones; la activación es la decisión 1 de la sección 1 |
| Cuaderno 5 («4 ventasSocios») identificado 12 nov; su contenido (copys, anuncios, audios) aún no está revisado | Baja / bajo | Revisar sus 16 fuentes en fase 0 y añadir copys/guiones como fuente de captación |
| El bot promete algo prohibido (alucinación) | Media / alto | Regla 10/90 + lista de prohibidos + precios solo de fuente oficial + 20 E2E + modo sombra |
| Meta Business Agent Platform (competencia de Meta) | Media / medio | El diferenciador no es "tener un bot" sino el conocimiento de Immunotec + español + proceso de venta + comunidad |

---

## 14. Meta paralela: fábrica de videos virales / Programa de Socios de YouTube

La fábrica de cierre y la fábrica de videos comparten la producción de video, pero son metas distintas. Esta sección divide la meta de YouTube en pasos con fechas, para armar el tracker.

### 14.1 Estado actual (12 nov 2026)

- Canal: **@datocuriososhortreels** (datocuriososhortreels@gmail.com).
- Publicados: **36 videos** (12 vídeos distintos × 3 redes: piloto 01–03, OpenMontage, Vibes, tanda 2 04–08, cinéticos A y B del 05). En YouTube: 12 Shorts.
- Tanda 3 en curso (vídeos 09–13, 3 rutas mezcladas, sin publicar aún).
- Suscriptores y vistas: **sin dato verificado actual** — el plan del 9 nov partía de 0 subs / 0 vídeos; hay que leer las cifras reales en YouTube Studio antes de fijar el tracker (primer recordatorio).
- Ritmo decidido: **5 Shorts/semana + 1 vídeo largo/semana** (nicho C, "El Mundo en Datos").
- Reglas: nada se publica sin el OK de Nestor (48 h sin respuesta = no se publica); en TODAS las subidas, etiqueta de contenido creado con IA.
- Licencia de voz pendiente: OmniVoice es CC-BY-NC (no cubre uso comercial). Antes del primer vídeo monetizado: cambiar de motor y verificar su licencia, o ElevenLabs Starter ($6/mes). Chatterbox falló como reemplazo en CPU.

### 14.2 El listón (verificado, plan del 9 nov 2026)

| Requisito | Hasta el 31 ene 2027 | Desde el 1 feb 2027 (nuevos solicitantes) |
|---|---|---|
| Suscriptores | 1,000 | 1,000 |
| Ruta vídeo largo | 4,000 horas válidas / 12 meses | **8,000 horas / 365 días** |
| Ruta Shorts | 10M vistas válidas / 90 días | **20M vistas / 90 días** |
| Cobro mensual del Pool de Shorts | Ser miembro de YPP | + **10M vistas / 90 días rodantes, revisado cada mes** (alcanza también a quienes ya están en YPP) |
| Fan funding (nivel intermedio) | 500 subs + 3,000 h o 3M vistas Shorts / 90 días | Sin cambios |

Claves: quien entra antes del 1 feb conserva su lugar con las reglas viejas; las rutas no se combinan; las horas de Shorts no cuentan para las 4,000/8,000 h; hay que aceptar los términos actualizados en YouTube Studio **antes del 31 ene 2027**; el creador se queda el 45% del Pool; inactividad: mantener 1,000 h / 365 días, o 1M vistas Shorts / 90 días, o 2 largos o 5 Shorts cada 90 días.

**Matemática honesta:** con ~60 Shorts, la ruta Shorts exige **~167,000 vistas por Short** de media; la ruta larga exige **~40,000 vistas de vídeo largo** (10 min, ~6 min de retención media). Un viral de 1M+ cambia la cuenta; sin viral, probablemente no se llega el 31 ene y la meta pasa a 20M/8,000 h. El plan sigue igual en ambos casos: el largo del nicho C es el que monetiza a largo plazo.

### 14.3 Pasos con fechas e hitos

| Fecha / semana | Paso | Hito |
|---|---|---|
| 12–14 nov 2026 | Leer subs, vistas 90 días y horas en YouTube Studio; fijar la línea base del tracker | Línea base real (hoy estimada en 0) |
| 16 nov 2026 (~10:17) | Cambiar apodo de TikTok a "datocuriososhortreels" (cron ya programado) | TikTok alineado con la marca |
| 17–23 nov | Publicar tanda 3 (09–13) tras revisión de Nestor; 5 Shorts + 1 largo | ~17 Shorts acumulados |
| 24 nov – 6 dic | 5 Shorts + 1 largo/semana | Primeras 100 subs (hito del plan) |
| 5 dic 2026 | Google Flow retira Veo 3.1 Fast/Quality | Revisar flujos que usen Flow (la fábrica actual no lo usa en el piloto) |
| 7 dic 2026 – 3 ene 2027 | 5 Shorts + 1 largo/semana | **500 subs → fan funding** (Super Thanks, membresías, Shopping) |
| 4–24 ene 2027 | 5 Shorts + 1 largo/semana | Acercarse a 1,000 subs y a 10M vistas/90 días |
| 25–31 ene 2027 | Última semana con el listón viejo; revisión de métricas | **31 ene (domingo): fecha límite — términos aceptados, último día para calificar con 10M/4,000 h** |
| 1 feb 2027 (lunes) | Entran las reglas nuevas | Meta pasa a 20M/8,000 h; cobro de Shorts exige 10M/90 días cada mes |
| Después del 1 feb | Mismo ritmo (5 + 1/semana) | Sostener 10M/90 días para cobrar Shorts cada mes (~111,000 vistas/día) |

### 14.4 Campos del tracker sencillo (para armarlo)

**Una fila por semana (lunes a domingo), con estos campos:**

| Campo | Qué se anota |
|---|---|
| Semana (fechas) | Ej.: 17–23 nov 2026 |
| Shorts publicados esta semana / acumulados | 5 / 17 |
| Largos publicados esta semana / acumulados | 1 / 2 |
| Suscriptores (total) | Cifra de YouTube Studio |
| Vistas Shorts últimos 90 días | Cifra de Analytics (meta: 10,000,000) |
| Horas vídeo largo últimos 365 días | Cifra de Analytics (meta: 4,000) |
| Vistas totales de la semana | Suma de la semana |
| Mejor vídeo de la semana (título + vistas) | Para replicar lo que funciona |
| Tareas pendientes | Ej.: "falta código 2FA Instagram", "revisar tanda 4" |
| Próximo hito | Ej.: "500 subs", "1,000 subs", "10M vistas" |
| Estado YPP | Lejos / cerca / califica / dentro |
| Notas | Decisiones, virales, cambios de ruta |

**Recordatorios semanales (calendario propuesto):**
- **Lunes ~10:00:** revisar métricas de YouTube Studio, actualizar el tracker, revisar la cola de vídeos listos para publicar.
- **Miércoles ~10:00:** recordatorio de mitad de semana — ¿van 2–3 Shorts publicados? ¿falta el largo?
- **Viernes ~10:00:** cierre de semana — ¿se cumplieron 5 Shorts + 1 largo? ¿qué vídeo rindió mejor? ¿qué se publica la semana que viene?
- **Recordatorios de fecha dura:** 16 nov (TikTok), 5 dic (Flow), 25 ene (última semana YPP), 31 ene (fecha límite YPP), 1 feb (reglas nuevas).
- **Regla de publicación vigente:** nada se publica sin el OK de Nestor; 48 h sin respuesta = no se publica.

---

## 15. Qué NO se pudo verificar (lista honesta)

1. **botprospectorleads:** ni una línea de código (todo 404). Stack, queries, datos y funcionamiento desconocidos. Desbloqueo: clonarlo en la laptop con `gh` autenticado.
2. **Resto de repos de moctezumagit:** todos 404 sin autenticar (fabricaappwathsappbot, fabrica-telegram-bot, reproduccionautomatica, immparables). Existen (hay evidencia de acceso autenticado el 11 nov), pero son invisibles desde fuera.
3. **Cuaderno NotebookLM 5 (3edd1cdc):** IDENTIFICADO 12 nov 2026 — «4 ventasSocios» (creado 7 oct 2026; 16 fuentes: 2 conversaciones Gemini de anuncios/copys para Facebook Ads, 5 videos M1–M5.mp4, 5 audios Recording_17–21.mp3, 4 audios de WhatsApp del 7 y 10 oct). Tema: estrategias comerciales y capacitación en marketing digital y liderazgo para optimizar campañas de Facebook/Instagram y atraer socios en redes de mercadeo. Pendiente: revisar el contenido de sus fuentes.
4. **Motivo del DISABLED de la cuenta publicitaria 4692655044168052:** solo se ve en Account Quality con sesión iniciada. Tampoco se sabe si el portfolio o el perfil están restringidos, ni si ya se intentó apelar.
5. **Disponibilidad de los intereses de segmentación** (Herbalife, Amway, Omnilife, network marketing, ventas directas) en Ads Manager: Meta ha eliminado/restringido intereses; verificar dentro de Ads Manager.
6. **CPL real de reclutamiento MLM:** no existe benchmark publicado del nicho; los $25–$100 por conversación son extrapolación de salud/bienestar y lead-gen general.
7. **Prohibición de chatbots de IA en WhatsApp API desde el 15 ene 2026:** una sola fuente secundaria; no confirmada en documentación oficial de Meta. Verificar antes de invertir en el bot.
8. **Periodo gratuito CTWA:** 72 horas vs. hasta 7 días según la fuente. Verificar en la doc oficial.
9. **Precios de BSP/plataformas de WhatsApp API para México:** no verificados; varían mucho entre proveedores.
10. **Requisito vigente de Miembro (400 VVP vs. "0 de 180 VPV"):** discrepancia sin resolver entre el plan y el Centro de Negocios.
11. **Sanciones concretas por incumplimiento:** en las Políticas y Procedimientos 2024 (61 págs., solo imagen, sin OCR).
12. **Contenido de los 24 cursos de Skool:** la revisión completa está en curso (sesión iniciada 11 nov 23:54); solo se conocen los títulos.
13. **Suscriptores y vistas actuales de YouTube:** sin dato verificado; el plan del 9 nov partía de 0.
14. **Precio de entrada a BienFest 2026 y tarifa de micro-influencer MLM:** sin dato verificado; consultar la web oficial antes de presupuestar.
15. **Estado del número 244 123 5715** (personal vs. Business App) y versión de la app: lo confirma Nestor en su teléfono.
16. **Verificación del portfolio de Meta** (¿verificado? ¿qué documento falta?) y dominio verificado: solo se ve en Business Settings con sesión iniciada.
17. **Aprobación de Cumplimiento para moctezumagit.github.io/comunidadsocios** como sitio personal: sin verificar.

---

## 16. Próximos pasos inmediatos (esta semana)

1. Nestor confirma las 8 decisiones de la sección 1 (activación, número, apelación, nombre de página, presupuesto, lista de 30, CSF, requisito de Miembro).
2. Revisar Account Quality y apelar el DISABLED; anotar motivo y activo restringido.
3. Migrar 244 123 5715 a WhatsApp Business App y configurar perfil/etiquetas.
4. Hacer la lista de 30 contactos y contactar a los primeros 10 (método 10-3-1).
5. Crear la página nueva (nombre genérico sin marca) + primeros 5–7 posts orgánicos.
6. Clonar `botprospectorleads` desde la laptop y auditarlo.
7. Leer con OCR las Políticas y Procedimientos 2024.
8. Confirmar en YouTube Studio la línea base del tracker (subs, vistas 90 días, horas).
9. Cuando la revisión de Skool termine: añadir sus guiones como fuente nueva del cuaderno de cierre.

---

## Fuentes

- Análisis local: `~/workspace/immunotec-recursos/ANALISIS-RECURSOS-IMMUNOTEC.md` (+ analisis-A/B/C/D) · `~/workspace/fabrica-arm-analisis/ANALISIS-PROFUNDO-PLAN-MAESTRO.md` · `~/workspace/immunotec-prospeccion-metodos-ademas-de-maps.md` · `~/workspace/goals/f-brica-de-videos-virales-con-ia/files/plan-monetizacion-youtube-2027.md`.
- Cuadernos NotebookLM (cuenta detro01@gmail.com): Rodrigo Alfaro 04ee56e1 · Immunotec 9c64f3b5 · Cierre multinivel 6134cc82 · Simon Squibb 1527ccef · 4 ventasSocios 3edd1cdc.
- Verificación GitHub 12 nov 2026 (sin autenticación): `api.github.com/users/moctezumagit` → 404; `/repos` → 200 con `[]`; clones de botprospectorleads fallidos.
- Meta Ads México 2026: MAXGUETA (26 cuentas, $767,426 MXN, jul–sep 2026) · Focus Media · MHA Consulting · Atémpora · Meta Transparency Center (Prácticas comerciales prohibidas) · Stackmatix (Income Claims Policy) · guías de cuenta deshabilitada 2026 (Awarexone, TechniqCo, AdsInfra, Monastic Media).
- WhatsApp Business API precios 1 oct 2026: GetManifest, Whatchimp, WhatSetter, Vectalk (rate card Meta) · Cliengo (CTWA 2026) · ManyContacts, EuropaSantech (App vs API) · OnCloudAPI, Timelines.ai (coexistencia y migración).
- Mercado venta directa México: AMVD / Emprendedor.com (sep 2026) — $88,574M MXN 2024, ~3.1–3.3M personas, 40–50% multiventa.
- Facebook: revisión de "Vive en Equilibrio, Bienestar y Nutrición" (ID 61594624666731) terminada 12 nov 00:50 — 4 seguidores, 22 reels ~1,378 vistas, 3 posts 1 nov 2026.
- Skool IMMPARABLES Team: revisión del aula 11 nov 23:53 (24 cursos, 72 miembros); revisión completa de vídeos en curso.
- YouTube YPP: YouTube Help (answer/72851) y anuncio oficial 10–11 ago 2026, vía editorop.com, storika.ai, tubegen.ai, air.io, vidIQ.
