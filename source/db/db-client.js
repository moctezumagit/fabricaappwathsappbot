/**
 * source/db/db-client.js
 * Adaptador de Base de Datos con Aislamiento RLS para Supabase / In-Memory Mock
 * 
 * Regla de Oro: Aislamiento estricto por tenant_id (RLS).
 * Ninguna consulta puede cruzar registros entre diferentes clientes.
 */

class DatabaseClient {
  constructor(options = {}) {
    this.currentTenantId = options.tenantId || 'tenant_taller_pima';
    
    // Almacén en memoria estructurado por tablas
    this.tables = {
      tenants: new Map(),
      conversations: new Map(),
      leads: new Map(),
      appointments: new Map(),
      messages: new Map()
    };

    // Inicializar tenant PIMA
    this.tables.tenants.set('tenant_taller_pima', {
      id: 'tenant_taller_pima',
      name: 'Centro de Diagnóstico Automotriz PIMA',
      waba_id: 'waba_pima_01',
      phone_number_id: 'phone_pima_01',
      calendar_id: 'c_pima_scanner@group.calendar.google.com',
      timezone: 'America/Mexico_City',
      created_at: new Date().toISOString()
    });

    // Inicializar tenant Dental Anglo
    this.tables.tenants.set('tenant_dental_anglo', {
      id: 'tenant_dental_anglo',
      name: 'Clínica Dental Anglo',
      waba_id: 'waba_dental_01',
      phone_number_id: 'phone_dental_01',
      calendar_id: 'c_dental_anglo@group.calendar.google.com',
      timezone: 'America/Mexico_City',
      created_at: new Date().toISOString()
    });

    // Inicializar tenant Immunotec Cierre
    this.tables.tenants.set('tenant_cierre_immunotec', {
      id: 'tenant_cierre_immunotec',
      name: 'Fábrica de Cierre Immunotec (Nestor / María)',
      waba_id: 'waba_immunotec_01',
      phone_number_id: 'phone_immunotec_01',
      phone_number: '+522441235715',
      calendar_id: '2e5989792e7fb4d7844094885f569ea5cc222895139fb4d70fe91256bb8885d7@group.calendar.google.com',
      timezone: 'America/Mexico_City',
      created_at: new Date().toISOString()
    });
  }

  setSessionTenant(tenantId) {
    this.currentTenantId = tenantId;
  }

  /**
   * Emulación estricta de RLS (Row Level Security)
   */
  _assertRls(recordTenantId) {
    if (!recordTenantId || recordTenantId !== this.currentTenantId) {
      throw new Error(`[RLS_VIOLATION] Acceso denegado: tenant_id='${recordTenantId}' no coincide con la sesión activa '${this.currentTenantId}'`);
    }
  }

  // --- CONVERSATIONS ---
  async getOrCreateConversation(customerPhone, channel = 'WHATSAPP') {
    for (const conv of this.tables.conversations.values()) {
      if (conv.tenant_id === this.currentTenantId && conv.customer_phone === customerPhone && conv.status !== 'CLOSED') {
        return conv;
      }
    }

    const id = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const conversation = {
      id,
      tenant_id: this.currentTenantId,
      customer_phone: customerPhone,
      channel,
      status: 'ACTIVE', // ACTIVE, PAUSED_BY_HUMAN, CLOSED, ARCO_OPT_OUT
      privacy_notice_sent: false,
      clarification_attempts: 0,
      stage: 'INIT',
      context: {},
      started_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.tables.conversations.set(id, conversation);
    return conversation;
  }

  async updateConversation(id, updates) {
    const conv = this.tables.conversations.get(id);
    if (!conv) throw new Error(`Conversación ${id} no encontrada`);
    this._assertRls(conv.tenant_id);

    Object.assign(conv, updates, { updated_at: new Date().toISOString() });
    return conv;
  }

  // --- LEADS ---
  async createLead(leadData) {
    const id = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let defaultService = 'Diagnóstico por Escáner Computarizado';
    if (this.currentTenantId === 'tenant_dental_anglo') {
      defaultService = 'Consulta Dental y Valoración General';
    } else if (this.currentTenantId === 'tenant_cierre_immunotec') {
      defaultService = 'Llamada de Orientación 1 a 1 (15 min)';
    }

    const lead = {
      id,
      tenant_id: this.currentTenantId,
      name: leadData.name || null,
      phone: leadData.phone,
      vehicle_year: leadData.vehicle_year || null,
      vehicle_make: leadData.vehicle_make || null,
      vehicle_model: leadData.vehicle_model || null,
      symptom: leadData.symptom || null,
      is_urgency: Boolean(leadData.is_urgency),
      pain_level: leadData.pain_level || null,
      service: leadData.service || defaultService,
      estimated_budget: leadData.estimated_budget || (this.currentTenantId === 'tenant_cierre_immunotec' ? 'TABLA_OFICIAL_NOV_2026' : 'PENDIENTE_DATO_DUEÑO'),
      source: leadData.source || 'WHATSAPP_INBOUND',
      status: leadData.status || 'NEW',
      score: leadData.score !== undefined ? leadData.score : null,
      temperature: leadData.temperature || null,
      experience: leadData.experience || null,
      country: leadData.country || 'México',
      objection: leadData.objection || null,
      affiliate_link: leadData.affiliate_link || (this.currentTenantId === 'tenant_cierre_immunotec' ? 'https://immunotec.com/NESSALUD' : null),
      notes: leadData.notes || null,
      created_at: new Date().toISOString()
    };

    this.tables.leads.set(id, lead);
    return lead;
  }

  async updateLead(id, updates) {
    const lead = this.tables.leads.get(id);
    if (!lead) throw new Error(`Lead ${id} no encontrado`);
    this._assertRls(lead.tenant_id);

    Object.assign(lead, updates);
    return lead;
  }

  async getLead(id) {
    const lead = this.tables.leads.get(id);
    if (lead) this._assertRls(lead.tenant_id);
    return lead || null;
  }

  // --- APPOINTMENTS ---
  async createAppointment(apptData) {
    const idempotencyKey = apptData.idempotency_key || `${this.currentTenantId}_${apptData.lead_id}_${apptData.starts_at}`;

    // Validar clave de idempotencia
    for (const appt of this.tables.appointments.values()) {
      if (appt.idempotency_key === idempotencyKey) {
        return { appointment: appt, isDuplicate: true };
      }
    }

    const id = `appt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let defaultResource = 'Rampa 1 - Escáner PIMA';
    if (this.currentTenantId === 'tenant_dental_anglo') {
      defaultResource = 'Sillón #1 - Dental Anglo';
    } else if (this.currentTenantId === 'tenant_cierre_immunotec') {
      defaultResource = 'Llamada Orientación 15m - María / Nestor';
    }
    const appointment = {
      id,
      tenant_id: this.currentTenantId,
      lead_id: apptData.lead_id,
      service: apptData.service,
      starts_at: apptData.starts_at,
      ends_at: apptData.ends_at,
      rampa_id: apptData.rampa_id || apptData.resource_id || defaultResource,
      calendar_event_id: apptData.calendar_event_id || null,
      idempotency_key: idempotencyKey,
      reminder_sent_24h: false,
      reminder_sent_2h: false,
      status: 'CONFIRMED',
      created_at: new Date().toISOString()
    };

    this.tables.appointments.set(id, appointment);
    return { appointment, isDuplicate: false };
  }

  // --- MESSAGES & WAMID DEDUPLICATION ---
  async recordMessage(msgData) {
    if (msgData.wamid) {
      for (const msg of this.tables.messages.values()) {
        if (msg.wamid === msgData.wamid) {
          return { message: msg, isDuplicate: true };
        }
      }
    }

    const id = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const message = {
      id,
      tenant_id: this.currentTenantId,
      conversation_id: msgData.conversation_id,
      wamid: msgData.wamid || null,
      sender: msgData.sender,
      body: msgData.body,
      created_at: new Date().toISOString()
    };

    this.tables.messages.set(id, message);
    return { message, isDuplicate: false };
  }

  // --- LFPDPPP DERECHOS ARCO: SUPRESIÓN DE DATOS ---
  async purgeCustomerData(customerPhone) {
    let purgedLeadsCount = 0;
    let purgedApptsCount = 0;

    // Localizar leads del usuario
    for (const [id, lead] of this.tables.leads.entries()) {
      if (lead.tenant_id === this.currentTenantId && lead.phone === customerPhone) {
        lead.name = '[DATOS_SUPRIMIDOS_LFPDPPP]';
        lead.symptom = '[SUPRIMIDO]';
        lead.status = 'PURGED_ARCO';
        purgedLeadsCount++;
      }
    }

    // Cancelar citas asociadas
    for (const [id, appt] of this.tables.appointments.entries()) {
      if (appt.tenant_id === this.currentTenantId) {
        const lead = this.tables.leads.get(appt.lead_id);
        if (lead && lead.phone === customerPhone) {
          appt.status = 'CANCELLED_BY_PRIVACY_REQUEST';
          purgedApptsCount++;
        }
      }
    }

    // Marcar conversación
    for (const [id, conv] of this.tables.conversations.entries()) {
      if (conv.tenant_id === this.currentTenantId && conv.customer_phone === customerPhone) {
        conv.status = 'ARCO_OPT_OUT';
      }
    }

    return {
      success: true,
      purgedLeadsCount,
      purgedApptsCount,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = {
  DatabaseClient
};
