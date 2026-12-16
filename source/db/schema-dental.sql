-- ====================================================================
-- ESQUEMA DE BASE DE DATOS Y POLÍTICAS RLS - SUPABASE / POSTGRESQL
-- TENANT PILOTO: Clínica Dental Anglo (tenant_dental_anglo)
-- Basado en specs/ANEXO-TECNICO.md, specs/ANEXO-SEGURIDAD.md y specs/ANEXO-CUMPLIMIENTO.md
-- ====================================================================

-- 1. EXTENSIÓN PARA UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABLA TENANTS (Entidades de Negocio Registradas)
CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(50) PRIMARY KEY,                         -- ej: 'tenant_dental_anglo'
    name VARCHAR(100) NOT NULL,                         -- 'Clínica Dental Anglo'
    waba_id VARCHAR(50) NOT NULL,                       -- WhatsApp Business Account ID de Meta
    phone_number_id VARCHAR(50) UNIQUE NOT NULL,        -- ID del número telefónico en Meta Cloud API
    calendar_id VARCHAR(120) NOT NULL,                  -- ID del Google Calendar
    timezone VARCHAR(50) DEFAULT 'America/Mexico_City',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserción inicial determinística del tenant Dental Anglo
INSERT INTO tenants (id, name, waba_id, phone_number_id, calendar_id)
VALUES (
    'tenant_dental_anglo',
    'Clínica Dental Anglo',
    'waba_dental_prod_01',
    'phone_dental_meta_01',
    'c_dental_anglo@group.calendar.google.com'
)
ON CONFLICT (id) DO NOTHING;

-- 3. TABLA CONVERSATIONS (Sesiones y Estados de Handoff)
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_phone VARCHAR(25) NOT NULL,                -- Formato E.164 (ej: +522431234567)
    channel VARCHAR(20) DEFAULT 'WHATSAPP',             -- WHATSAPP, WEB_SIMULATOR
    status VARCHAR(30) DEFAULT 'ACTIVE',                -- ACTIVE, PAUSED_BY_HUMAN, CLOSED, ARCO_OPT_OUT
    privacy_notice_sent BOOLEAN DEFAULT FALSE,          -- Consentimiento LFPDPPP enviado
    clarification_attempts INT DEFAULT 0,               -- Intentos de aclaración para triaje
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABLA LEADS (Prospectos y Ficha Clínica Odontológica Dental Anglo)
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(120),                                  -- Nombre proporcionado por el paciente
    phone VARCHAR(25) NOT NULL,                         -- Teléfono del paciente
    symptom TEXT,                                       -- Motivo de consulta / Síntoma de malestar
    is_urgency BOOLEAN DEFAULT FALSE,                   -- Flag de triaje: Dolor / Inflamación = Urgencia
    pain_level VARCHAR(30),                             -- Intensidad referida: leve, moderado, severo
    service VARCHAR(150),                               -- Servicio de interés (ej: Limpieza, Ortodoncia, Urgencia)
    estimated_budget VARCHAR(80) DEFAULT 'PENDIENTE_DATO_DUEÑO',
    source VARCHAR(50) DEFAULT 'WHATSAPP_INBOUND',
    status VARCHAR(30) DEFAULT 'NEW',                   -- NEW, QUALIFIED, BOOKED, ESCALATED, PURGED_ARCO
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLA APPOINTMENTS (Citas en Sillón Dental)
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    service VARCHAR(150) NOT NULL,                      -- Tratamiento o valoración agendada
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,        -- Inicio del bloque de 45 min
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,          -- Fin del bloque de 45 min
    sillon_id VARCHAR(50) DEFAULT 'Sillón #1 - Dental Anglo',
    calendar_event_id VARCHAR(150),                     -- ID de Google Calendar
    idempotency_key VARCHAR(180) UNIQUE NOT NULL,       -- ${tenant_id}_${lead_id}_${starts_at}
    reminder_sent_24h BOOLEAN DEFAULT FALSE,
    reminder_sent_2h BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'CONFIRMED',             -- CONFIRMED, RESCHEDULED, CANCELLED, COMPLETED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABLA MESSAGES (Historial y Deduplicación Idempotente por WAMID)
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    wamid VARCHAR(120) UNIQUE,                          -- Meta Message ID para idempotencia
    sender VARCHAR(20) NOT NULL,                        -- 'user', 'bot', 'human_agent'
    body TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================================
-- POLÍTICAS DE AISLAMIENTO MULTI-TENANT (ROW LEVEL SECURITY - RLS)
-- ====================================================================

-- Habilitar RLS en todas las tablas del dominio
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Política RLS: Conversations
DROP POLICY IF EXISTS tenant_isolation_conversations ON conversations;
CREATE POLICY tenant_isolation_conversations ON conversations
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

-- Política RLS: Leads
DROP POLICY IF EXISTS tenant_isolation_leads ON leads;
CREATE POLICY tenant_isolation_leads ON leads
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

-- Política RLS: Appointments
DROP POLICY IF EXISTS tenant_isolation_appointments ON appointments;
CREATE POLICY tenant_isolation_appointments ON appointments
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

-- Política RLS: Messages
DROP POLICY IF EXISTS tenant_isolation_messages ON messages;
CREATE POLICY tenant_isolation_messages ON messages
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

-- ====================================================================
-- ÍNDICES DE RENDIMIENTO Y PREVENCIÓN DE DUPLICADOS
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_conversations_dental_phone ON conversations(tenant_id, customer_phone);
CREATE INDEX IF NOT EXISTS idx_leads_dental ON leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appointments_dental_starts ON appointments(tenant_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_messages_dental_wamid ON messages(wamid);
