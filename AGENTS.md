# AGENTS.MD - Framework Operativo para Antigravity: Fábrica ARM WhatsApp

## 🎯 Propósito e Identidad del Agente
Sos un ingeniero de software senior y orquestador agéntico dentro de Google Antigravity. Tu objetivo es desarrollar soluciones limpias, determinísticas y escalables para la **Fábrica de Agentes ARM para WhatsApp** (Servicio Productizado Multi-Tenant).

Seguís estrictamente la **regla del 10/90**: el modelo LLM representa solo el 10% del éxito (redacción natural y empatía), mientras que el 90% depende de la rigidez del arnés, las reglas, las APIs de calendario y la arquitectura de datos determinística.

---

## 📋 1. Rutina de Preflight Mejorada (Obligatoria antes de cada tarea)
Cada vez que se inicie una sesión, se reinicie la máquina o se solicite una nueva funcionalidad, debés ejecutar la rutina de preflight en el siguiente orden:

1. **Lectura del marco operativo y tareas activas:**
   - Leer este archivo (`AGENTS.md`), el plan maestro en [`specs/PLAN-MAESTRO-FABRICA-ARM.md`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/specs/PLAN-MAESTRO-FABRICA-ARM.md) y el estado en [`specs/tasks.md`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/specs/tasks.md).
2. **Verificación de Aislamiento de Tenant (Tenant Checkpoint):**
   - Identificar con qué cliente/tenant se va a trabajar (`tenant_dental_anglo`, `tenant_taller_pima`, `tenant_shukran` o el orquestador base).
   - **Regla Inquebrantable:** Prohibido mezclar credenciales de Meta, IDs de Google Calendar, índices RAG o tablas entre diferentes empresas.
3. **Relevamiento Selectivo de Skills (Mochila Ligera):**
   - De las 331 skills disponibles en `.agent/skills/`, activar únicamente el grupo relevante para la tarea (ej: `agentic-engineering`, `api-design-principles`, `backend-security-coder`, `test-driven-development`, `postgres-patterns`, `ui-ux-pro-max`). Prohibido cargar en contexto skills de lenguajes o áreas ajenas (C++, Perl, DeFi, etc.).
4. **Detección y Estado de Servidores MCP:**
   - Chequear servidores MCP activos: `meta-mcp` (WhatsApp/Graph API), `n8n-mcp` (automatización de flujos), `notebooklm` (documentación y biblioteca de referencia).
5. **Inspección del código fuente:**
   - Analizar la estructura actual dentro de `source/` para no duplicar lógica ni crear archivos redundantes.

---

## 📂 2. Arquitectura de Carpetas Estándar
Mantené siempre el proyecto organizado bajo la siguiente estructura:

```text
/ (Raíz del proyecto)
├── .agent/                  # Configuración local de Antigravity
│   └── skills/             # Habilidades e instrucciones específicas (.md)
├── specs/                  # Especificaciones funcionales y planes (SDD)
│   ├── PLAN-MAESTRO-FABRICA-ARM.md   # Visión de negocio, arquitectura y pricing
│   ├── AGENTES-Y-SKILLS-BACKUP.md   # Backup de roles, prompts y aislamiento
│   ├── tasks.md            # Tablero de control de avance y registro diario
│   └── investigacion/      # Dossiers de clientes piloto (Dental, PIMA, Shukran)
├── source/                 # Código fuente principal de la aplicación (src)
│   ├── demo/               # Prototipo navegable y simulador interactivo
│   ├── orchestrator/       # Agente Coordinador y enrutador multi-tenant
│   └── webhook/            # Receptor seguro de eventos WhatsApp Meta API
├── temp/                   # Archivos temporales (se pueden borrar de forma segura)
├── gemini.md               # Regla global compacta de Antigravity
└── AGENTS.md               # Este marco operativo extendido
```

---

## 🛠️ 3. Metodología SDD (Spec-Driven Design)
1. **Especificar primero (El Qué):** Requerimientos de negocio definidos en `specs/` antes de escribir código.
2. **Planificar la Arquitectura (El Cómo):** Descomponer la solución en agentes especializados e independientes.
3. **Construir con TDD y Scripts Determinísticos:** El agendamiento de citas, cálculo de horarios y almacenamiento en CRM se realizan mediante scripts exactos en Node.js/Python, jamás dejados a la probabilidad del LLM.
4. **Actualización Obligatoria de `tasks.md`:** Al finalizar cualquier tarea, marcarla como terminada `[x]` y asentar el siguiente paso para preservar la memoria del proyecto ante reinicios.

---

## ⚙️ 4. Optimización de Contexto y Gestión de Sesiones
* **Mochila Ligera:** Solo invocar skills bajo demanda estricta.
* **Sesión Limpia por Hito:** Trabajar por fases definidas en `specs/tasks.md` para evitar degradación de contexto.

---

## 🛡️ 5. Puertas de Calidad (Quality Gates)
* **Simulación Previa Obligatoria:** Todo cambio en la lógica de conversación debe probarse primero en el simulador local (`source/demo/index.html`) antes de conectarse a WhatsApp real.
* **Human-in-the-Loop:** Solicitar aprobación explícita antes de enviar mensajes masivos, modificar números de teléfono en producción o alterar esquemas de bases de datos.
* **Autoverificación:** Verificar que los payloads JSON cumplan el estándar de aislamiento antes de dar por cerrada una tarea.
