/**
 * source/cierre/immunotec-orchestrator.js
 * Orquestador Determinístico de Cierre de WhatsApp para Immunotec
 * 
 * Regla del 10/90:
 * - 90% Determinismo: Máquina de estados, cuotas de Meta (Guardián), deduplicación wamid,
 *   Aviso LFPDPPP, derechos ARCO, Google Calendar determinista (15 min) e idempotencia.
 * - 10% LLM / Empatía: Redacción persuasiva, postura de liderazgo y tono consultivo.
 */

const { DatabaseClient } = require('../db/db-client');
const { CalendarService } = require('../calendar/calendar-service');
const { QuotaGuardian } = require('../guardian/quota-guardian');
const { ImmunotecCognitiveEngine } = require('./immunotec-cognitive');
const { IMMUNOTEC_PROFILE, checkCompliance, getOfficialPrice } = require('./immunotec-knowledge');

class ImmunotecOrchestrator {
  constructor(options = {}) {
    this.tenantId = 'tenant_cierre_immunotec';
    this.officialPhone = options.officialPhone || IMMUNOTEC_PROFILE.telefonoLimpio;
    this.officialPhoneE164 = options.officialPhoneE164 || '+522441235715';
    this.affiliateLink = IMMUNOTEC_PROFILE.sitioOficialAfiliacion;

    this.db = options.db || new DatabaseClient({ tenantId: this.tenantId });
    this.calendar = options.calendar || new CalendarService({
      tenantId: this.tenantId,
      slotMinutes: 15,
      resourceName: 'Llamada Orientación 15m - María / Nestor'
    });
    this.guardian = options.guardian || new QuotaGuardian({
      monthlyLimit: 1000,
      thresholds: [800, 950, 1000]
    });
    this.cognitive = options.cognitive || new ImmunotecCognitiveEngine();
    this.pricePauseMs = options.pricePauseMs !== undefined ? options.pricePauseMs : 2000;
    // Dey (Etapa 6): gráfica de productividad diaria en log (conversaciones, presentaciones, registros, escaladas). Solo conteo en memoria; no cambia respuestas.
    this.dailyStats = {};
  }

  /**
   * Regla de gobierno K7.3: Lista conversaciones para revisión humana y mejora continua
   */
  async getConversationsForHumanReview() {
    const reviews = [];
    if (this.db && this.db.tables && this.db.tables.conversations) {
      for (const conv of this.db.tables.conversations.values()) {
        if (conv.tenant_id === this.tenantId) {
          reviews.push({
            conversationId: conv.id,
            phone: conv.customer_phone,
            status: conv.status,
            stage: conv.stage,
            personStatus: (conv.context && conv.context.personStatus) || 'RECIEN_LLEGADO',
            needsReview: conv.status === 'PAUSED_BY_HUMAN' || (conv.context && conv.context.objectionLoopCount > 0)
          });
        }
      }
    }
    return reviews;
  }

  /**
   * Genera el aviso de privacidad simplificado LFPDPPP para prospectos comerciales
   */
  getPrivacyNotice() {
    return `📋 *Aviso de Privacidad Simplificado (LFPDPPP):* Nestor Moctezuma y su equipo de consultores independientes usan tus datos solo para orientarte sobre Immunotec. Ejerce tus derechos ARCO respondiendo "baja" o "eliminar mis datos".`;
  }

  /**
   * Extrae mención de día y hora para la llamada de orientación de 15 minutos
   */
  extractCallSlot(text, convContext = {}) {
    const lower = (text || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const hasExplicitAm = /(\bam\b|(?:de|por|en)\s+la\s+manana)/i.test(lower);
    const hasExplicitPm = /(\bpm\b|(?:de|por|en)\s+la\s+(?:tarde|noche))/i.test(lower);
    const savedAmPm = convContext && convContext.requestedCallAmPm ? convContext.requestedCallAmPm : null;
    const savedDay = convContext && convContext.requestedCallDay ? convContext.requestedCallDay : null;

    const normForDay = lower.replace(/(?:de|por|en)\s+la\s+manana/g, '');
    const weekdayMap = {
      lunes: 'El lunes',
      martes: 'El martes',
      miercoles: 'El miércoles',
      jueves: 'El jueves',
      viernes: 'El viernes',
      sabado: 'El sábado',
      domingo: 'El domingo'
    };
    const wdMatch = normForDay.match(/\b(?:el\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/i);
    let day = savedDay || 'Mañana';
    if (wdMatch) day = weekdayMap[wdMatch[1].toLowerCase()];
    else if (/\bhoy\b/i.test(normForDay)) day = 'Hoy';
    else if (/\bmanana\b/i.test(normForDay)) day = 'Mañana';
    else if (!savedDay && hasExplicitPm) day = 'Hoy';

    let timeStr = '11:00 AM';
    if (hasExplicitPm || lower.includes('opcion a') || lower.includes('17') || lower.includes('18') || lower.includes('19') || lower.includes('8 pm') || lower.includes('9 pm')) {
      timeStr = '17:00 PM';
    } else if (hasExplicitAm || lower.includes('opcion b') || lower.includes('10') || lower.includes('11') || lower.includes('12') || lower.includes('9 am')) {
      timeStr = '11:00 AM';
    }

    const match = lower.match(/(?:a\s+las\s+)?(\d{1,2}(?::\d{2})?)\s*(am|pm)?/i);
    if (match) {
      let h = match[1];
      let ampm = match[2] ? match[2].toUpperCase() : '';
      if (!ampm) {
        const num = parseInt(h.split(':')[0], 10);
        if (hasExplicitAm) {
          ampm = 'AM';
        } else if (hasExplicitPm) {
          ampm = 'PM';
        } else if (savedAmPm) {
          ampm = savedAmPm;
        } else {
          ampm = (num >= 12) ? 'PM' : ((num >= 7 && num <= 11) ? 'AM' : 'PM');
        }
      }
      if (!h.includes(':')) h = `${h}:00`;
      timeStr = `${h} ${ampm}`;
    }

    return `${day} a las ${timeStr}`;
  }

  /**
   * Procesa un mensaje inbound entrante de WhatsApp
   */
  async processInboundMessage({ customerPhone, messageText, wamid, customerName = null, isOutboundInit = false, isBulkBroadcast = false, isMassMessage = false }) {
    // 0. REGLA DURA & GOBIERNO K7.3: Estricto Inbound. Nada de mensajes masivos ni prospección en frío.
    if (isOutboundInit || isBulkBroadcast || isMassMessage) {
      return {
        allowed: false,
        status: isBulkBroadcast || isMassMessage ? 'REJECTED_MASS_MESSAGING' : 'REJECTED_COLD_OUTBOUND',
        error: 'Infracción: Prohibido enviar mensajes masivos o iniciar prospección saliente en frío desde este número.'
      };
    }

    // 1. Obtener o crear conversación con aislamiento de tenant en Supabase
    const conv = await this.db.getOrCreateConversation(customerPhone);
    const rawText = (messageText || '').trim();
    const lower = rawText.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // 2. Registro y deduplicación atómica por wamid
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

    // 3. Verificación de conversación pausada por operador humano, cerrada por "no" o suprimida por ARCO
    if (conv.status === 'PAUSED_BY_HUMAN' || conv.status === 'CLOSED_NO' || conv.status === 'ARCO_OPT_OUT') {
      const isIdentityQuestionInPause = conv.status === 'PAUSED_BY_HUMAN' &&
        /(eres\s+(?:un\s+|una\s+)?(?:humano|robot|bot|persona|ia|inteligencia\s+artificial)|humano\s+o\s+(?:robot|bot)|o\s+sea\s+que\s+eres\s+(?:un\s+)?(?:bot|robot)|nestor\s+existe|tambi[eé]n\s+es\s+(?:un\s+)?(?:bot|robot))/i.test(lower);
      if (isIdentityQuestionInPause) {
        const reply = `Soy el asistente virtual de Nestor, Consultor Independiente de Immunotec; Nestor es una persona real. Tu chat ya está pausado y asignado a Nestor para que te atienda personalmente.`;
        await this.db.recordMessage({ conversation_id: conv.id, sender: 'bot', body: reply });
        return {
          isPaused: true,
          responseMessages: [reply],
          status: 'PAUSED_BY_HUMAN',
          note: 'Respuesta de identidad en conversación pausada; el turno sigue en manos de Nestor.'
        };
      }

      // Reanudación cuando el prospecto vuelve con interés/registro/precio oficial tras un desvío no crítico
      const motivoPrevio = (conv.context && conv.context.motivo_escalacion) ? String(conv.context.motivo_escalacion) : '';
      const isHardEscalationLock = /(menor de edad|m[eé]dic|dosificaci[oó]n|efectos secundarios|mascotas|atenci[oó]n humana directa|inconform|post-venta)/i.test(motivoPrevio);
      const isResumingInterestOrPrice = conv.status === 'PAUSED_BY_HUMAN' && !isHardEscalationLock && (
        /(perd[oó]n,?\s*sigamos|sigamos|volvamos|me gust[oó] el producto|c[oó]mo me registro|como me registro|dime el precio oficial|dame el precio oficial|cu[aá]nto cuesta|y\s+si\s+compro\s+\d+\s+cajas?|cu[aá]nto\s+(?:ser[ií]a|es)\s+por\s+\d+\s+cajas?|cu[aá]nto\s+pagar[ií]a\s+como\s+consultor)/i.test(lower) ||
        /^(?:un\s*)?(8|9|10)$/i.test(lower)
      );
      if (isResumingInterestOrPrice) {
        const prevStage = (conv.context && conv.context.etapa_previa && conv.context.etapa_previa !== 'ESCALATED')
          ? conv.context.etapa_previa
          : 'ETAPA_2_CALIFICACION';
        await this.db.updateConversation(conv.id, {
          status: 'ACTIVE',
          stage: prevStage,
          context: Object.assign({}, conv.context || {}, { stage: prevStage })
        });
        conv.status = 'ACTIVE';
        conv.stage = prevStage;
        if (conv.context) conv.context.stage = prevStage;
      } else {
        return {
          isPaused: conv.status === 'PAUSED_BY_HUMAN',
          responseMessages: [],
          status: conv.status,
          note: conv.status === 'CLOSED_NO'
            ? 'Conversación cerrada por rechazo del prospecto; silencio respetado.'
            : (conv.status === 'ARCO_OPT_OUT'
              ? 'Datos suprimidos por ARCO; silencio respetado.'
              : 'Mensaje ignorado por el bot; la conversación está en manos de Nestor / María.')
        };
      }
    }

    // 4. Verificación de Derecho ARCO LFPDPPP ("eliminar mis datos", "darme de baja", "baja", "borrar registro")
    if (/(eliminar\s*mis\s*datos|borrar\s*mis\s*datos|cancelar\s*mis\s*datos|derechos\s*arco|darme\s*de\s*baja|solicito\s*(?:mi\s*)?baja|^baja$)/i.test(lower)) {
      await this.db.purgeCustomerData(customerPhone);
      await this.db.updateConversation(conv.id, { status: 'ARCO_OPT_OUT', stage: 'ARCO_OPT_OUT' });

      // Cancelar citas activas en el calendario
      for (const evt of this.calendar.events.values()) {
        if (evt.customerPhone === customerPhone) {
          evt.status = 'CANCELLED';
        }
      }

      const reply = `🛡️ **Aviso de Protección de Datos (LFPDPPP):**\n\nHemos procedido conforme a la ley con la cancelación y supresión de tus datos de contacto y registros de orientación en el equipo de Immunotec.\n\nNo recibirás más mensajes automatizados por este medio. ¡Te deseamos mucho éxito en tus proyectos!`;

      await this.db.recordMessage({
        conversation_id: conv.id,
        sender: 'bot',
        body: reply
      });

      return {
        status: 'ARCO_OPT_OUT',
        responseMessages: [reply],
        dataPurged: true
      };
    }

    // 5. Obtener o crear ficha del Lead
    let lead = null;
    for (const l of this.db.tables.leads.values()) {
      if (l.tenant_id === this.tenantId && l.phone === customerPhone) {
        lead = l;
        break;
      }
    }

    if (!lead) {
      lead = await this.db.createLead({
        phone: customerPhone,
        name: customerName,
        source: 'WHATSAPP_INBOUND',
        status: 'NEW'
      });
    } else if (customerName && !lead.name) {
      lead = await this.db.updateLead(lead.id, { name: customerName });
    }

    // 6. Ejecutar el Protocolo Cognitivo de 6 Pasos
    const etapaPrevia = conv.stage;
    const cogResult = await this.cognitive.processMessage({
      messageText: rawText,
      contactName: lead.name || customerName,
      currentLead: lead,
      convContext: conv.context || {}
    });

    // Actualizar contexto persistente de conversación
    await this.db.updateConversation(conv.id, {
      stage: cogResult.convContext ? cogResult.convContext.stage : conv.stage,
      context: cogResult.convContext || conv.context
    });

    // 7. Actualizar CRM con Calificación y Scoring (Paso 2 y 5)
    await this.db.updateLead(lead.id, {
      score: cogResult.calificacion.score,
      temperature: cogResult.calificacion.temperatura,
      experience: cogResult.calificacion.experiencia,
      country: cogResult.calificacion.pais,
      objection: cogResult.objecion_detectada,
      disc_profile: cogResult.disc ? cogResult.disc.code : null,
      affiliate_link: this.affiliateLink,
      notes: cogResult.calificacion.motivo
    });

    // 8. Manejo de Escalación Humana (Paso 6) o cierre por rechazo ("no")
    let escalationNotification = null;
    if (cogResult.escalar) {
      const fullContext = {
        customerPhone,
        customerName: lead.name || customerName || 'Prospecto',
        motivo_escalacion: cogResult.motivo_escalacion,
        ultimo_mensaje: rawText,
        etapa_previa: conv.stage,
        lead_score: cogResult.calificacion.score,
        interes: cogResult.convContext ? cogResult.convContext.productInterest : null,
        notificado_a: 'Nestor',
        resumen: `[DERIVACIÓN A NESTOR] ${lead.name || customerName || customerPhone} (${cogResult.motivo_escalacion}): "${rawText}"`
      };
      escalationNotification = fullContext;
      await this.db.updateConversation(conv.id, {
        status: 'PAUSED_BY_HUMAN',
        stage: 'ESCALATED',
        context: Object.assign({}, cogResult.convContext || {}, fullContext)
      });
    } else if (cogResult.closedNo) {
      // Cancelar citas activas en el calendario si el prospecto dice "no" después de agendar
      for (const evt of this.calendar.events.values()) {
        if (evt.customerPhone === customerPhone) {
          evt.status = 'CANCELLED';
        }
      }
      await this.db.updateConversation(conv.id, {
        status: 'CLOSED_NO',
        stage: 'CLOSED_NO'
      });
    }

    // 9. Manejo de Agendamiento de la Llamada de 15 Minutos en Google Calendar
    let appointmentInfo = null;
    if (cogResult.agendado) {
      let requestedTime = this.extractCallSlot(rawText, cogResult.convContext || {});
      const confirmedSlot = cogResult.horario_ofrecido || (cogResult.convContext && cogResult.convContext.bookedSlot);
      if (confirmedSlot && /\d{1,2}:\d{2}\s*(?:AM|PM)/i.test(confirmedSlot)) {
        const reqMatch = requestedTime.match(/^(.*?)\s+a las\s+(\d{1,2}:\d{2})\s*(AM|PM)/i);
        const confMatch = confirmedSlot.match(/^(.*?)\s+a las\s+(\d{1,2}:\d{2})\s*(AM|PM)/i);
        if (!reqMatch || !confMatch ||
            reqMatch[1].trim().toLowerCase() !== confMatch[1].trim().toLowerCase() ||
            reqMatch[2] !== confMatch[2] ||
            reqMatch[3].toUpperCase() !== confMatch[3].toUpperCase()) {
          requestedTime = confirmedSlot;
        }
      }
      try {
        const apptRes = await this.calendar.createAppointment({
          leadId: lead.id,
          customerName: lead.name || 'Prospecto Immunotec',
          customerPhone: customerPhone,
          serviceName: 'Llamada de Orientación 1 a 1 (15 min)',
          requestedTime,
          vehicleInfo: null
        });

        const evt = apptRes.event;
        // Registrar en DB con clave de idempotencia
        const dbAppt = await this.db.createAppointment({
          lead_id: lead.id,
          service: 'Llamada de Orientación 1 a 1 (15 min)',
          starts_at: evt ? evt.startsAt : new Date().toISOString(),
          ends_at: evt ? evt.endsAt : new Date().toISOString(),
          idempotency_key: evt ? evt.idempotencyKey : null,
          calendar_event_id: evt ? evt.id : null,
          resource_id: 'Llamada Orientación 15m - María / Nestor'
        });

        appointmentInfo = {
          startsAt: evt ? evt.startsAt : null,
          endsAt: evt ? evt.endsAt : null,
          idempotencyKey: evt ? evt.idempotencyKey : null,
          isDuplicate: Boolean(apptRes.isDuplicate || dbAppt.isDuplicate)
        };

        await this.db.updateConversation(conv.id, { stage: 'BOOKED' });
      } catch (err) {
        // En caso de conflicto de horario o parsing, se continúa con la respuesta cordial
        appointmentInfo = { error: err.message };
      }
    }

    // 10. Formulación del Mensaje Saliente con Inyección de Aviso LFPDPPP (burbujas cortas <= 40 palabras)
    const botBubbles = Array.isArray(cogResult.respuesta_mensajes) && cogResult.respuesta_mensajes.length > 0
      ? cogResult.respuesta_mensajes
      : [cogResult.respuesta_texto];
    const outgoingMessages = [];
    if (!conv.privacy_notice_sent) {
      outgoingMessages.push(this.getPrivacyNotice());
      await this.db.updateConversation(conv.id, { privacy_notice_sent: true });
    }
    outgoingMessages.push(...botBubbles);
    const outgoingText = outgoingMessages.join('\n\n---\n\n');

    // 10.5 Pausa real de 2 segundos tras decir el precio (Parte K2.1 / K5 paso 4)
    const pauseMs = cogResult.priceDisclosed ? Math.max(cogResult.pauseAfterPriceMs || 0, this.pricePauseMs) : 0;
    if (pauseMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, pauseMs));
    }

    // 11. Control de Cuota con el Guardián de Meta Cloud API
    const quotaCheck = this.guardian.recordSentResponse({
      phoneNumber: this.officialPhone,
      category: 'service'
    });
    const isQuotaAllowed = quotaCheck.success && !quotaCheck.isBlocked;
    if (!isQuotaAllowed) {
      const notices = this.guardian.generateExhaustionNotices({ phoneNumber: this.officialPhone });
      return {
        allowed: false,
        status: 'QUOTA_EXCEEDED',
        reason: quotaCheck.reason || 'MONTHLY_QUOTA_EXCEEDED',
        notices,
        responseMessages: []
      };
    }

    // 12. Registrar Mensaje Saliente en DB
    await this.db.recordMessage({
      conversation_id: conv.id,
      sender: 'bot',
      body: outgoingText
    });

    // 12.5 Dey (Etapa 6): reporte diario en log — conversaciones iniciadas, presentaciones, cierres/registros, escaladas, agendadas, cerradas por «no»
    const hoyDey = new Date().toISOString().slice(0, 10);
    this.dailyStats[hoyDey] = this.dailyStats[hoyDey] || { iniciadas: 0, presentaciones: 0, registros: 0, escaladas: 0, agendadas: 0, cerradas_no: 0 };
    const statsDey = this.dailyStats[hoyDey];
    if (etapaPrevia === 'INIT') statsDey.iniciadas += 1;
    if (cogResult.convContext && cogResult.convContext.stage === 'PRESENTADO') statsDey.presentaciones += 1;
    if (cogResult.convContext && cogResult.convContext.registroLinkSent) statsDey.registros += 1;
    if (cogResult.escalar) statsDey.escaladas += 1;
    if (cogResult.agendado) statsDey.agendadas += 1;
    if (cogResult.closedNo) statsDey.cerradas_no += 1;
    // eslint-disable-next-line no-console
    console.log(`[REPORTE-DIARIO-DEY] ${hoyDey} | iniciadas: ${statsDey.iniciadas} | presentaciones: ${statsDey.presentaciones} | registros: ${statsDey.registros} | escaladas: ${statsDey.escaladas} | agendadas: ${statsDey.agendadas} | cerradas_no: ${statsDey.cerradas_no}`);

    return {
      allowed: true,
      status: cogResult.escalar ? 'ESCALATED' : (cogResult.closedNo ? 'CLOSED_NO' : (cogResult.agendado ? 'BOOKED' : 'ACTIVE')),
      responseMessages: outgoingMessages,
      cognitiveResult: cogResult,
      pricePauseAppliedMs: pauseMs,
      personStatus: cogResult.estado_persona,
      governance: cogResult.governance,
      escalationNotification,
      appointment: appointmentInfo,
      lead: await this.db.getLead(lead.id),
      quotaAlert: quotaCheck.alert
    };
  }
}

module.exports = {
  ImmunotecOrchestrator
};
