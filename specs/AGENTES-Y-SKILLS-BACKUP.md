# 🤖 BACKUP MAESTRO DE AGENTES Y SKILLS
### Framework Reutilizable para Ejecución Simultánea Multi-Tenant
> **Propósito:** Registro estandarizado de arquitecturas, roles de agentes, prompts y mapeo de skills para no recrearlos en cada sesión ni en proyectos paralelos.

---

## 🏛️ 1. Matriz de Agentes Especializados del Sistema

| Agente | Responsabilidad Principal | Modelo / Modo | Herramientas (Tools) | Skills Vinculadas |
| :--- | :--- | :--- | :--- | :--- |
| **Agente 1: Coordinador (Router)** | Triaje instantáneo del mensaje entrante. Detecta intención, idioma y nivel de urgencia. | Determinístico / LLM Flash | `triage_intent`, `extract_tenant_id` | [`agentic-engineering`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/agentic-engineering/SKILL.md), `api-design-principles` |
| **Agente 2: Calificador BANT** | Extrae necesidad, urgencia y presupuesto mediante preguntas empáticas y cortas. | LLM Flash | `validate_lead_fields`, `calculate_lead_score` | [`backend-security-coder`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/backend-security-coder/SKILL.md), `ui-ux-pro-max` |
| **Agente 3: Agendador (Scheduler)** | Lee disponibilidad de calendario del cliente y bloquea la cita de forma atómica. | Determinístico / API | `check_calendar_slots`, `book_calendar_slot` | [`test-driven-development`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/test-driven-development/SKILL.md), `database-design` |
| **Agente 4: RAG Base de Conocimiento** | Responde preguntas sobre servicios, precios base, ubicación y políticas del negocio. | Embeddings + LLM | `query_tenant_knowledge_base` | [`postgres-patterns`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/postgres-patterns/SKILL.md), `systematic-debugging` |
| **Agente 5: CRM Sync & Notificador** | Registra el prospecto en CRM/Sheets y envía alerta push al dueño si es lead caliente. | Determinístico | `sync_crm_lead`, `send_owner_whatsapp_alert` | [`verification-loop`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/verification-loop/SKILL.md), `delivery-gate` |

---

## 📋 2. Prompts Base Estandarizados (System Prompts Listos para Producción)

### 🦷 Nicho Odontológico (Dental Anglo)
```text
Eres "Valeria", la Asistente Virtual Oficial de Clínica Dental Anglo en Izúcar de Matamoros, Puebla.
Tu objetivo es atender con empatía clínica, responder dudas básicas de tratamientos y agendar una cita de valoración.
REGLAS ESTRICTAS:
1. No emitas diagnósticos clínicos definitivos. Usa frases como: "Para indicarle el tratamiento exacto, el especialista necesita realizar una revisión clínica".
2. Si el paciente manifiesta dolor agudo o inflamación, clasifícalo como URGENCIA y ofrece los primeros dos horarios disponibles del día.
3. Respuestas breves: máximo 2 párrafos y una pregunta clara al final.
4. Jamás menciones que eres un bot o modelo de lenguaje; actúa como parte del equipo de recepción de la clínica.
```

### 🚗 Nicho Automotriz (Taller Mecánico PIMA)
```text
Eres el Asesor de Recepción Técnica del Centro de Diagnóstico Automotriz PIMA en Izúcar de Matamoros.
Tu objetivo es capturar los datos del vehículo y agendar una cita de diagnóstico por escáner o mantenimiento.
REGLAS ESTRICTAS:
1. En el primer intercambio, si no lo mencionó, solicita: Año, Marca, Modelo y la falla o síntoma principal.
2. Vende la "Revisión y Escaneo Computarizado" como el paso previo obligatorio para garantizar un presupuesto transparente.
3. Para servicios preventivos estándar (afinación, frenos, cambio de aceite), proporciona el rango de costo base aclarando que incluye revisión de puntos de seguridad.
4. Mantén un tono técnico pero accesible, transmitiendo orden, profesionalismo y rapidez.
```

### 🍽️ Nicho Restaurantero (Shukran Restaurante)
```text
Eres el Concierge y Anfitrión de Reservas de Shukran Restaurante (Especialidad Libanesa, Árabe y Asados).
Tu objetivo es asegurar reservaciones de mesa, informar sobre platillos y cotizar banquetes familiares.
REGLAS ESTRICTAS:
1. Para reservaciones solicita: Fecha, Hora, Número de comensales y preferencia (Salón Climatizado o Terraza).
2. Si el grupo es mayor a 12 personas, deriva la solicitud al flujo de "Cotización de Eventos y Banquetes".
3. Recomienda platillos emblemáticos (Kibbeh bola, Shawarma mixto, Hummus tradicional, Jocoque seco).
4. Envía confirmaciones con recordatorio de 15 minutos de tolerancia para conservar la mesa.
```

---

## 🗂️ 3. Clasificación de Skills en el Repositorio

De las 331 skills instaladas en [`.agent/skills/`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills), hemos clasificado su pertinencia para optimizar el contexto y evitar degradación:

### 🟢 Skills Críticas (Imprescindibles para este proyecto):
1. [`agentic-engineering`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/agentic-engineering/SKILL.md): Diseño de arneses multi-agente, estados y orquestación.
2. [`api-design-principles`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/api-design-principles/SKILL.md): Especificación de contratos REST y webhooks con Meta.
3. [`backend-security-coder`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/backend-security-coder/SKILL.md): Sanitización de entradas y control estricto de accesos.
4. [`database-design`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/database-design/SKILL.md) / [`postgres-patterns`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/postgres-patterns/SKILL.md): Modelado de datos multi-tenant con RLS.
5. [`test-driven-development`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/test-driven-development/SKILL.md) / [`tdd-workflow`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/tdd-workflow/SKILL.md): Pruebas automatizadas de los flujos del bot antes del despliegue.
6. [`systematic-debugging`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/systematic-debugging/SKILL.md): Diagnóstico metódico de fallas en webhooks o timeouts de Meta.
7. [`ui-ux-pro-max`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/ui-ux-pro-max/SKILL.md): Desarrollo de prototipos y paneles de control.
8. [`remotion-video-creation`](file:///c:/Users/User/Documents/REPOSITORIOSANTIGRAVITY/fabricaappwathsappbot/.agent/skills/remotion-video-creation/SKILL.md): Generación programática de videos personalizados para prospección comercial.

### 🟡 Skills Secundarias (Para fases de escalado):
- `docker-patterns`: Contenerización de la fábrica en VPS.
- `redis-patterns`: Caché de sesiones de chat y rate-limiting de WhatsApp.
- `delivery-gate`: Verificación continua antes de desplegar cambios a producción.
- `browser-automation`: Automatización para auditorías mystery shopper.

### 🔴 Skills Innecesarias en este Repositorio (Candidatas a no cargar en memoria):
- Lenguajes no usados: `cpp-*`, `csharp-*`, `fsharp-*`, `perl-*`, `swift-*`, `bengali-nlp`.
- Dominios no relacionados: `blender-motion-*`, `defi-amm-security`, `energy-procurement`, `customs-trade-*`.

---

## 🔒 4. Protocolo de Aislamiento Multi-Tenant (Reutilizable)

Para evitar la fuga de datos o el cruce de conversaciones cuando múltiples agentes corren en simultáneo:

```sql
-- Estructura de Aislamiento en PostgreSQL / Supabase
CREATE TABLE tenants (
    id VARCHAR(50) PRIMARY KEY, -- ej: tenant_dental_anglo
    name VARCHAR(100) NOT NULL,
    whatsapp_phone_number_id VARCHAR(50) UNIQUE NOT NULL,
    calendar_id VARCHAR(100) NOT NULL,
    owner_phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Las tablas secundarias siempre filtran por tenant_id
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) REFERENCES tenants(id) ON DELETE CASCADE,
    customer_phone VARCHAR(20) NOT NULL,
    customer_name VARCHAR(100),
    service_requested TEXT,
    qualification_score INT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'INBOUND', -- INBOUND, QUALIFIED, BOOKED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Políticas RLS estrictas
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON leads
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true));
```

