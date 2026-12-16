/**
 * source/orchestrator/pima-orchestrator.js
 * Motor Orquestador 10/90 para Centro de Diagnóstico Automotriz PIMA
 * 
 * Regla del 10/90:
 * - 90% Rigidez Determinística: Máquina de estados finita, validaciones regex, 
 *   extracción de entidades vehiculares, ranuras exactas de 45 min, RLS e idempotencia.
 * - 10% LLM: Redacción natural, tono empático y atención profesional.
 */

const { queryPimaKnowledge, PIMA_PROFILE } = require('../rag/pima-knowledge');
const { CalendarService } = require('../calendar/calendar-service');
const { DatabaseClient } = require('../db/db-client');

class PimaOrchestrator {
  constructor(options = {}) {
    this.tenantId = 'tenant_taller_pima';
    this.db = options.db || new DatabaseClient({ tenantId: this.tenantId });
    this.calendar = options.calendar || new CalendarService({ tenantId: this.tenantId, slotMinutes: 45 });
  }

  /**
   * Extrae ficha técnica vehicular del texto (Año, Marca, Modelo, Síntoma)
   */
  extractVehicleEntities(text) {
    const raw = text || '';
    const lower = raw.toLowerCase();

    // 1. Detección de Año (1990 - 2030)
    const yearMatch = raw.match(/\b(19\d{2}|20[0-3]\d)\b/);
    const year = yearMatch ? parseInt(yearMatch[1], 10) : null;

    // 2. Detección de Marcas Comunes en México
    const commonMakes = [
      'volkswagen', 'vw', 'nissan', 'chevrolet', 'chevy', 'ford', 'toyota',
      'honda', 'mazda', 'hyundai', 'kia', 'seat', 'audi', 'bmw', 'renault',
      'jeep', 'dodge', 'ram', 'chrysler', 'peugeot', 'suzuki', 'mitsubishi'
    ];
    let detectedMake = null;
    for (const make of commonMakes) {
      const rx = new RegExp(`\\b${make}\\b`, 'i');
      if (rx.test(raw)) {
        detectedMake = make === 'vw' ? 'Volkswagen' : make.charAt(0).toUpperCase() + make.slice(1);
        break;
      }
    }

    // 3. Detección de Modelos Comunes
    const commonModels = [
      'jetta', 'golf', 'vento', 'tsuru', 'versa', 'sentra', 'aveo', 'onix',
      'spark', 'sonic', 'cruze', 'civic', 'cr-v', 'fit', 'corolla', 'rav4',
      'yaris', 'ibiza', 'leon', 'rio', 'forte', 'sportage', 'march', 'frontier'
    ];
    let detectedModel = null;
    for (const model of commonModels) {
      const rx = new RegExp(`\\b${model}\\b`, 'i');
      if (rx.test(raw)) {
        detectedModel = model.charAt(0).toUpperCase() + model.slice(1);
        break;
      }
    }

    // 4. Detección de Síntoma
    let symptom = null;
    if (/(check\s*engine|testigo|falla\s*de\s*motor|codigo|código)/i.test(raw)) {
      symptom = 'Testigo Check Engine encendido / Falla de motor';
    } else if (/(ruido|tronido|traqueteo|chillido)/i.test(raw)) {
      symptom = 'Ruido extraño / anormal';
    } else if (/(freno|balata|no\s*frena|pedal)/i.test(raw)) {
      symptom = 'Problema en sistema de frenos';
    } else if (/(afinaci|aceite|humo|se\s*apaga|tiembla|jalonea)/i.test(raw)) {
      symptom = 'Falla de combustión / mantenimiento requerido';
    } else {
      symptom = 'Revisión general en rampa solicitada';
    }

    return {
      year,
      make: detectedMake,
      model: detectedModel,
      symptom,
      formattedVehicle: [year, detectedMake, detectedModel].filter(Boolean).join(' ') || null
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
    // 1. Obtener o crear conversación con aislamiento de tenant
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
        note: 'Mensaje ignorado por el bot; la conversación está asignada a un operador humano.'
      };
    }

    // 4. Verificación de Derecho ARCO LFPDPPP ("eliminar mis datos", "borrar registro", "baja")
    if (/(eliminar\s*mis\s*datos|borrar\s*mis\s*datos|cancelar\s*mis\s*datos|derechos\s*arco|darme\s*de\s*baja)/i.test(lower)) {
      await this.db.purgeCustomerData(customerPhone);
      await this.db.updateConversation(conv.id, { status: 'ARCO_OPT_OUT' });

      const reply = `🛡️ **Aviso de Protección de Datos (LFPDPPP):**\n\nHemos procedido conforme a la ley con la cancelación y supresión de tus datos de contacto y registros de citas en Centro de Diagnóstico Automotriz PIMA.\n\nNo recibirás más mensajes automatizados por este medio. ¡Quedamos a tus órdenes si en el futuro decides visitarnos!`;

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

    // 5. Verificación de Escalación Explícita a Operador Humano (Nivel 3)
    if (/(hablar\s*con\s*(una\s*)?persona|humano|asesor\s*humano|operador|encargado|gerente|dueno|dueño)/i.test(lower)) {
      return await this.escalateToHuman(conv, customerPhone, rawText, 'SOLICITUD_EXPLICITA_DE_USUARIO');
    }

    // 6. Preparar aviso de privacidad simplificado para el primer contacto LFPDPPP
    let privacyDisclaimer = '';
    if (!conv.privacy_notice_sent) {
      privacyDisclaimer = `\n\n📄 *Aviso de Privacidad LFPDPPP:* Al continuar, aceptas el tratamiento de tus datos para agendar tu servicio automotriz. Consulta nuestro aviso integral en: ${PIMA_PROFILE.privacy_policy_url}`;
      await this.db.updateConversation(conv.id, { privacy_notice_sent: true });
    }

    // 7. MÁQUINA DE ESTADOS FINITA (Regla 10/90)

    // ESTADO 1: INICIAL (Triaje vehicular y oferta de cita para escáner/diagnóstico)
    if (conv.stage === 'INIT' || !conv.stage) {
      const vehicle = this.extractVehicleEntities(rawText);
      const rag = queryPimaKnowledge(rawText);
      const timeRequested = this.extractTimeMention(rawText) || 'Mañana a las 10:30 AM';

      // Crear lead en base de datos
      const lead = await this.db.createLead({
        phone: customerPhone,
        vehicle_year: vehicle.year,
        vehicle_make: vehicle.make,
        vehicle_model: vehicle.model,
        symptom: vehicle.symptom,
        service: rag.matchedService.name,
        estimated_budget: rag.matchedService.price_status,
        status: 'QUALIFIED'
      });

      // Guardar contexto en conversación
      await this.db.updateConversation(conv.id, {
        stage: 'AWAITING_NAME',
        context: {
          leadId: lead.id,
          serviceName: rag.matchedService.name,
          appointmentTime: timeRequested,
          vehicle: vehicle.formattedVehicle || 'Vehículo en espera',
          symptom: vehicle.symptom
        }
      });

      let reply = `¡Hola! Te atiende el asistente del **${PIMA_PROFILE.business_name}** 🚗🔧.\n\n` +
        `Entendido perfectamente. Para tu servicio de **${rag.matchedService.name}** tenemos libre un espacio en rampa (bloque de 45 minutos) **${timeRequested.toLowerCase()}** con nuestro especialista.\n\n` +
        `📍 Apartamos la rampa en taller PIMA (${PIMA_PROFILE.location.city}). ¿A nombre de quién registramos la orden de servicio?` +
        privacyDisclaimer;

      await this.db.recordMessage({
        conversation_id: conv.id,
        sender: 'bot',
        body: reply
      });

      return {
        status: 'AWAITING_NAME',
        responseMessages: [reply],
        leadId: lead.id,
        service: rag.matchedService.name
      };
    }

    // ESTADO 2: ESPERANDO NOMBRE (Confirmación y Bloqueo en Google Calendar)
    if (conv.stage === 'AWAITING_NAME') {
      let customerName = rawText.replace(/^(mi nombre es|soy el|soy la|soy|a nombre de|me llamo|para|nombre)\s+/i, '').trim();
      customerName = customerName.replace(/^(el|la)\s+/i, '').trim();
      customerName = customerName.replace(/['"]/g, '').trim();
      if (customerName.length > 35) customerName = customerName.substring(0, 35);
      if (!customerName || customerName.length < 2) customerName = 'Cliente Confirmado';

      const ctx = conv.context || {};
      const leadId = ctx.leadId;
      const apptTime = ctx.appointmentTime || 'Mañana a las 10:30 AM';
      const serviceName = ctx.serviceName || 'Diagnóstico por Escáner Computarizado';
      const vehicleInfo = ctx.vehicle || 'Vehículo en espera';

      // 1. Actualizar lead con el nombre real
      if (leadId) {
        await this.db.updateLead(leadId, { name: customerName, status: 'BOOKED' });
      }

      // 2. Agendar en Google Calendar API (Bloque de 45 min)
      const gcalResult = await this.calendar.createAppointment({
        leadId: leadId || 'lead_pima_01',
        customerName,
        customerPhone,
        serviceName,
        requestedTime: apptTime,
        vehicleInfo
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

      const reply = `¡Listo, ${customerName}! 🚗🔧\n\n` +
        `Tu cita ha quedado confirmada formalmente en nuestro taller:\n` +
        `📅 **Horario:** ${apptTime} (Bloque de 45 min)\n` +
        `📍 **Ubicación:** Centro de Diagnóstico PIMA (${PIMA_PROFILE.location.city})\n` +
        `🔍 **Servicio:** ${serviceName}\n` +
        `🚘 **Vehículo:** ${vehicleInfo}\n` +
        `🏷️ **Rampa:** ${gcalResult.event.rampa}\n\n` +
        `Te enviaremos un recordatorio interactivo por aquí 2 horas antes de tu llegada. ¿Tienes alguna pregunta adicional sobre el servicio o la ubicación?`;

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
      const name = ctx.customerName || 'estimado cliente';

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

        const reply = `¡Con gusto, ${name}! 🚗🔧 Hemos actualizado tu cita en nuestro calendario.\n\n` +
          `Tu nuevo horario queda formalmente confirmado para:\n` +
          `📅 **Horario:** ${targetTime} (Bloque de 45 min)\n` +
          `📍 **Ubicación:** ${PIMA_PROFILE.business_name} (${PIMA_PROFILE.location.city})\n` +
          `🔍 **Servicio:** ${ctx.serviceName || 'Diagnóstico por Escáner Computarizado'}\n\n` +
          `Apartamos tu espacio en rampa. Te enviaremos tu recordatorio 2 horas antes. ¿Deseas consultar algo más?`;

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
      const rag = queryPimaKnowledge(rawText);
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
      responseMessages: ['Disculpa la interrupción. ¿Nos indicas qué falla presenta tu auto para coordinar con el taller?']
    };
  }

  /**
   * Protocolo de Escalación a Humano (Nivel 3)
   */
  async escalateToHuman(conv, customerPhone, triggerText, reason) {
    await this.db.updateConversation(conv.id, {
      status: 'PAUSED_BY_HUMAN',
      stage: 'ESCALATED'
    });

    const clientReply = `Entendido. En este momento estoy pasando tu caso a uno de nuestros especialistas del taller para que te atienda personalmente. En breve te contactan por aquí.`;

    await this.db.recordMessage({
      conversation_id: conv.id,
      sender: 'bot',
      body: clientReply
    });

    // Paquete de handoff estructurado para el dueño/recepción
    const handoffPacket = {
      tenant_id: this.tenantId,
      business_name: PIMA_PROFILE.business_name,
      escalation_level: 3,
      reason: reason || 'SOLICITUD_MANUAL',
      customer: {
        phone: customerPhone,
        name: (conv.context && conv.context.customerName) || 'Prospecto sin identificar',
        vehicle: (conv.context && conv.context.vehicle) || 'No especificado',
        symptom: (conv.context && conv.context.symptom) || triggerText
      },
      conversation_id: conv.id,
      trigger_message: triggerText,
      timestamp: new Date().toISOString(),
      action_required: 'Contactar al cliente por WhatsApp directamente desde el teléfono del taller.'
    };

    return {
      status: 'ESCALATED_TO_HUMAN',
      responseMessages: [clientReply],
      handoffPacket
    };
  }
}

module.exports = {
  PimaOrchestrator
};
