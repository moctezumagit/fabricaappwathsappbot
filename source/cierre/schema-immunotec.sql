-- ====================================================================
-- ESQUEMA DE BASE DE DATOS Y POLÍTICAS RLS - SUPABASE / POSTGRESQL
-- TENANT: Fábrica de Cierre Immunotec (tenant_cierre_immunotec)
-- Teléfono oficial: +52 244 123 5715
-- Enlace oficial de afiliación: https://immunotec.com/NESSALUD
-- Idempotente: Ejecutable múltiples veces con seguridad
-- ====================================================================

-- 1. EXTENSIÓN PARA UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABLA TENANTS (Crear si no existe)
CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(50) PRIMARY KEY,                         -- ej: 'tenant_cierre_immunotec'
    name VARCHAR(100) NOT NULL,                         -- Nombre comercial
    waba_id VARCHAR(50) NOT NULL,                       -- WhatsApp Business Account ID de Meta
    phone_number_id VARCHAR(50) UNIQUE NOT NULL,        -- ID del número telefónico en Meta Cloud API
    calendar_id VARCHAR(120) NOT NULL,                  -- ID de Google Calendar
    timezone VARCHAR(50) DEFAULT 'America/Mexico_City',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. REGISTRO DETERMINÍSTICO DEL TENANT IMMUNOTEC
INSERT INTO tenants (id, name, waba_id, phone_number_id, calendar_id, timezone)
VALUES (
    'tenant_cierre_immunotec',
    'Fábrica de Cierre Immunotec (Nestor / María)',
    'waba_immunotec_prod_01',
    'phone_immunotec_meta_01',
    '2e5989792e7fb4d7844094885f569ea5cc222895139fb4d70fe91256bb8885d7@group.calendar.google.com',
    'America/Mexico_City'
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    calendar_id = EXCLUDED.calendar_id,
    timezone = EXCLUDED.timezone;

-- 4. TABLA CONVERSATIONS (Crear si no existe)
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_phone VARCHAR(25) NOT NULL,
    channel VARCHAR(20) DEFAULT 'WHATSAPP',
    status VARCHAR(30) DEFAULT 'ACTIVE',
    privacy_notice_sent BOOLEAN DEFAULT FALSE,
    clarification_attempts INT DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLA LEADS (Crear si no existe)
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(120),
    phone VARCHAR(25) NOT NULL,
    service VARCHAR(150),
    estimated_budget VARCHAR(80) DEFAULT 'TABLA_OFICIAL_NOV_2026',
    source VARCHAR(50) DEFAULT 'WHATSAPP_INBOUND',
    status VARCHAR(30) DEFAULT 'NEW',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. CAMPOS DE SCORING Y PROTOCOLO COGNITIVO IMMUNOTEC EN LEADS
ALTER TABLE leads ADD COLUMN IF NOT EXISTS score INT DEFAULT 50;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS temperature VARCHAR(20) DEFAULT 'tibio'; -- frio, tibio, caliente
ALTER TABLE leads ADD COLUMN IF NOT EXISTS experience VARCHAR(100);                  -- ventas por catálogo, multinivel previo, novato
ALTER TABLE leads ADD COLUMN IF NOT EXISTS country VARCHAR(50) DEFAULT 'México';     -- México, Colombia, Perú, Ecuador
ALTER TABLE leads ADD COLUMN IF NOT EXISTS objection VARCHAR(150);                   -- objeción principal detectada
ALTER TABLE leads ADD COLUMN IF NOT EXISTS affiliate_link VARCHAR(150) DEFAULT 'https://immunotec.com/NESSALUD';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS notes TEXT;

-- 7. TABLA APPOINTMENTS (Crear si no existe)
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    service VARCHAR(150) NOT NULL,
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    rampa_id VARCHAR(80) DEFAULT 'Llamada Orientación 15m - María / Nestor',
    calendar_event_id VARCHAR(150),
    idempotency_key VARCHAR(180) UNIQUE NOT NULL,
    reminder_sent_24h BOOLEAN DEFAULT FALSE,
    reminder_sent_2h BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'CONFIRMED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. TABLA MESSAGES (Crear si no existe)
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    wamid VARCHAR(120) UNIQUE,
    sender VARCHAR(20) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. HABILITACIÓN DE RLS (Row Level Security)
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 10. POLÍTICAS RLS DETERMINÍSTICAS (Idempotentes con DROP IF EXISTS)
DROP POLICY IF EXISTS tenant_isolation_conversations ON conversations;
DROP POLICY IF EXISTS tenant_isolation_conversations_immunotec ON conversations;
CREATE POLICY tenant_isolation_conversations_immunotec ON conversations
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

DROP POLICY IF EXISTS tenant_isolation_leads ON leads;
DROP POLICY IF EXISTS tenant_isolation_leads_immunotec ON leads;
CREATE POLICY tenant_isolation_leads_immunotec ON leads
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

DROP POLICY IF EXISTS tenant_isolation_appointments ON appointments;
DROP POLICY IF EXISTS tenant_isolation_appointments_immunotec ON appointments;
CREATE POLICY tenant_isolation_appointments_immunotec ON appointments
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

DROP POLICY IF EXISTS tenant_isolation_messages ON messages;
DROP POLICY IF EXISTS tenant_isolation_messages_immunotec ON messages;
CREATE POLICY tenant_isolation_messages_immunotec ON messages
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

-- 11. ÍNDICES DE RENDIMIENTO Y PREVENCIÓN DE COLISIONES
CREATE INDEX IF NOT EXISTS idx_conversations_tenant_imm ON conversations(tenant_id, customer_phone);
CREATE INDEX IF NOT EXISTS idx_leads_tenant_imm ON leads(tenant_id, temperature, score);
CREATE INDEX IF NOT EXISTS idx_appointments_starts_imm ON appointments(tenant_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_messages_wamid_imm ON messages(wamid);

