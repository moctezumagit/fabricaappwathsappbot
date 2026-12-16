/**
 * source/orchestrator/dental-orchestrator.js
 * Motor Orquestador 10/90 para Clínica Dental Anglo
 * 
 * Regla del 10/90:
 * - 90% Rigidez Determinística: Máquina de estados finita, triaje de urgencia clínica,
 *   validaciones regex, ranuras exactas de 45 min en sillón dental, RLS e idempotencia.
 * - 10% LLM: Redacción empática, tono clínico profesional y orientación al paciente.
 */

const { queryDentalKnowledge, DENTAL_PROFILE, DENTAL_SERVICES } = require('../rag/dental-knowledge');
const { CalendarService } = require('../calendar/calendar-service');
const { DatabaseClient } = require('../db/db-client');

class DentalOrchestrator {
  constructor(options = {}) {
    this.tenantId = 'tenant_dental_anglo';
    this.db = options.db || new DatabaseClient({ tenantId: this.tenantId });
    this.calendar = options.calendar || new CalendarService({
      tenantId: this.tenantId,
      slotMinutes: 45,
      resourceName: 'Sillón #1 - Dental Anglo'
    });
  }

  /**
   * Triaje de Urgencia Dental (Dolor / Inflamación = Urgencia)
   */
  detectDentalUrgency(text) {
    const raw = (text || '').trim();
    const lower = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const urgencyPatterns = [
      /\b(dolor|duele|doliendo|muela|diente)\b/,
      /\b(inflama|inflamacion|inflamado|inflamada|hinchad|hinchazon|hinchazón)\b/,
      /\b(flemon|flemon|absceso|pus|infeccion|infección)\b/,
      /\b(sangrad|sangra|hemorragia)\b/,
      /\b(urgenc|emergenc|trauma|golpe|fractura|se me rompio|se cayo)\b/
    ];

    let isUrgency = false;
    let urgencyReason = null;

    if (/\b(dolor|duele|doliendo)\b/.test(lower)) {
      isUrgency = true;
      urgencyReason = 'Dolor agudo odontológico';
    } else if (/\b(inflama|hinchad|flemon|absceso)\b/.test(lower)) {
      isUrgency = true;
      urgencyReason = 'Inflamación / Posible absceso o infección dental';
    } else if (/\b(sangrad|sangra|hemorragia)\b/.test(lower)) {
      isUrgency = true;
      urgencyReason = 'Sangrado bucal activo';
    } else if (/\b(urgenc|emergenc|trauma|golpe)\b/.test(lower)) {
      isUrgency = true;
      urgencyReason = 'Traumatismo o emergencia bucal reportada';
    }

    // Nivel de dolor
    let painLevel = 'leve';
    if (/(insoportable|fuerte|mucho|agudo|terrible|demasiado|desesperante)/i.test(lower)) {
      painLevel = 'severo';
    } else if (/(moderado|regular|pulsante)/i.test(lower)) {
      painLevel = 'moderado';
    }

    return {
      isUrgency,
      urgencyReason,
      painLevel
    };
  }

  /**
   * Extrae entidades de consulta dental (Servicio, Síntoma, Urgencia)
   */
  extractDentalEntities(text) {
    const raw = text || '';
    const urgency = this.detectDentalUrgency(raw);
    const rag = queryDentalKnowledge(raw);

    return {
      isUrgency: urgency.isUrgency,
      urgencyReason: urgency.urgencyReason,
      painLevel: urgency.painLevel,
      matchedService: rag.matchedService,
      symptom: urgency.isUrgency
        ? (urgency.urgencyReason + ` (Nivel: ${urgency.painLevel})`)
        : (rag.matchedService.name + ' - Consulta preventiva')
    };
  }

  /**
   * Extrae mención de hora del mensaje
   */
  extractTimeMention(text) {
    const lower = (text || '').toLowerCase();
    const match = lower.match(/(?:a las\s+)?(\d{1,2}(?::\d{2})?)\s*(am|pm)?/i);
    if (match) {
      let hourPart = match[1];
      let ampm = match[2] ? match[2].toUpperCase() : '';
      if (!ampm) {
        const h = parseInt(hourPart.split(':')[0], 10);
        if (h >= 8 && h <= 11) ampm = 'AM';
        else if (h === 12) ampm = 'PM';
        else if (h >= 1 && h <= 7) ampm = 'PM';
        else ampm = 'AM';
      }
      if (!hourPart.includes(':')) {
        hourPart = `${hourPart}:00`;
      }
      const day = lower.includes('hoy') ? 'Hoy' : 'Mañana';
      return `${day} a las ${hourPart} ${ampm}`;
    }
    return null;
  }

  /**
   * Procesa un mensaje entrante de forma determinística
   */
  async processInboundMessage({ customerPhone, messageText, wamid }) {
    // 1. Obtener o crear conversación con aislamiento de tenant Dental Anglo
    const conv = await this.db.getOrCreateConversation(customerPhone);
    const rawText = (messageText || '').trim();
    const lower = rawText.toLowerCase();

    // 2. Registrar mensaje entrante con deduplicación por wamid
    if (wamid) {
      const recorded = await this.db.recordMessage({
        conversation_id: conv.id,
        wamid,
        sender: 'user',
        body: rawText
      });
      if (recorded.isDuplicate) {
        return {
          isDuplicate: true,
          responseMessages: [],
          status: 'DUPLICATE_DISCARDED'
        };
      }
    }

    // 3. Verificación de conversación pausada por operador humano (Handoff activo)
    if (conv.status === 'PAUSED_BY_HUMAN') {
      return {
        isPaused: true,
        responseMessages: [],
        status: 'PAUSED_BY_HUMAN',
        note: 'Mensaje ignorado por el bot; la conversación está asignada al equipo médico de la clínica.'
      };
    }

    // 4. Verificación de Derecho ARCO LFPDPPP ("eliminar mis datos", "borrar registro", "baja")
    if (/(eliminar\s*mis\s*datos|borrar\s*mis\s*datos|cancelar\s*mis\s*datos|derechos\s*arco|darme\s*de\s*baja)/i.test(lower)) {
      await this.db.purgeCustomerData(customerPhone);
      await this.db.updateConversation(conv.id, { status: 'ARCO_OPT_OUT' });

      const reply = `🛡️ **Aviso de Protección de Datos (LFPDPPP - Expediente Clínico):**\n\nHemos procedido conforme a la ley con la cancelación y supresión de tus datos de contacto y registros de citas en Clínica Dental Anglo.\n\nNo recibirás más mensajes automatizados por este medio. ¡Quedamos a tus órdenes para cuidar tu salud bucal cuando lo decidas!`;

      await this.db.recordMessage({
        conversation_id: conv.id,
        sender: 'bot',
        body: reply
      });

      return {
        status: 'ARCO_DATA_PURGED',
        responseMessages: [reply]
      };
    }

    // 5. Verificación de Escalación Explícita a Operador Humano (Nivel 3/4)
    if (/(hablar\s*con\s*(una\s*)?persona|humano|asesor\s*humano|doctor|doctora|dentista|odontologo|odontólogo|recepcion|recepción|asistente)/i.test(lower)) {
      return await this.escalateToHuman(conv, customerPhone, rawText, 'SOLICITUD_EXPLICITA_DE_USUARIO');
    }

    // 6. Preparar aviso de privacidad simplificado para el primer contacto LFPDPPP (Datos Sensibles de Salud)
    let privacyDisclaimer = '';
    if (!conv.privacy_notice_sent) {
      privacyDisclaimer = `\n\n📄 *Aviso de Privacidad LFPDPPP (Datos de Salud):* En Clínica Dental Anglo protegemos tus datos personales y sensibles de salud conforme a la ley. Al continuar, autorizas su tratamiento exclusivamente para tu expediente clínico y agendamiento. Consulta nuestro aviso integral en: ${DENTAL_PROFILE.privacy_policy_url}`;
      await this.db.updateConversation(conv.id, { privacy_notice_sent: true });
    }

    // 7. MÁQUINA DE ESTADOS FINITA (Regla 10/90)

    // ESTADO 1: INICIAL (Triaje de urgencia vs preventivo y oferta de espacio en sillón dental)
    if (conv.stage === 'INIT' || !conv.stage) {
      const entities = this.extractDentalEntities(rawText);
      const rag = queryDentalKnowledge(rawText);
      const timeRequested = this.extractTimeMention(rawText) || (entities.isUrgency ? 'Hoy a las 4:00 PM' : 'Mañana a las 11:00 AM');

      // Crear lead odontológico en base de datos
      const lead = await this.db.createLead({
        phone: customerPhone,
        symptom: entities.symptom,
        is_urgency: entities.isUrgency,
        pain_level: entities.painLevel,
        service: entities.matchedService.name,
        estimated_budget: entities.matchedService.price_status,
        status: entities.isUrgency ? 'QUALIFIED_URGENT' : 'QUALIFIED'
      });

      // Guardar contexto en conversación
      await this.db.updateConversation(conv.id, {
        stage: 'AWAITING_NAME',
        context: {
          leadId: lead.id,
          serviceName: entities.matchedService.name,
          appointmentTime: timeRequested,
          isUrgency: entities.isUrgency,
          symptom: entities.symptom
        }
      });

      let reply = '';

      if (entities.isUrgency) {
        // Respuesta prioritaria de urgencia clínica con advertencia médica obligatoria
        reply = `⚠️ **Atención de Urgencia Dental:** Detectamos que presentas malestar o dolor activo. En **${DENTAL_PROFILE.business_name}** te damos prioridad en nuestro sillón dental.\n\n` +
          `🩺 **Recomendación preventiva:** Por favor **no te automediques** ni ingieras medicamentos no recetados; acude a valoración clínica.\n\n` +
          `Tenemos disponible un espacio de urgencia (bloque de 45 min) **${timeRequested.toLowerCase()}** en nuestro consultorio (${DENTAL_PROFILE.location.city}).\n\n` +
          `¿A nombre de qué paciente registramos el espacio prioritario?` +
          privacyDisclaimer;
      } else {
        // Respuesta regular para profilaxis, ortodoncia, estética o revisión
        reply = `¡Hola! Te atiende el asistente virtual de **${DENTAL_PROFILE.business_name}** 🦷✨.\n\n` +
          `Con gusto te apoyamos con tu consulta de **${entities.matchedService.name}**. Tenemos disponible un bloque de 45 minutos en nuestro sillón dental **${timeRequested.toLowerCase()}**.\n\n` +
          `📍 Te atendemos en ${DENTAL_PROFILE.location.address}, ${DENTAL_PROFILE.location.city}.\n\n` +
          `¿A nombre de quién agendamos tu consulta de valoración?` +
          privacyDisclaimer;
      }

      await this.db.recordMessage({
        conversation_id: conv.id,
        sender: 'bot',
        body: reply
      });

      return {
        status: 'AWAITING_NAME',
        responseMessages: [reply],
        leadId: lead.id,
        service: entities.matchedService.name,
        isUrgency: entities.isUrgency
      };
    }

    // ESTADO 2: ESPERANDO NOMBRE (Confirmación y Bloqueo en Google Calendar)
    if (conv.stage === 'AWAITING_NAME') {
      let customerName = rawText.replace(/^(mi nombre es|soy el|soy la|soy|a nombre de|me llamo|para|paciente|nombre)\s+/i, '').trim();
      customerName = customerName.replace(/^(el|la)\s+/i, '').trim();
      customerName = customerName.replace(/['"]/g, '').trim();
      if (customerName.length > 35) customerName = customerName.substring(0, 35);
      if (!customerName || customerName.length < 2) customerName = 'Paciente Confirmado';

      const ctx = conv.context || {};
      const leadId = ctx.leadId;
      const apptTime = ctx.appointmentTime || 'Mañana a las 11:00 AM';
      const serviceName = ctx.serviceName || 'Consulta Dental y Valoración General';
      const isUrgency = ctx.isUrgency || false;

      // 1. Actualizar lead con el nombre real
      if (leadId) {
        await this.db.updateLead(leadId, { name: customerName, status: 'BOOKED' });
      }

      // 2. Agendar en Google Calendar API (Bloque de 45 min)
      const gcalResult = await this.calendar.createAppointment({
        leadId: leadId || 'lead_dental_01',
        customerName,
        customerPhone,
        serviceName,
        requestedTime: apptTime,
        vehicleInfo: isUrgency ? 'Urgencia Odontológica Prioritaria' : 'Sillón Odontológico Regular'
      });

      // 3. Registrar cita en Supabase
      const apptRecord = await this.db.createAppointment({
        lead_id: leadId,
        service: serviceName,
        starts_at: gcalResult.event.startsAt,
        ends_at: gcalResult.event.endsAt,
        rampa_id: gcalResult.event.rampa,
        calendar_event_id: gcalResult.event.id
      });

      await this.db.updateConversation(conv.id, {
        stage: 'BOOKED',
        context: Object.assign({}, ctx, {
          customerName,
          calendarEventId: gcalResult.event.id,
          startsAt: gcalResult.event.startsAt,
          endsAt: gcalResult.event.endsAt
        })
      });

      const reply = `¡Listo, ${customerName}! 🦷✨\n\n` +
        `Tu cita ha quedado confirmada formalmente en nuestra agenda:\n` +
        `📅 **Horario:** ${apptTime} (Bloque de 45 min)\n` +
        `📍 **Ubicación:** ${DENTAL_PROFILE.business_name} (${DENTAL_PROFILE.location.address}, ${DENTAL_PROFILE.location.city})\n` +
        `🔍 **Tratamiento:** ${serviceName}\n` +
        `💺 **Espacio asignado:** ${gcalResult.event.rampa}\n\n` +
        `Te enviaremos un recordatorio interactivo por aquí 2 horas antes de tu cita. ¿Tienes alguna duda sobre la ubicación o cómo llegar?`;

      await this.db.recordMessage({
        conversation_id: conv.id,
        sender: 'bot',
        body: reply
      });

      return {
        status: 'APPOINTMENT_BOOKED',
        responseMessages: [reply],
        calendarEvent: gcalResult.event,
        customerName
      };
    }

    // ESTADO 3: CLIENTE YA AGENDADO (Reagendamiento, Dudas RAG o Precios)
    if (conv.stage === 'BOOKED') {
      const ctx = conv.context || {};
      const name = ctx.customerName || 'estimado paciente';

      // 1. REAGENDAMIENTO DE CITA
      const newTimeMention = this.extractTimeMention(rawText);
      const isReschedule = newTimeMention || /(cambiar|cambio|reagendar|otra hora|mas tarde|más tarde|a las)/i.test(lower);

      if (isReschedule) {
        const targetTime = newTimeMention || 'Mañana a las 4:00 PM';
        let reschedResult = null;

        if (ctx.calendarEventId) {
          try {
            reschedResult = await this.calendar.rescheduleAppointment(ctx.calendarEventId, targetTime);
          } catch (err) {
            // Manejo elegante si no encuentra el ID
          }
        }

        ctx.appointmentTime = targetTime;
        await this.db.updateConversation(conv.id, { context: ctx });

        const reply = `¡Con gusto, ${name}! 🦷✨ Hemos actualizado tu cita en nuestro calendario.\n\n` +
          `Tu nuevo horario queda formalmente confirmado para:\n` +
          `📅 **Horario:** ${targetTime} (Bloque de 45 min)\n` +
          `📍 **Ubicación:** ${DENTAL_PROFILE.business_name} (${DENTAL_PROFILE.location.city})\n` +
          `🔍 **Tratamiento:** ${ctx.serviceName || 'Consulta Dental y Valoración'}\n` +
          `💺 **Espacio:** Sillón #1 - Dental Anglo\n\n` +
          `Apartamos tu espacio en sillón. Te enviaremos tu recordatorio 2 horas antes. ¿Deseas consultar algo más?`;

        await this.db.recordMessage({
          conversation_id: conv.id,
          sender: 'bot',
          body: reply
        });

        return {
          status: 'APPOINTMENT_RESCHEDULED',
          responseMessages: [reply],
          newTime: targetTime
        };
      }

      // 2. CONSULTA RAG (Precios, Ubicación, Procedimiento)
      const rag = queryDentalKnowledge(rawText);
      const reply = `Con gusto, ${name}.\n\n${rag.responseText}`;

      await this.db.recordMessage({
        conversation_id: conv.id,
        sender: 'bot',
        body: reply
      });

      return {
        status: 'RAG_QUERY_RESOLVED',
        responseMessages: [reply],
        meta: rag.meta
      };
    }

    return {
      status: 'UNKNOWN_STAGE',
      responseMessages: ['Disculpa la interrupción. ¿Nos indicas qué molestia o tratamiento dental deseas consultar con la clínica?']
    };
  }

  /**
   * Protocolo de Escalación a Humano (Nivel 3 / 4)
   */
  async escalateToHuman(conv, customerPhone, triggerText, reason) {
    await this.db.updateConversation(conv.id, {
      status: 'PAUSED_BY_HUMAN',
      stage: 'ESCALATED'
    });

    const isUrgent = conv.context && conv.context.isUrgency;
    const clientReply = `Entendido. En este momento estoy pasando tu caso a uno de nuestros especialistas y recepcionistas de Clínica Dental Anglo para que te atienda personalmente. En breve te contactan por aquí.`;

    await this.db.recordMessage({
      conversation_id: conv.id,
      sender: 'bot',
      body: clientReply
    });

    // Paquete de handoff estructurado para el doctor / recepción
    const handoffPacket = {
      tenant_id: this.tenantId,
      business_name: DENTAL_PROFILE.business_name,
      escalation_level: isUrgent ? 4 : 3,
      reason: reason || 'SOLICITUD_MANUAL',
      customer: {
        phone: customerPhone,
        name: (conv.context && conv.context.customerName) || 'Paciente sin identificar',
        symptom: (conv.context && conv.context.symptom) || triggerText,
        is_urgency: Boolean(isUrgent)
      },
      conversation_id: conv.id,
      trigger_message: triggerText,
      timestamp: new Date().toISOString(),
      action_required: 'Contactar al paciente por WhatsApp o llamada directa desde recepción de la clínica dental.'
    };

    return {
      status: 'ESCALATED_TO_HUMAN',
      responseMessages: [clientReply],
      handoffPacket
    };
  }
}

module.exports = {
  DentalOrchestrator
};
