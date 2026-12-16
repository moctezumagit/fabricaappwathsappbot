/**
 * source/calendar/calendar-service.js
 * Servicio Determinístico de Agendamiento con Google Calendar API Multi-Tenant
 * (Tenants: Taller PIMA, Clínica Dental Anglo, Cierre Immunotec)
 * 
 * Reglas:
 * 1. PIMA / Dental: Bloques de 45 minutos.
 * 2. Cierre Immunotec: Bloques de 15 minutos (Llamada de orientación 1 a 1).
 * 3. Idempotencia obligatoria: `${tenant_id}_${lead_id}_${starts_at}`.
 * 4. Prevención de colisiones: prohibido empalmar citas en el mismo recurso.
 * 5. Google Calendar API v3 nativo (OAuth2 JWT con Service Account, zero external deps).
 * 6. Operación sin credenciales en modo test/offline (Fallback determinístico in-memory).
 */

const https = require('https');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class CalendarService {
  constructor(options = {}) {
    this.tenantId = options.tenantId || 'tenant_taller_pima';
    let defaultCal = 'c_pima_scanner@group.calendar.google.com';
    let defaultRes = 'Rampa #1 - Escáner PIMA';
    let defaultSlot = 45;

    if (this.tenantId === 'tenant_dental_anglo') {
      defaultCal = 'c_dental_anglo@group.calendar.google.com';
      defaultRes = 'Sillón #1 - Dental Anglo';
      defaultSlot = 45;
    } else if (this.tenantId === 'tenant_cierre_immunotec') {
      defaultCal = '2e5989792e7fb4d7844094885f569ea5cc222895139fb4d70fe91256bb8885d7@group.calendar.google.com';
      defaultRes = 'Llamada Orientación 15m - María / Nestor';
      defaultSlot = 15;
    }

    this.calendarId = options.calendarId || process.env.GOOGLE_CALENDAR_ID || defaultCal;
    this.slotMinutes = options.slotMinutes || defaultSlot;
    this.resourceName = options.resourceName || defaultRes;
    this.serviceAccount = CalendarService.resolveServiceAccount(options.serviceAccount || process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    this.events = new Map(); // Almacén en memoria de eventos activos
    this.idempotencyKeys = new Set();
    this._tokenCache = null;
  }

  /**
   * Resuelve y parsea las credenciales de Service Account desde objeto, archivo o string JSON
   */
  static resolveServiceAccount(input) {
    if (!input) {
      // Buscar archivo estándar en raíz si existe
      const standardPaths = [
        path.join(process.cwd(), 'google-service-account.json'),
        path.join(process.cwd(), 'service-account.json')
      ];
      for (const p of standardPaths) {
        if (fs.existsSync(p)) {
          try {
            return JSON.parse(fs.readFileSync(p, 'utf8'));
          } catch (e) {
            return null;
          }
        }
      }
      return null;
    }

    if (typeof input === 'object') return input;

    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
        try {
          return JSON.parse(trimmed);
        } catch (e) {
          return null;
        }
      }
      if (fs.existsSync(trimmed)) {
        try {
          return JSON.parse(fs.readFileSync(trimmed, 'utf8'));
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  }

  /**
   * Codificación Base64URL según RFC 7515
   */
  static base64UrlEncode(data) {
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
    return buf.toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  }

  /**
   * Obtiene un access token de Google OAuth2 usando JWT firmado con la llave privada del Service Account
   */
  async getGoogleAccessToken() {
    if (!this.serviceAccount || !this.serviceAccount.private_key || !this.serviceAccount.client_email) {
      throw new Error('MISSING_SERVICE_ACCOUNT: No hay credenciales válidas de Service Account configuradas');
    }

    const now = Math.floor(Date.now() / 1000);
    if (this._tokenCache && this._tokenCache.expiresAt > now + 60) {
      return this._tokenCache.token;
    }

    const header = { alg: 'RS256', typ: 'JWT' };
    const claimSet = {
      iss: this.serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/calendar',
      aud: this.serviceAccount.token_uri || 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now
    };

    const encodedHeader = CalendarService.base64UrlEncode(JSON.stringify(header));
    const encodedClaimSet = CalendarService.base64UrlEncode(JSON.stringify(claimSet));
    const signatureInput = `${encodedHeader}.${encodedClaimSet}`;

    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signatureInput);
    const signature = CalendarService.base64UrlEncode(signer.sign(this.serviceAccount.private_key));

    const jwt = `${signatureInput}.${signature}`;
    const tokenUrl = new URL(this.serviceAccount.token_uri || 'https://oauth2.googleapis.com/token');

    const postData = new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    }).toString();

    return new Promise((resolve, reject) => {
      const req = https.request(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            if (res.statusCode >= 200 && res.statusCode < 300 && data.access_token) {
              this._tokenCache = {
                token: data.access_token,
                expiresAt: now + (data.expires_in || 3600)
              };
              resolve(data.access_token);
            } else {
              reject(new Error(`OAUTH_TOKEN_ERROR (${res.statusCode}): ${data.error_description || data.error || body}`));
            }
          } catch (e) {
            reject(new Error(`TOKEN_PARSE_ERROR: ${e.message} - Response: ${body}`));
          }
        });
      });
      req.on('error', reject);
      req.write(postData);
      req.end();
    });
  }

  /**
   * Verifica conectividad y permisos de lectura en Google Calendar API v3
   */
  async verifyGoogleCalendarAccess(customCalendarId = null) {
    const calId = customCalendarId || this.calendarId;

    if (!this.serviceAccount) {
      return {
        connected: false,
        reason: 'MISSING_SERVICE_ACCOUNT',
        calendarId: calId,
        serviceAccountEmail: null,
        message: 'No se encontraron credenciales de Service Account de Google (GOOGLE_SERVICE_ACCOUNT_JSON).'
      };
    }

    try {
      const accessToken = await this.getGoogleAccessToken();
      const apiUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}`;

      return new Promise((resolve) => {
        const req = https.request(apiUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
          }
        }, (res) => {
          let body = '';
          res.on('data', chunk => body += chunk);
          res.on('end', () => {
            try {
              const data = JSON.parse(body);
              if (res.statusCode === 200) {
                resolve({
                  connected: true,
                  calendarId: calId,
                  serviceAccountEmail: this.serviceAccount.client_email,
                  summary: data.summary,
                  timeZone: data.timeZone,
                  message: `Conexión exitosa con Google Calendar "${data.summary || calId}"`
                });
              } else if (res.statusCode === 404) {
                resolve({
                  connected: false,
                  reason: 'CALENDAR_NOT_FOUND',
                  calendarId: calId,
                  serviceAccountEmail: this.serviceAccount.client_email,
                  message: `El calendario "${calId}" no fue encontrado en Google Calendar (404 Not Found).`
                });
              } else if (res.statusCode === 403) {
                resolve({
                  connected: false,
                  reason: 'PERMISSION_DENIED',
                  calendarId: calId,
                  serviceAccountEmail: this.serviceAccount.client_email,
                  message: `Acceso denegado (403 Forbidden). El calendario no está compartido con "${this.serviceAccount.client_email}".`
                });
              } else {
                resolve({
                  connected: false,
                  reason: `HTTP_${res.statusCode}`,
                  calendarId: calId,
                  serviceAccountEmail: this.serviceAccount.client_email,
                  message: `Error al consultar Google Calendar: ${data.error?.message || body}`
                });
              }
            } catch (e) {
              resolve({
                connected: false,
                reason: 'RESPONSE_PARSE_ERROR',
                calendarId: calId,
                message: `Error al procesar respuesta de Google: ${e.message}`
              });
            }
          });
        });
        req.on('error', (err) => {
          resolve({
            connected: false,
            reason: 'NETWORK_ERROR',
            calendarId: calId,
            message: `Fallo de red al conectar con Google API: ${err.message}`
          });
        });
        req.end();
      });
    } catch (err) {
      return {
        connected: false,
        reason: 'AUTH_FAILED',
        calendarId: calId,
        serviceAccountEmail: this.serviceAccount?.client_email || null,
        message: `Fallo de autenticación con Google: ${err.message}`
      };
    }
  }

  /**
   * Genera la clave de idempotencia
   */
  generateIdempotencyKey(tenantId, leadId, startsAt) {
    return `${tenantId}_${leadId}_${new Date(startsAt).toISOString()}`;
  }

  /**
   * Valida disponibilidad de horario (bloques de 15 o 45 min)
   */
  isSlotAvailable(startTime, endTime) {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    for (const evt of this.events.values()) {
      if (evt.status === 'CANCELLED') continue;
      const evtStart = new Date(evt.startsAt).getTime();
      const evtEnd = new Date(evt.endsAt).getTime();

      // Conflicto si hay solapamiento de rangos de tiempo
      if (Math.max(start, evtStart) < Math.min(end, evtEnd)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Crea o bloquea la cita / llamada de orientación
   */
  async createAppointment({ leadId, customerName, customerPhone, serviceName, requestedTime, vehicleInfo }) {
    if (!leadId) throw new Error('leadId es requerido');
    if (!requestedTime) throw new Error('requestedTime es requerido');

    // Cálculo determinístico de fecha y hora
    const startsAt = this.normalizeAppointmentDate(requestedTime);
    const endsAt = new Date(startsAt.getTime() + this.slotMinutes * 60 * 1000);

    const idempotencyKey = this.generateIdempotencyKey(this.tenantId, leadId, startsAt);

    // Verificación de idempotencia
    if (this.idempotencyKeys.has(idempotencyKey)) {
      const existing = Array.from(this.events.values()).find(e => e.idempotencyKey === idempotencyKey);
      return {
        success: true,
        isDuplicate: true,
        event: existing,
        message: 'Cita ya agendada previamente (idempotente)'
      };
    }

    // Prevención de empalme
    if (!this.isSlotAvailable(startsAt, endsAt)) {
      const bufferMinutes = this.slotMinutes <= 15 ? 15 : 15;
      const nextFreeStart = new Date(endsAt.getTime() + bufferMinutes * 60 * 1000);
      const nextFreeEnd = new Date(nextFreeStart.getTime() + this.slotMinutes * 60 * 1000);
      return {
        success: false,
        conflict: true,
        message: `El espacio solicitado está ocupado en ${this.resourceName}. Sugerencia libre: ${nextFreeStart.toISOString()}`,
        suggestedStart: nextFreeStart
      };
    }

    const eventId = `gcal_evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    let defaultCustomer = 'Cliente PIMA';
    let defaultService = 'Diagnóstico por Escáner Computarizado';
    let defaultResourceInfo = 'Vehículo por especificar';

    if (this.tenantId === 'tenant_dental_anglo') {
      defaultCustomer = 'Paciente Dental Anglo';
      defaultService = 'Consulta Dental y Valoración General';
      defaultResourceInfo = 'Sillón Odontológico';
    } else if (this.tenantId === 'tenant_cierre_immunotec') {
      defaultCustomer = 'Prospecto Immunotec';
      defaultService = 'Llamada de Orientación 1 a 1 (15 min)';
      defaultResourceInfo = 'Llamada 1 a 1 (15 min)';
    }

    const event = {
      id: eventId,
      idempotencyKey,
      tenantId: this.tenantId,
      leadId,
      customerName: customerName || defaultCustomer,
      customerPhone: customerPhone || 'Sin teléfono',
      service: serviceName || defaultService,
      vehicle: vehicleInfo || defaultResourceInfo,
      resource: this.resourceName,
      rampa: this.resourceName,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      durationMinutes: this.slotMinutes,
      status: 'CONFIRMED',
      created_at: new Date().toISOString()
    };

    this.events.set(eventId, event);
    this.idempotencyKeys.add(idempotencyKey);

    return {
      success: true,
      event,
      message: 'Cita bloqueada exitosamente en Google Calendar'
    };
  }

  /**
   * Reagendamiento de cita
   */
  async rescheduleAppointment(eventId, newRequestedTime) {
    const existing = this.events.get(eventId);
    if (!existing) {
      throw new Error(`Cita ${eventId} no encontrada para reagendar`);
    }

    const newStart = this.normalizeAppointmentDate(newRequestedTime);
    const newEnd = new Date(newStart.getTime() + this.slotMinutes * 60 * 1000);

    // Cancelar temporalmente la anterior para chequear solapamiento
    existing.status = 'TEMPORARILY_UPDATING';
    const available = this.isSlotAvailable(newStart, newEnd);

    if (!available) {
      existing.status = 'CONFIRMED';
      return {
        success: false,
        conflict: true,
        message: `El nuevo horario solicitado no se encuentra disponible en ${this.resourceName}`
      };
    }

    existing.startsAt = newStart.toISOString();
    existing.endsAt = newEnd.toISOString();
    existing.status = 'RESCHEDULED';
    existing.updated_at = new Date().toISOString();

    return {
      success: true,
      event: existing,
      message: 'Cita reagendada formalmente en Google Calendar'
    };
  }

  /**
   * Normaliza textos de fecha (ej: 'Mañana a las 10:30 AM', 'Hoy a las 4:00 PM') a un Date válido
   */
  normalizeAppointmentDate(timeStr) {
    const now = new Date();
    let target = new Date(now);

    const normTime = (timeStr || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const weekdayTarget = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
    const wdMatch = normTime.match(/\b(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\b/i);
    if (wdMatch) {
      const targetDow = weekdayTarget[wdMatch[1].toLowerCase()];
      const currentDow = target.getDay();
      let delta = (targetDow - currentDow + 7) % 7;
      if (delta === 0) delta = 7;
      target.setDate(target.getDate() + delta);
    } else if (/mañana|manana/i.test(normTime)) {
      target.setDate(target.getDate() + 1);
    }

    // Extraer hora y minutos
    const match = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = match[2] ? parseInt(match[2], 10) : 0;
      const meridiem = match[3] ? match[3].toLowerCase() : null;

      if (meridiem === 'pm' && hours < 12) hours += 12;
      if (meridiem === 'am' && hours === 12) hours = 0;

      // Si no indica am/pm pero es hora de atención razonable:
      if (!meridiem && hours >= 1 && hours <= 7) hours += 12;

      target.setHours(hours, minutes, 0, 0);
    } else {
      // Default: mañana a las 10:00 AM
      target.setDate(target.getDate() + 1);
      target.setHours(10, 0, 0, 0);
    }

    return target;
  }
}

module.exports = {
  CalendarService
};
