/**
 * source/guardian/quota-guardian.js
 * 
 * GUARDIÁN DE CUOTA PARA WHATSAPP BUSINESS CLOUD API
 * 
 * Funcionalidad:
 * 1. Contador persistente de respuestas de servicio por número de WhatsApp y mes calendario.
 * 2. Validador determinístico: límite estricto de 1.000 mensajes de servicio gratuitos al mes.
 * 3. Supervisor de alertas preventivas en 800 (80%), 950 (95%) y 1.000 (100%).
 * 4. Avisos automáticos estructurados para Nestor (soporte) y el Propietario del negocio al agotarse la cuota.
 * 5. Bloqueo estricto de campañas de marketing durante la prueba (cobro desde mensaje 1 en Meta).
 * 6. Reinicio automático de cuota el día 1 de cada mes calendario.
 * 7. Soporte para reanudación con autorización expresa (override manual).
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_STORE_PATH = path.join(__dirname, 'quota-store.json');
const DEFAULT_MONTHLY_LIMIT = 1000;
const DEFAULT_THRESHOLDS = [800, 950, 1000];

class QuotaGuardian {
  /**
   * @param {Object} options
   * @param {string} [options.storePath] Ruta al archivo JSON persistente
   * @param {number} [options.monthlyLimit] Límite mensual de mensajes (def: 1000)
   * @param {number[]} [options.thresholds] Umbrales de alerta (def: [800, 950, 1000])
   * @param {boolean} [options.allowMarketing] Permitir campañas de marketing (def: false)
   */
  constructor(options = {}) {
    this.storePath = options.storePath || DEFAULT_STORE_PATH;
    this.monthlyLimit = options.monthlyLimit || DEFAULT_MONTHLY_LIMIT;
    this.thresholds = options.thresholds || DEFAULT_THRESHOLDS;
    this.allowMarketing = options.allowMarketing || false; // Estrictamente false en prueba
    this.logs = [];

    this._ensureStoreExists();
  }

  /**
   * Asegura que el archivo de persistencia exista y tenga formato válido
   * @private
   */
  _ensureStoreExists() {
    const dir = path.dirname(this.storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (!fs.existsSync(this.storePath)) {
      const initialData = {
        _meta: {
          description: 'Registro local de cuotas WhatsApp Meta Cloud API',
          updatedAt: new Date().toISOString(),
          version: '1.0.0'
        },
        tenants: {}
      };
      fs.writeFileSync(this.storePath, JSON.stringify(initialData, null, 2), 'utf8');
    }
  }

  /**
   * Carga los datos del archivo JSON
   * @private
   */
  _loadData() {
    try {
      this._ensureStoreExists();
      const raw = fs.readFileSync(this.storePath, 'utf8');
      return JSON.parse(raw);
    } catch (err) {
      this._log('ERROR', `Fallo al leer store JSON (${this.storePath}): ${err.message}`);
      return { _meta: { version: '1.0.0' }, tenants: {} };
    }
  }

  /**
   * Guarda los datos en el archivo JSON de forma segura y atómica
   * @private
   */
  _saveData(data) {
    try {
      data._meta = data._meta || {};
      data._meta.updatedAt = new Date().toISOString();
      const tempPath = `${this.storePath}.tmp_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tempPath, this.storePath);
      return true;
    } catch (err) {
      this._log('ERROR', `Fallo al guardar store JSON: ${err.message}`);
      throw new Error(`[QUOTA_GUARDIAN] Error de persistencia: ${err.message}`);
    }
  }

  /**
   * Devuelve la clave de período en formato YYYY-MM
   * @param {Date|string} [date]
   * @returns {string} Ej: '2026-11'
   */
  getPeriodKey(date = new Date()) {
    const d = (date instanceof Date) ? date : new Date(date);
    if (isNaN(d.getTime())) {
      throw new Error(`[QUOTA_GUARDIAN] Fecha inválida provista: ${date}`);
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  /**
   * Normaliza el identificador del teléfono/canal de WhatsApp
   * @param {string|number} phoneNumber
   * @returns {string}
   */
  normalizePhoneNumber(phoneNumber) {
    if (!phoneNumber) {
      throw new Error('[QUOTA_GUARDIAN] El identificador de número de WhatsApp es requerido.');
    }
    return String(phoneNumber).replace(/[^0-9a-zA-Z_-]/g, '');
  }

  /**
   * Obtiene o inicializa la estructura de cuota para un número y mes específico
   * @param {string} phoneNumber
   * @param {string} [period] Formato YYYY-MM
   * @returns {Object}
   */
  getQuotaRecord(phoneNumber, period = this.getPeriodKey()) {
    const cleanPhone = this.normalizePhoneNumber(phoneNumber);
    const data = this._loadData();

    if (!data.tenants[cleanPhone]) {
      data.tenants[cleanPhone] = {};
    }

    if (!data.tenants[cleanPhone][period]) {
      // Reinicio automático en el día 1 de cada nuevo mes
      data.tenants[cleanPhone][period] = {
        period,
        phoneNumber: cleanPhone,
        serviceResponsesCount: 0,
        marketingBlockedCount: 0,
        limit: this.monthlyLimit,
        isBlocked: false,
        blockedAt: null,
        alertsTriggered: [],
        lastSentAt: null,
        authorizedOverride: {
          active: false,
          authorizedBy: null,
          authorizedAt: null,
          reason: null
        }
      };
      this._saveData(data);
    }

    return data.tenants[cleanPhone][period];
  }

  /**
   * 2. VALIDADOR: Verifica antes de enviar si la respuesta está permitida
   * @param {Object} params
   * @param {string} params.phoneNumber Número de WhatsApp o phone_number_id
   * @param {string} [params.category='service'] 'service' | 'marketing'
   * @param {Date|string} [params.date] Fecha para determinar el mes calendario
   * @returns {Object} { allowed: boolean, reason: string, currentCount: number, remaining: number, isBlocked: boolean }
   */
  canSendResponse(params = {}) {
    const { phoneNumber, category = 'service', date = new Date() } = params;
    const period = this.getPeriodKey(date);
    const record = this.getQuotaRecord(phoneNumber, period);

    // Regla 5: Bloqueo inquebrantable de mensajes de marketing durante la prueba
    if (category.toLowerCase() === 'marketing' && !this.allowMarketing) {
      this._log('SECURITY_ALERT', `Intento de campaña de marketing denegado para ${phoneNumber} en período ${period}`);
      return {
        allowed: false,
        reason: 'MARKETING_MESSAGES_PROHIBITED_IN_TRIAL',
        details: 'Las campañas de marketing se cobran desde el primer mensaje en Meta. Prohibidas durante la prueba de cuota gratuita.',
        currentCount: record.serviceResponsesCount,
        remaining: Math.max(0, this.monthlyLimit - record.serviceResponsesCount),
        isBlocked: record.isBlocked,
        period
      };
    }

    // Si tiene autorización expresa (override), se permite continuar
    if (record.authorizedOverride && record.authorizedOverride.active) {
      return {
        allowed: true,
        reason: 'AUTHORIZED_OVERRIDE',
        details: `Envío permitido bajo autorización expresa de ${record.authorizedOverride.authorizedBy}`,
        currentCount: record.serviceResponsesCount,
        remaining: 0,
        isBlocked: false,
        period,
        override: record.authorizedOverride
      };
    }

    // Regla 2: Si llegó a 1.000, NO envía la respuesta
    if (record.serviceResponsesCount >= this.monthlyLimit || record.isBlocked) {
      return {
        allowed: false,
        reason: 'QUOTA_EXCEEDED',
        details: `Se ha alcanzado la cuota mensual máxima de ${this.monthlyLimit} mensajes de servicio gratuitos para ${period}.`,
        currentCount: record.serviceResponsesCount,
        remaining: 0,
        isBlocked: true,
        period
      };
    }

    // Envío permitido dentro de cuota
    return {
      allowed: true,
      reason: 'WITHIN_QUOTA',
      details: 'Cuota mensual disponible.',
      currentCount: record.serviceResponsesCount,
      remaining: this.monthlyLimit - record.serviceResponsesCount,
      isBlocked: false,
      period
    };
  }

  /**
   * 1 y 3. SUPERVISOR Y CONTADOR: Registra una respuesta enviada, incrementa el contador
   * y emite alertas en los hitos 800, 950 y 1.000.
   * 
   * @param {Object} params
   * @param {string} params.phoneNumber Número de WhatsApp
   * @param {string} [params.category='service']
   * @param {Date|string} [params.date]
   * @param {string} [params.ownerName] Nombre del dueño para los avisos
   * @returns {Object}
   */
  recordSentResponse(params = {}) {
    const { phoneNumber, category = 'service', date = new Date(), ownerName = 'Dueño del Negocio' } = params;
    const cleanPhone = this.normalizePhoneNumber(phoneNumber);
    const period = this.getPeriodKey(date);

    // Comprobar validador
    const check = this.canSendResponse({ phoneNumber: cleanPhone, category, date });
    if (!check.allowed) {
      if (category.toLowerCase() === 'marketing') {
        const data = this._loadData();
        data.tenants[cleanPhone][period].marketingBlockedCount += 1;
        this._saveData(data);
      }
      return {
        success: false,
        blocked: true,
        reason: check.reason,
        details: check.details,
        currentCount: check.currentCount,
        remaining: check.remaining,
        notices: null
      };
    }

    const data = this._loadData();
    const rec = data.tenants[cleanPhone][period];

    // Incrementar contador
    rec.serviceResponsesCount += 1;
    rec.lastSentAt = (date instanceof Date ? date : new Date(date)).toISOString();

    const currentCount = rec.serviceResponsesCount;
    let newAlert = null;
    let notices = null;

    // 3. SUPERVISOR: Detectar umbrales 800, 950 y 1.000
    for (const threshold of this.thresholds) {
      if (currentCount >= threshold && !rec.alertsTriggered.includes(threshold)) {
        rec.alertsTriggered.push(threshold);
        newAlert = {
          threshold,
          percentage: Math.round((threshold / this.monthlyLimit) * 100),
          level: threshold === 1000 ? 'EXHAUSTED' : (threshold === 950 ? 'CRITICAL' : 'WARNING'),
          currentCount,
          monthlyLimit: this.monthlyLimit,
          period
        };

        this._log(
          newAlert.level,
          `[GUARDIÁN CUOTA] Alerta ${newAlert.percentage}%: Se alcanzaron ${threshold} mensajes en el mes ${period} para WhatsApp ${cleanPhone}`
        );
      }
    }

    // 4. AVISO: Al llegar a 1.000, detener respuestas y generar avisos para Nestor y el Dueño
    if (currentCount >= this.monthlyLimit && !rec.authorizedOverride.active) {
      rec.isBlocked = true;
      rec.blockedAt = rec.lastSentAt;

      notices = this.generateExhaustionNotices({
        phoneNumber: cleanPhone,
        period,
        ownerName,
        currentCount
      });

      this._log(
        'QUOTA_EXHAUSTED',
        `[GUARDIÁN CUOTA] CUOTA AGOTADA (${currentCount}/${this.monthlyLimit}). Respuestas automáticas detenidas para ${cleanPhone}. Avisos generados para Nestor y el Dueño.`
      );
    }

    this._saveData(data);

    return {
      success: true,
      currentCount,
      remaining: Math.max(0, this.monthlyLimit - currentCount),
      isBlocked: rec.isBlocked,
      alertTriggered: newAlert,
      notices,
      period
    };
  }

  /**
   * 4. AVISO: Genera los textos oficiales de aviso para Nestor y para el Dueño
   * @param {Object} params
   * @returns {Object} { noticeForNestor: string, noticeForOwner: string }
   */
  generateExhaustionNotices(params = {}) {
    const { phoneNumber, period, ownerName = 'Propietario', currentCount = this.monthlyLimit } = params;

    const noticeForNestor = 
      `🚨 [ALERTA DE GUARDIÁN DE CUOTA - NESTOR]\n` +
      `Se ha agotado la cuota mensual gratuita de servicio para el bot de WhatsApp.\n` +
      `• Número WhatsApp: +${phoneNumber}\n` +
      `• Período: ${period}\n` +
      `• Mensajes enviados: ${currentCount} / ${this.monthlyLimit}\n` +
      `• Estado: RESPUESTAS AUTOMÁTICAS DETENIDAS (Protección de cobro Meta activa).\n` +
      `• Acción requerida: El bot no enviará más mensajes automáticos hasta el día 1 del próximo mes ` +
      `o hasta que autorices expresamente una ampliación mediante authorizeOverride().`;

    const noticeForOwner = 
      `📢 [AVISO IMPORTANTE DE SERVICIO - WHATSAPP BOT]\n` +
      `Estimado(a) ${ownerName}:\n` +
      `Le informamos que su asistente virtual de WhatsApp ha alcanzado el límite de ` +
      `1.000 respuestas de servicio gratuitas incluidas en su cuota del mes (${period}).\n` +
      `Por seguridad y para proteger su negocio de costos imprevistos de Meta, las respuestas automáticas ` +
      `se han pausado preventivamente. Sus mensajes de clientes siguen registrándose en el sistema.\n` +
      `• Reactivación automática: El día 1 del próximo mes sin costo alguno.\n` +
      `• Reanudación inmediata anticipada: Comuníquese con Nestor para autorizar una ampliación de cuota.`;

    return {
      noticeForNestor,
      noticeForOwner,
      generatedAt: new Date().toISOString(),
      phoneNumber,
      period
    };
  }

  /**
   * Permite reanudar el servicio mediante autorización expresa
   * @param {Object} params
   * @param {string} params.phoneNumber
   * @param {string} params.authorizedBy 'Nestor' | 'Dueño'
   * @param {string} params.reason Motivo de la autorización
   * @param {string} [params.period]
   */
  authorizeOverride(params = {}) {
    const { phoneNumber, authorizedBy, reason, period = this.getPeriodKey() } = params;
    if (!authorizedBy) {
      throw new Error('[QUOTA_GUARDIAN] Se requiere especificar authorizedBy (ej: Nestor o Dueño).');
    }
    const cleanPhone = this.normalizePhoneNumber(phoneNumber);
    const data = this._loadData();
    const rec = data.tenants[cleanPhone]?.[period] || this.getQuotaRecord(cleanPhone, period);

    rec.authorizedOverride = {
      active: true,
      authorizedBy,
      authorizedAt: new Date().toISOString(),
      reason: reason || 'Autorización expresa de sobregiro o ampliación'
    };
    rec.isBlocked = false;

    this._saveData(data);
    this._log('OVERRIDE_GRANTED', `Autorización expresa otorgada por ${authorizedBy} para ${cleanPhone} en ${period}. Motivo: ${reason}`);

    return {
      success: true,
      phoneNumber: cleanPhone,
      period,
      override: rec.authorizedOverride
    };
  }

  /**
   * Revoca una autorización de sobregiro
   */
  revokeOverride(params = {}) {
    const { phoneNumber, period = this.getPeriodKey() } = params;
    const cleanPhone = this.normalizePhoneNumber(phoneNumber);
    const data = this._loadData();
    if (data.tenants[cleanPhone]?.[period]) {
      const rec = data.tenants[cleanPhone][period];
      rec.authorizedOverride = { active: false, authorizedBy: null, authorizedAt: null, reason: null };
      if (rec.serviceResponsesCount >= this.monthlyLimit) {
        rec.isBlocked = true;
      }
      this._saveData(data);
      this._log('OVERRIDE_REVOKED', `Autorización revocada para ${cleanPhone} en ${period}`);
    }
    return { success: true };
  }

  /**
   * 5. Reinicia manualmente la cuota de un mes (o para propósitos de prueba / inicio de mes)
   * @param {string} phoneNumber
   * @param {string} [period]
   */
  resetMonthlyQuota(phoneNumber, period = this.getPeriodKey()) {
    const cleanPhone = this.normalizePhoneNumber(phoneNumber);
    const data = this._loadData();
    if (!data.tenants[cleanPhone]) {
      data.tenants[cleanPhone] = {};
    }

    data.tenants[cleanPhone][period] = {
      period,
      phoneNumber: cleanPhone,
      serviceResponsesCount: 0,
      marketingBlockedCount: 0,
      limit: this.monthlyLimit,
      isBlocked: false,
      blockedAt: null,
      alertsTriggered: [],
      lastSentAt: null,
      authorizedOverride: {
        active: false,
        authorizedBy: null,
        authorizedAt: null,
        reason: null
      }
    };

    this._saveData(data);
    this._log('QUOTA_RESET', `Cuota reiniciada a 0 para ${cleanPhone} en período ${period}`);
    return data.tenants[cleanPhone][period];
  }

  /**
   * Envoltorio determinístico para proteger y enviar respuestas
   * Valida antes de enviar, ejecuta la función de envío sólo si está permitido,
   * y registra en el supervisor.
   * 
   * @param {Object} params
   * @param {string} params.phoneNumber
   * @param {string} [params.category='service']
   * @param {string|Object} params.message Mensaje a enviar
   * @param {Function} params.sendFn Función asíncrona que hace el envío real (si procede)
   * @param {Date|string} [params.date]
   * @param {string} [params.ownerName]
   */
  async guardAndSend(params = {}) {
    const { phoneNumber, category = 'service', message, sendFn, date = new Date(), ownerName } = params;

    // 1. Validar cuota antes de ejecutar envío
    const validation = this.canSendResponse({ phoneNumber, category, date });
    if (!validation.allowed) {
      this._log('SEND_PREVENTED', `Envío cancelado para ${phoneNumber}: ${validation.reason}`);
      return {
        sent: false,
        blocked: true,
        reason: validation.reason,
        details: validation.details,
        currentCount: validation.currentCount,
        remaining: validation.remaining
      };
    }

    // 2. Ejecutar envío (si se proveyó sendFn)
    let sendResult = null;
    if (typeof sendFn === 'function') {
      sendResult = await sendFn(message);
    }

    // 3. Registrar en supervisor
    const supervisor = this.recordSentResponse({
      phoneNumber,
      category,
      date,
      ownerName
    });

    return {
      sent: true,
      blocked: false,
      sendResult,
      quotaStatus: supervisor
    };
  }

  /**
   * Registro de logs interno del supervisor
   * @private
   */
  _log(level, message) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message
    };
    this.logs.push(entry);
    // Log determinístico a consola
    if (process.env.NODE_ENV !== 'test-quiet') {
      console.log(`[QUOTA_GUARDIAN:${level}] ${message}`);
    }
  }

  /**
   * Retorna los logs del supervisor
   */
  getLogs() {
    return [...this.logs];
  }

  /**
   * Limpia el store para tests
   */
  clearStore() {
    if (fs.existsSync(this.storePath)) {
      fs.unlinkSync(this.storePath);
    }
    this._ensureStoreExists();
  }
}

module.exports = {
  QuotaGuardian,
  DEFAULT_MONTHLY_LIMIT,
  DEFAULT_THRESHOLDS
};
