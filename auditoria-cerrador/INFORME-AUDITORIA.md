# 📋 INFORME DE AUDITORÍA TÉCNICA Y DE SEGURIDAD
## Repositorios del Cerrador de WhatsApp para la Fábrica ARM

> **Fecha de Auditoría:** 17 de Noviembre de 2026  
> **Auditor:** Orquestador Agéntico Antigravity (Google DeepMind)  
> **Modo Operativo:** Solo Lectura (Inspección Estática, Análisis de Seguridad y Mapeo Arquitectural)  
> **Objetivo:** Auditar dos repositorios externos (`moctezumagit/cerradordewhatsApp` y `moctezumagit/whatsapp-agentkit`) y determinar su viabilidad para alimentar el Agente de Cierre de Afiliación de Immunotec en la Fábrica ARM.

---

## 🎯 1. Contexto Operativo y Requerimientos del Bot de Cierre

El bot de cierre de Immunotec tiene un marco regulatorio, comercial y técnico estricto:

* **Identidad y Canal:** Operación oficial sobre el número de WhatsApp Business `+52 244 123 5715`.
* **Tráfico Orgánico:** Canal 100% inbound y orgánico en esta etapa (sin anuncios pagados de Meta ni campañas salientes masivas en frío).
* **Guiones Aprobados por Nestor / Mentora:** Respuestas empáticas, postura de liderazgo, mensajes cortos de WhatsApp (2 a 3 líneas), reconocimiento de mérito previo y cero hostigamiento.
* **Cumplimiento y Blindaje Ético:**
  - **Cero promesas de ingresos:** Prohibido prometer ganancias fijas, enriquecimiento rápido o rentabilidades garantizadas.
  - **Cero afirmaciones terapéuticas milagrosas:** El producto está respaldado por más de 45 años de ciencia médica y patentes internacionales, pero nunca se promete curar o tratar enfermedades.
  - **Precios e información oficial:** Los montos provienen únicamente de listas oficiales de Immunotec; nunca se inventan paquetes.
  - **Canal de Afiliación Oficial:** Enlace exclusivo en `immunotec.com/NESSALUD`.
* **Perfil del Prospecto (Avatar):** Personas que ya conocen o participan en redes de mercadeo (MLM), ventas por catálogo o negocios independientes, que desean sumar un producto de alta ciencia y generar un ingreso extra como socios bajo el equipo de Nestor / María de Jesús Vera.
* **Capacidades ya existentes en el ARM (`fabricaappwathsappbot`):**
  - Webhook con validación criptográfica HMAC-SHA256 en tiempo constante (`timingSafeEqual`).
  - Deduplicación atómica de mensajes por `wamid`.
  - Supabase PostgreSQL con Aislamiento estricto por Row Level Security (RLS).
  - Sincronización determinística con Google Calendar (bloques de 45 min e idempotencia).
  - Base de conocimiento RAG con regla de no invención.
  - Orquestador con máquina de estados finita y escalación humana Nivel 3/4 (`PAUSED_BY_HUMAN`).
  - Guardián de Cuota (límite inquebrantable de 1.000 mensajes gratuitos/mes y alertas en 800, 950 y 1.000).

---

## 🔍 2. Auditoría Detallada por Repositorio

---

### A. Repositorio: `moctezumagit/cerradordewhatsApp`

#### 1. ¿Qué hace?
Es una implementación de un Agente Calificador y Cerrador de Ventas (Setter & Closer) para WhatsApp enfocado específicamente en la red de asociados independientes de biotecnología y bienestar celular de **María de Jesús Vera / Nestor** (+52 244 123 5715). Implementa un protocolo cognitivo de 6 pasos:
1. **Contexto:** Identificación y recuperación de ficha del lead.
2. **Calificación:** Asignación de score (0 a 100) y temperatura (frío, tibio, caliente).
3. **Playbook:** Detección y respuesta a objeciones frecuentes.
4. **Agenda:** Oferta de espacios para llamada de orientación de 15 minutos.
5. **CRM:** Registro de etapa y notas de seguimiento.
6. **Escalación:** Detección de casos difíciles y handoff a humano.

#### 2. Stack Tecnológico
* **Lenguaje:** Python 3.11 / 3.12.
* **Framework Web:** FastAPI 0.141.1 + Uvicorn 0.52.3 + Starlette 1.3.1.
* **IA y LLM:** Google Gemini (`gemini-3.8-flash`) mediante SDK oficial `google-genai 2.33.0`.
* **Almacenamiento:** SQLite local (`leads.db`) mediante `sqlite3` y `aiosqlite 0.22.1`.
* **Modelos de Datos y Validación:** Pydantic 2.13.4, PyYAML 6.0.3, jsonschema 4.26.0.
* **Frontend:** Panel web interactivo monolitico en HTML5/Vanilla JS (`panel/index.html`).

#### 3. Estructura de Archivos
* `agente/servidor.py`: Servidor FastAPI con endpoints `/api/chat`, `/api/conversaciones`, `/api/leads`, `/api/pendientes`, y stubs de `/webhook/meta`.
* `agente/gemini_service.py`: Construcción del prompt de sistema, integración con Gemini API, extracción de JSON estructurado del closer cognitivo.
* `agente/firmas.py`: Módulo robusto para verificar firmas HMAC-SHA256 sobre bytes crudos.
* `agente/db.py`: Tablas locales SQLite (`conversaciones`, `leads`, `pendientes`).
* `config/`: Archivos declarativos YAML (`playbook.yaml`, `catalogo.yaml`, `cerrador.yaml`, `agenda.yaml`).
* `agents/whatsapp-closer-agent.md`: Definición agéntica del perfil setter/closer.
* `blueprint/`: Documentación arquitectónica exhaustiva en 16 capítulos.
* `panel/index.html`: Simulador visual de chat y bandeja de entrada.
* `pruebas/`: 18 archivos de pruebas con `pytest` y fixtures grabados.

#### 4. Manejo de WhatsApp
* **Soporte Teórico:** Diseñado para soportar proveedores `demo`, `meta` (WhatsApp Cloud API) y `zernio`.
* **Estado Real de Implementación:**
  - El simulador web (`POST /api/chat`) funciona conectado a Gemini y SQLite.
  - El webhook de producción (`POST /webhook/meta` en `agente/servidor.py` línea 176) es un **stub incompleto**: lee `request.json()` en lugar de bytes crudos, no invoca `verificar_meta` de `firmas.py`, y devuelve `{"status": "recibido", "proveedor": "meta"}` sin procesar el mensaje con el agente ni actualizar el CRM.

#### 5. Gestión de Secretos y Configuración
* Utiliza `python-dotenv` y `env.example`.
* Regla estricta en `.gitignore` bloqueando `.env`, `.env.*` y `leads.db`.
* `Dockerfile` incluye `RUN rm -f .env .env.*` para evitar filtraciones en imágenes.

---

### B. Repositorio: `moctezumagit/whatsapp-agentkit`

#### 1. ¿Qué hace?
Es un repositorio de scaffolding y **meta-instrucciones (framework de prompts)** para Claude Code (originalmente concebido por Enrique Rocha / Hainrixz). Su función es guiar a Claude Code a través de una entrevista de 10 preguntas para que genere un nuevo agente de WhatsApp desde cero.

#### 2. Stack Tecnológico
* **Lenguaje:** Python 3.11+ (únicamente para `scripts/audit.py`), Shell script (`start.sh`).
* **Librerías:** `pyyaml` (usado por el script de auditoría interna de markdown).
* **IA declarada:** Anthropic Claude API (`claude-sonnet-5`).
* **Código de aplicación ejecutable:** **NINGUNO**. No contiene servidor web, ni base de datos, ni endpoints, ni lógica de negocio. Es un meta-prompt empaquetado en `CLAUDE.md`.

#### 3. Estructura de Archivos (14 archivos)
* `CLAUDE.md`: Documento de 2.100+ líneas con instrucciones para que Claude Code interactúe con el usuario y escriba código.
* `.claude/commands/build-agent.md`: Comando `/build-agent` para disparar el flujo de 5 fases.
* `start.sh`: Script en Bash que comprueba Python y Claude Code en la máquina del usuario.
* `scripts/audit.py`: Script que valida la sintaxis de los bloques de código Python y YAML incrustados en `CLAUDE.md`.
* `README.md`, `LICENSE`, `NOTICE`, `.env.example`.

#### 4. Manejo de WhatsApp y Secretos
* No implementa conexión real: contiene instrucciones para que un LLM escriba adaptadores para Zernio o Meta Cloud API.
* `.env.example` incluye variables de Anthropic, Zernio y Meta con placeholders genéricos.

---

## 🛡️ 3. Auditoría de Seguridad y Cumplimiento Legal

| Criterio de Seguridad | `moctezumagit/cerradordewhatsApp` | `moctezumagit/whatsapp-agentkit` |
| :--- | :--- | :--- |
| **Secretos Hardcodeados en Archivos** | **0 secretos reales.** Las 8 coincidencias detectadas por escáner regex son mocks de prueba (`sk-TEST-...`, `hooks.slack.com/.../pruebas-sin-credencial`, tokens dummy en fixtures de test). | **0 secretos detectados.** Archivos limpios con placeholders. |
| **Fugas en Historial Git** | **0 fugas reales.** El historial refleja únicamente los commits de inicialización y templates con fixtures simulados. | **0 fugas.** Historial limpio. |
| **Dependencias y Vulnerabilidades** | `requirements.txt` tiene todas las versiones estrictamente ancladas (`==`). Usa `google-genai==2.33.0` y `fastapi==0.141.1`. Sin vulnerabilidades conocidas críticas. | Mínimo (solo `pyyaml` para scripts de test). |
| **Mensajes en Frío / Spam** | **100% Protegido:** Regla inquebrantable de inbound. Prohibido iniciar mensajes a usuarios que no hayan escrito primero. Validador de ventana de 24 horas. | N/A (no tiene código de envío). |
| **Cumplimiento LFPDPPP (México)** | **Parcial / Requiere Refuerzo:** Cuenta con lógica de opt-out ("no me contacten"), pero **carece de Aviso de Privacidad simplificado** y de endpoint de supresión de datos ARCO. | N/A. |
| **Protección contra Alucinación Médica/Económica** | **Excelente:** Reglas explícitas en `playbook.yaml` y `gemini_service.py` prohibiendo promesas de ganancias mágicas y curaciones clínicas. | N/A. |

---

## ⚖️ 4. Veredicto por Repositorio y Hoja de Ruta

```mermaid
flowchart TD
    subgraph Repos_Auditados["Repositorios Auditados"]
        R1["moctezumagit/whatsapp-agentkit"] -->|Veredicto| V1["DESCARTAR"]
        R2["moctezumagit/cerradordewhatsApp"] -->|Veredicto| V2["ADAPTAR"]
    end

    subgraph Piezas_Aprovechables["Piezas Reutilizables de cerradordewhatsApp"]
        P1["Playbook de Objeciones MLM (config/playbook.yaml)"]
        P2["Protocolo Cognitivo 6 Pasos (gemini_service.py)"]
        P3["Reglas de Protección Ética (Salud y Ganancias)"]
        P4["Criterios de Calificación y Temperatura de Leads"]
    end

    subgraph ARM_Fabrica["Fábrica ARM (fabricaappwathsappbot)"]
        A1["Webhook HMAC-SHA256 & Dedup wamid"]
        A2["Supabase Multi-Tenant con RLS"]
        A3["Google Calendar Determinístico (45 min)"]
        A4["Guardián de Cuota (1.000 msgs/mes)"]
        A5["Aviso LFPDPPP y Derechos ARCO"]
        A6["Enlace Oficial immunotec.com/NESSALUD"]
    end

    V2 --> P1 & P2 & P3 & P4
    P1 & P2 & P3 & P4 ==>|Inyección como Tenant| ARM_Fabrica
```

### Veredicto 1: `moctezumagit/whatsapp-agentkit` ➔ ❌ DESCARTAR

* **Razón:** Es un scaffolding conceptual / meta-prompt de Claude Code. No tiene código ejecutable, usa el stack de Anthropic en vez de Gemini, carece de reglas de negocio para Immunotec y no aporta componentes técnicos que no existan ya con superior calidad en nuestro ARM.
* **Acción:** No se utilizará como base de código. Se conserva únicamente como referencia histórica.

---

### Veredicto 2: `moctezumagit/cerradordewhatsApp` ➔ ⚠️ ADAPTAR (REUTILIZACIÓN SELECTIVA)

* **Razón:** Contiene el **90% del trabajo de negocio y persuasión ya resuelto** para el número exacto (`+52 244 123 5715`), el contexto de María de Jesús Vera / Nestor y el modelo de Immunotec. Sin embargo, su **arquitectura técnica de servidor no es apta para producción directa**:
  - Está en Python (FastAPI), mientras que la infraestructura del proyecto ARM es Node.js.
  - Su almacenamiento es SQLite monousuario sin aislamiento multi-tenant RLS.
  - Su webhook de producción `POST /webhook/meta` es un stub incompleto.
  - Carece de integración real con Google Calendar API (solo genera links a wa.me).
  - Carece del Guardián de Cuotas (riesgo de cargos no autorizados en Meta).
  - Le falta la URL oficial de afiliación (`immunotec.com/NESSALUD`) y el Aviso de Privacidad LFPDPPP.
* **Estrategia Óptima:** **NO construir desde cero ni adoptar su servidor FastAPI.** En su lugar, **extraer sus activos de negocio, playbook, prompts y scoring, e inyectarlos como el nuevo tenant de cierre en el arnés determinístico del ARM (`fabricaappwathsappbot`)**.

---

## 🧩 5. Piezas Concretas a Extraer y Adaptar en el ARM

Cuando se autorice la fase de construcción del bot de Immunotec, se realizarán las siguientes adaptaciones:

1. **Playbook de Objeciones MLM (`config/playbook.yaml`):**
   - Extraer las respuestas pre-aprobadas para: "¿Es pirámide / estafa?", "¿Cuánto se gana?", "No tengo tiempo", "No tengo dinero", "Tuve una mala experiencia", "Tengo que consultarlo con mi pareja".
   - Integrarlo en la base RAG de Immunotec (`source/rag/immunotec-knowledge.js`).
2. **Sistema de Prompts del Closer Cognitivo (`agente/gemini_service.py`):**
   - Portar la directiva de sistema a `source/orchestrator/immunotec-orchestrator.js`.
   - Incorporar el enlace oficial de afiliación: `https://immunotec.com/NESSALUD`.
   - Reafirmar las reglas: Cero promesas médicas, cero promesas financieras, montos solo de fuentes oficiales.
3. **Calificador y Matriz de Temperatura (Scoring):**
   - Portar la lógica de puntuación (0 a 100) y asignación de temperatura (`frío`, `tibio`, `caliente`) a la tabla `leads` de Supabase con columna `score` y `temperature`.
4. **Protección LFPDPPP y Derechos ARCO:**
   - Inyectar el aviso de privacidad simplificado para prospectos comerciales en el primer intercambio del webhook.
   - Habilitar cancelación y borrado de registro ante palabras clave de revocación ("baja", "no me contacten", "borrar mis datos").
5. **Integración con Google Calendar y Guardián de Cuota:**
   - Conectar el agendamiento de la llamada de 15 minutos con el `calendar-service.js` existente del ARM con bloques de tiempo determinísticos.
   - Enlazar cada mensaje saliente al `quota-guardian.js` asegurando que no exceda los 1.000 mensajes mensuales de la cuenta `+52 244 123 5715`.

---

## 📌 6. Conclusión de la Auditoría

La auditoría confirma que contamos con el material intelectual y los guiones de venta óptimos en `cerradordewhatsApp`, y con la infraestructura técnica de grado producción (HMAC, Supabase RLS, Calendar, Guardián de Cuota, 54/54 tests) en `fabricaappwathsappbot`. La combinación de ambos mediante el patrón **ADAPTAR** garantiza un bot de cierre robusto, seguro y alineado a las directrices de Nestor e Immunotec.
