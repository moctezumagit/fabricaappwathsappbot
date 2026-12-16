/**
 * source/cierre/immunotec-cognitive.js
 * Protocolo Cognitivo de 6 Pasos, Scoring (0 a 100) y Técnicas de Cierre de Reels
 * Incorpora: T1, T2, T6, O1, O3, O5, Alfonso y Christian (A2, A3, A7, A9), Voss, DISC,
 * FinanzasPersonales90 (F1, F2, F3), Wip Marketing & IA (E1, E2, E3 sin formularios)
 * y Regla de Oro de los 7 Pecados Capitales.
 */

const {
  IMMUNOTEC_PROFILE,
  IMMUNOTEC_PRICES_NOV_2026,
  IMMUNOTEC_OBJECTION_PLAYBOOK,
  DISC_PROFILES,
  detectDiscProfile,
  VOSS_LABELS,
  SEVEN_SINS_GUIDELINES,
  LEAD_MAGNETS,
  REEL_TECHNIQUES,
  checkCompliance,
  getOfficialPrice
} = require('./immunotec-knowledge');

// --- Técnicas de Alex Dey (aplicación aprobada 4 dic 2026; el plan §7.3 manda siempre sobre Dey) ---
// Cierre por defecto: comprobación con beneficios SOLO de fuente oficial + doble alternativa.
// Vocabulario Dey en la presentación: «acuerdo» e «inversión mensual».
const DEY_CIERRE_IMMUNOCAL = `Registro oficial: https://immunotec.com/NESSALUD. Si te demuestro que es precursor del glutatión con respaldo científico oficial, ¿te gustaría revisar tu acuerdo y tu inversión mensual o platicar 15 minutos con María de Jesús Vera?`;
const DEY_CIERRE_GENERICO = `Registro oficial: https://immunotec.com/NESSALUD. Si te demuestro los beneficios oficiales del producto, ¿te gustaría revisar tu acuerdo y tu inversión mensual o platicar 15 minutos con María de Jesús Vera?`;

// Sanitizador de vocabulario de presentación (Dey). Reemplaza las palabras prohibidas en la
// presentación por el vocabulario Dey, REGISTRA la violación y devuelve el texto sanitizado.
// NUNCA lanza excepción (en producción tumbaría el turno). No se aplica a las escalaciones:
// ahí «costo de envío» es la tarifa de envío, no el precio del producto.
const DEY_VOCABULARIO_REEMPLAZOS = [
  { re: /\bcontrato\b/gi, reemplazo: 'acuerdo' },
  { re: /pago mensual/gi, reemplazo: 'inversión mensual' },
  { re: /\bfirmar\b/gi, reemplazo: 'acordar' },
  { re: /\benganche\b/gi, reemplazo: 'inversión inicial' },
  { re: /\btrato\b/gi, reemplazo: 'acuerdo' },
  { re: /\bcosto\b/gi, reemplazo: 'inversión' },
  { re: /\bcomprar\b/gi, reemplazo: 'adquirir' }
];
function sanitizarVocabularioDey(texto, ctx) {
  if (!texto) return texto;
  let limpio = texto;
  for (const { re, reemplazo } of DEY_VOCABULARIO_REEMPLAZOS) {
    const nuevo = limpio.replace(re, reemplazo);
    if (nuevo !== limpio) {
      if (ctx) {
        ctx.deyVocabViolations = ctx.deyVocabViolations || [];
        ctx.deyVocabViolations.push({ palabra: re.source, reemplazo });
      }
      // eslint-disable-next-line no-console
      console.warn(`[DEY-VOCAB] Palabra prohibida en presentación (${re.source}) -> «${reemplazo}»; texto sanitizado, sin excepción.`);
      limpio = nuevo;
    }
  }
  // «vender» no tiene un reemplazo seguro de una palabra en este contexto (la presentación no la usa); solo se registra.
  if (/\bvender\b/i.test(limpio)) {
    if (ctx) {
      ctx.deyVocabViolations = ctx.deyVocabViolations || [];
      ctx.deyVocabViolations.push({ palabra: 'vender', reemplazo: null });
    }
    // eslint-disable-next-line no-console
    console.warn('[DEY-VOCAB] Palabra prohibida en presentación (vender); se registra sin reemplazar (sin equivalente seguro).');
  }
  return limpio;
}

class ImmunotecCognitiveEngine {
  constructor(options = {}) {
    this.apiKey = options.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || null;
    this.modelName = options.modelName || 'gemini-3.8-flash';
  }

  /**
   * Ejecuta el protocolo cognitivo sobre el mensaje entrante
   */
  async processMessage({ messageText, history = [], contactName = null, currentLead = null, convContext = {} }) {
    const raw = (messageText || '').trim();
    const lower = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    return this._runDeterministicCognitiveProtocol(raw, lower, history, contactName, currentLead, convContext);
  }

  /**
   * Divide una respuesta en burbujas cortas (<= maxWords palabras y <= 1 pregunta '?')
   * para cumplir F1 y F2 en WhatsApp.
   * @private
   */
  _splitToShortBubbles(text, maxWords = 40) {
    if (!text) return [];
    const countWords = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
    const countQuestions = (s) => (s.match(/\?/g) || []).length;

    const rawParagraphs = text
      .split(/\n{2,}/)
      .map(p => p.trim())
      .filter(Boolean);

    const bubbles = [];
    for (const para of rawParagraphs) {
      if (countWords(para) <= maxWords && countQuestions(para) <= 1) {
        bubbles.push(para);
        continue;
      }

      // Dividir por oraciones (? o .) manteniendo el signo de puntuación
      const sentences = para
        .split(/(?<=[.?])\s+/)
        .map(s => s.trim())
        .filter(Boolean);

      let current = '';
      for (const sent of sentences) {
        if (!current) {
          current = sent;
        } else {
          const candidate = `${current} ${sent}`;
          if (countWords(candidate) <= maxWords && countQuestions(candidate) <= 1) {
            current = candidate;
          } else {
            bubbles.push(current);
            current = sent;
          }
        }
      }
      if (current) bubbles.push(current);
    }

    return bubbles;
  }

  /**
   * Resuelve precio unitario oficial y etiquetas para cálculo por cantidad (R34-FIX).
   * @private
   */
  _resolveProductUnitPricing(productKey) {
    const map = {
      xplora: { unitPrice: 7369, priceStr: '$7,369.00 MXN', nombre: 'Paquete de Inicio Xplora (Nuevo Consultor / Socio)', unitSingular: 'paquete', unitPlural: 'paquetes', isAutoenvio: false, vpPerUnit: 2000 },
      esenciales: { unitPrice: 2317.50, priceStr: '$2,317.50 MXN', nombre: 'Esenciales para Vivir Mejor (Autoenvío Cliente)', unitSingular: 'paquete', unitPlural: 'paquetes', isAutoenvio: true, vpPerUnit: 250 },
      // R45-FIX: set_activacion ELIMINADO (el Set de activación $1,780.49 era Buen Fin 1-30 nov 2026, vencido); registro cita Xplora $7,369 como opción de inicio.
      experiencia: { unitPrice: 24428.50, priceStr: '$24,428.50 MXN', nombre: 'Paquete de Inicio Experiencia Completa', unitSingular: 'paquete', unitPlural: 'paquetes', isAutoenvio: false, vpPerUnit: 5000 },
      autoenvio: { unitPrice: 1386.75, priceStr: '$1,386.75 MXN', nombre: 'Immunocal Regular (Autoenvío)', unitSingular: 'caja', unitPlural: 'cajas', isAutoenvio: true, vpPerUnit: 180 },
      consultor: { unitPrice: 1294.30, priceStr: '$1,294.30 MXN', nombre: 'Immunocal Regular (Consultor)', unitSingular: 'caja', unitPlural: 'cajas', isAutoenvio: false, vpPerUnit: 180 },
      publico: { unitPrice: 1849, priceStr: '$1,849.00 MXN', nombre: 'Immunocal Regular (precio público)', unitSingular: 'caja', unitPlural: 'cajas', isAutoenvio: false, vpPerUnit: 180 },
      immunocal: { unitPrice: 1849, priceStr: '$1,849.00 MXN', nombre: 'Immunocal Regular (precio público)', unitSingular: 'caja', unitPlural: 'cajas', isAutoenvio: false, vpPerUnit: 180 }
    };
    return map[productKey] || map.publico;
  }

  /**
   * Formatea monto en MXN con 2 decimales y lo registra en extraAllowedAmounts.
   * @private
   */
  _formatAndAllowAmount(amount, extraAllowedAmounts) {
    const rounded = Number(amount.toFixed(2));
    if (Array.isArray(extraAllowedAmounts)) {
      extraAllowedAmounts.push(rounded.toFixed(2), String(rounded));
    }
    return rounded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /**
   * Guard de precios por lista blanca (E3):
   * El bot SOLO puede citar precios oficiales nov 2026:
   * Immunocal $1,849.00 / $1,294.30 / $1,386.75 (180 VP), Xplora $7,369.00 (2,000 VP),
   * Esenciales $2,317.50 (250 VP), Experiencia Completa $24,428.50 consultor / $36,301.04 público (5,000 VP).
   * Set de activación $1,780.49 ELIMINADO (Buen Fin 1-30 nov 2026, vencido — R45).
   * Cualquier otro monto o VP no autorizado (excepto termostato del prospecto) se reemplaza.
   * @private
   */
  _enforcePriceWhitelistGuard(text, thermostat = null, extraAllowedAmounts = [], extraAllowedVPs = []) {
    if (!text) return text;
    const allowedAmounts = new Set(['1849', '1849.00', '1294.30', '1386.75', '7369', '7369.00', '2317.50', '24428.50', '36301.04']);
    for (const amt of extraAllowedAmounts || []) {
      if (amt !== null && amt !== undefined) {
        allowedAmounts.add(String(amt).replace(/,/g, ''));
      }
    }
    const allowedVPs = new Set(['180', '250', '400', '2000', '5000']);
    for (const vp of extraAllowedVPs || []) {
      if (vp !== null && vp !== undefined) {
        allowedVPs.add(String(vp).replace(/,/g, ''));
      }
    }
    if (thermostat) {
      const m = String(thermostat).match(/[\d,]+(?:\.\d{1,2})?/);
      if (m) allowedAmounts.add(m[0].replace(/,/g, ''));
    }

    let guarded = text.replace(/\$\s*([\d,]+(?:\.\d{1,2})?)/g, (full, numStr) => {
      const normalized = numStr.replace(/,/g, '');
      if (allowedAmounts.has(normalized)) return full;
      return '[monto por confirmar con Nestor]';
    });

    guarded = guarded.replace(/\b(\d[\d,]*)\s*(VVP|VPV|VP)\b/gi, (full, numStr, unit) => {
      const normalized = numStr.replace(/,/g, '');
      const upperUnit = unit.toUpperCase();
      if (upperUnit === 'VP' && allowedVPs.has(normalized)) {
        return full;
      }
      return '[VP por confirmar con Nestor]';
    });

    return guarded;
  }

  /**
   * Espejo emocional por DISC (Parte K1.4):
   * Adapta el ritmo y tono al perfil DISC sin imitar nunca el enojo ni la prisa.
   * D: corto y directo | I: cálido | S: pausado y cercano | C: ordenado y con datos
   * @private
   */
  _applyDiscEmotionalMirror(text, disc, isEscalation = false, isClosedNo = false, lang = 'es') {
    if (!text || !disc || isEscalation || isClosedNo || lang === 'en') {
      return {
        text,
        mirror: { code: disc ? disc.code : 'S', style: 'neutral_calm', applied: false }
      };
    }

    const code = disc.code || 'S';
    let mirrored = text;
    let style = 'pausado_y_cercano';

    if (code === 'D') {
      style = 'corto_y_directo';
      // Evitar rodeos innecesarios al inicio si ya hay contenido sustancial
      mirrored = mirrored.replace(/^Totalmente válido, es una decisión importante\.\s*/i, '');
    } else if (code === 'I') {
      style = 'calido_y_entusiasta';
      if (!/(¡|me alegra|excelente|con gusto)/i.test(mirrored)) {
        mirrored = `¡Con mucho gusto! ${mirrored}`;
      }
    } else if (code === 'C') {
      style = 'ordenado_y_con_datos';
    } else {
      style = 'pausado_y_cercano';
      if (!/(calma|paso a paso|confianza|entiendo)/i.test(mirrored)) {
        const lastPara = mirrored.split(/\n{2,}/).pop() || '';
        const lastWords = lastPara.trim().split(/\s+/).length;
        if (lastWords + 7 <= 40) {
          mirrored = `${mirrored}\n\nVamos paso a paso y sin presiones.`;
        }
      }
    }

    return {
      text: mirrored,
      mirror: { code, style, applied: true }
    };
  }

  /**
   * Extrae día, hora y calificador AM/PM conservando el calificador guardado en contexto
   * @private
   */
  _parseCallSlot(text, ctx = {}) {
    const norm = (text || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const hasExplicitAm = /(\bam\b|(?:de|por|en)\s+la\s+manana)/i.test(norm);
    const hasExplicitPm = /(\bpm\b|(?:de|por|en)\s+la\s+(?:tarde|noche))/i.test(norm);
    const normForDay = norm.replace(/(?:de|por|en)\s+la\s+manana/g, '');

    const weekdayMap = {
      lunes: 'el lunes',
      martes: 'el martes',
      miercoles: 'el miércoles',
      jueves: 'el jueves',
      viernes: 'el viernes',
      sabado: 'el sábado',
      domingo: 'el domingo'
    };
    const wdMatch = normForDay.match(/\b(?:el\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/i);

    let day = ctx.requestedCallDay || 'Mañana';
    if (wdMatch) day = weekdayMap[wdMatch[1].toLowerCase()];
    else if (/\bhoy\b/i.test(normForDay)) day = 'Hoy';
    else if (/\bmanana\b/i.test(normForDay)) day = 'Mañana';
    else if (!ctx.requestedCallDay && hasExplicitPm) day = 'Hoy';

    const hourMatch = norm.match(/(?:a\s+las\s+)?(\d{1,2}(?::\d{2})?)\s*(am|pm)?/i);
    const hasExplicitHour = Boolean(hourMatch && /(a\s+las\s+\d|\d\s*(?:am|pm)|(?:de|por|en)\s+la\s+(?:noche|tarde|manana))/i.test(norm));

    if (!hasExplicitHour) {
      return {
        hasExplicitHour: false,
        hasExplicitAm,
        hasExplicitPm,
        day: ctx.requestedCallDay || null,
        hour: ctx.requestedCallHour || null,
        ampm: ctx.requestedCallAmPm || null,
        slot: ctx.requestedCallSlot || null
      };
    }

    let h = hourMatch[1];
    let ampm = hourMatch[2] ? hourMatch[2].toUpperCase() : '';
    if (!ampm) {
      const num = parseInt(h.split(':')[0], 10);
      if (hasExplicitAm) {
        ampm = 'AM';
      } else if (hasExplicitPm) {
        ampm = 'PM';
      } else if (ctx.requestedCallAmPm) {
        ampm = ctx.requestedCallAmPm;
      } else {
        ampm = (num >= 12) ? 'PM' : ((num >= 7 && num <= 11) ? 'AM' : 'PM');
      }
    }
    if (!h.includes(':')) h = `${h}:00`;
    return {
      hasExplicitHour: true,
      hasExplicitAm,
      hasExplicitPm,
      day,
      hour: h,
      ampm,
      slot: `${day} a las ${h} ${ampm}`
    };
  }

  /**
   * Motor determinístico local de alta fidelidad basado en el Playbook oficial y técnicas de reels
   * @private
   */
  _runDeterministicCognitiveProtocol(raw, lower, history, contactName, currentLead, convContext = {}) {
    const sanitizePublicName = (name) => {
      if (!name) return null;
      const cleaned = String(name).replace(/^P\d{1,2}\s+/i, '').trim();
      if (!cleaned || /^P\d{1,2}$/i.test(cleaned)) return null;
      return cleaned;
    };
    const compliance = checkCompliance(raw);

    // Inicializar o clonar contexto de conversación
    const ctx = Object.assign({
      stage: 'INIT',
      personStatus: 'RECIEN_LLEGADO',
      identityDisclosed: false,
      diagnosticCompleted: false,
      priceDisclosed: false,
      answeredObjections: [],
      objectionLoopCount: 0,
      lastObjection: null,
      awaitingPartnerDecision: false,
      awaitingThinkDecision: false,
      awaitingThinkDate: false,
      awaitingCompareDecision: false,
      thermostat: null,
      fatiga: null,
      e3YesCount: 0,
      discProfile: null,
      piramideCount: 0,
      businessCtx: false,
      qualified: null,
      closedNo: false,
      productInterest: null,
      knownImmunotec: null,
      complementoOrPrincipal: null,
      registroLinkSent: false,
      twoPeopleMode: false,
      twoPeopleStep: 0,
      qualStep: 0,
      uninterpretableCount: 0,
      lastQuestion: null,
      bookedSlot: 'Mañana a las 11:00 AM',
      requestedCallSlot: null,
      requestedCallDay: null,
      requestedCallHour: null,
      requestedCallAmPm: null,
      immediateCallRequests: 0,
      scaleAsked: 0,
      presentedNextStepAsked: false,
      lang: 'es',
      chatGivenName: null,
      lastBotMessage: null,
      requestedProduct: null,
      requestedQty: null,
      requestedQtySource: null,
      // R73-FIX-C (E1074): última cantidad de cajas de Immunocal fijada (>=2),
      // con su origen implícito (público/consultor/autoenvío). Esenciales,
      // Xplora y Experiencia NO la sobrescriben: «¿Y en autoenvío?» tras
      // preguntar por otro producto sigue dando el total de esas cajas.
      lastImmunocalQty: null,
      // R74-FIX-E (E1094/E1095): últimos meses de MSI preguntados (>=2).
      // La rama MSI no guardaba los meses, así que «¿Y en autoenvío?» tras
      // «¿lo puedo pagar a N meses?» caía en E153 (unitario). 1 mes = 1 caja
      // en autoenvío: el total por N meses es N × $1,386.75 (N × 180 VP).
      lastMsiMonths: null,
      boxSachetDisclosed: false
    }, convContext);

    // Conservar día, hora y calificador AM/PM pedido por el prospecto en cualquier turno
    const parsedCall = this._parseCallSlot(raw, ctx);
    if (parsedCall.hasExplicitHour) {
      ctx.requestedCallDay = parsedCall.day;
      ctx.requestedCallHour = parsedCall.hour;
      ctx.requestedCallAmPm = parsedCall.ampm;
      ctx.requestedCallSlot = parsedCall.slot;
    } else {
      if (parsedCall.hasExplicitAm) ctx.requestedCallAmPm = 'AM';
      else if (parsedCall.hasExplicitPm) ctx.requestedCallAmPm = 'PM';
    }

    const nameMatch = raw.match(/(?:me\s+llamo|mi\s+nombre\s+es)\s+([A-ZÁÉÍÓÚÑa-záéíóúñ]{2,20})/i);
    if (nameMatch) {
      const candidate = nameMatch[1].trim();
      if (!/^(consultor|consultora|enfermera|maestra|socio|socia|nuevo|nueva|cliente|clienta|prospecto)$/i.test(candidate)) {
        ctx.chatGivenName = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
    const effectiveName = ctx.chatGivenName || sanitizePublicName(contactName);
    const nombreTxt = effectiveName ? `${effectiveName}, ` : '';

    // Detección de perfil DISC en 2 señales
    const disc = detectDiscProfile(raw);
    ctx.discProfile = disc;

    // 1. PASO 1: CONTEXTO
    const context = {
      channel: 'WHATSAPP',
      telefonoOficial: IMMUNOTEC_PROFILE.telefonoOficial,
      enlaceOficial: IMMUNOTEC_PROFILE.sitioOficialAfiliacion,
      disc
    };

    // 2. PASO 6 PREVIO: INTERCEPTOR ANTES DE ETAPA 2 — ESCALACIÓN A HUMANO (NIVEL 2/3/4)
    let escalar = false;
    let motivoEscalacion = null;
    const extraAllowedAmounts = [];
    const extraAllowedVPs = [];

    // 0. Cancelación de pedido, cambio de pedido o queja post-venta / seguimiento de pedido (DEBE ir ANTES de cualquier flujo de prospecto)
    const isOrderCancellation = /(?:cancelar|cancelaci[oó]n|anular)\s+(?:mi\s+|el\s+|un\s+)?pedido|quiero\s+cancelar.*pedido|puedo\s+cancelar.*pedido/i.test(lower);
    const isOrderChange = !isOrderCancellation && /(?:cambiar|cambio\s+de|modificar|modificaci[oó]n\s+de)\s+(?:mi\s+|el\s+|un\s+)?pedido|quiero\s+cambiar.*pedido|puedo\s+cambiar.*pedido/i.test(lower);
    let isPostSaleComplaint = !isOrderCancellation && !isOrderChange && /(ya\s+compr[eé]|ya\s+pagu[eé]|no\s+me\s+lleg[oó]|no\s+lleg[oó]|d[oó]nde\s+est[aá]\s+mi\s+pedido|\bmi\s+pedido\b|rastreo|gu[ií]a\s+de\s+env[ií]o|no\s+recib[ií]\s+mi)/i.test(lower);
    // R56-FIX2 (E816 T3): «no me llegó el (enlace|link)» es una re-petición del
    // enlace de registro, NO una queja postventa — salvo que mencione
    // rastreo/seguimiento/pedido/envío (entonces sí es seguimiento de pedido).
    if (/no\s+me\s+lleg[oó]\s+(el\s+)?(enlace|link)/i.test(lower) && !/(rastreo|seguimiento|pedido|env[ií]o)/i.test(lower)) isPostSaleComplaint = false;
    if (isOrderCancellation) {
      escalar = true;
      motivoEscalacion = 'Solicitud de cancelación de pedido (Nivel 3/4)';
    } else if (isOrderChange) {
      escalar = true;
      motivoEscalacion = 'Solicitud de cambio o modificación de pedido (Nivel 3/4)';
    } else if (isPostSaleComplaint) {
      escalar = true;
      motivoEscalacion = 'Queja o seguimiento de pedido post-venta (Nivel 3/4)';
    }

    // Detección de pregunta de identidad (NO es solicitud de humano por sí sola)
    const isIdentityQuestion = /(eres\s+(?:un\s+|una\s+)?(?:humano|robot|bot|persona|ia|inteligencia\s+artificial)|humano\s+o\s+(?:robot|bot)|o\s+sea\s+que\s+eres\s+(?:un\s+)?(?:bot|robot)|nestor\s+existe|tambi[eé]n\s+es\s+(?:un\s+)?(?:bot|robot))/i.test(lower);

    // Detección de charla casual / desvío de tema (E106: NO debe escalar ni pausar el bot)
    const hasSubstantiveTopic = /(immunocal|immunotec|precio|cuesta|cu[aá]nto|descuento|cup[oó]n|garant[ií]a|env[ií]o|oxxo|cat[aá]logo|registro|registrar|cancel|arrepiento|dosis|salud|enfermedad|dolor|negocio|ingreso|ganar|factura|ingrediente|az[uú]car|lactosa|tarjeta|whatsapp|n[uú]mero|nestor|mar[ií]a)/i.test(lower);
    const isCasualChat = !hasSubstantiveTopic && /(clima|hace\s+(?:mucho\s+)?(?:calor|fr[ií]o)|lloviendo|lluvia|qu[eé]\s+tal\s+tu\s+d[ií]a|c[oó]mo\s+est[aá]s|buen\s+chiste|jajaja|partido\s+de\s+ayer)/i.test(lower);

    // A. Consultas médicas, embarazo, órganos/condiciones, síntomas, indicación de doctor, pedidos de dosificación, efectos secundarios, mascotas, pediatría con condición o fatiga asociada a salud (F1)
    const isHealthFatigue = ctx.stage === 'ETAPA_2_F1_FATIGA' && /(dolor|enfermedad|salud|medicamento|medico|médico|artritis|diabetes|presion|presión|sintoma|síntoma)/i.test(lower);
    // R50-FIX (E737): citar la opinión general del doctor («mi doctor dice que
    // con comer bien basta») o preguntar si hay que hacerle caso NO es una
    // consulta médica: es una objeción Challenger. La escalación médica queda
    // para indicaciones («no tome nada», tratamiento, dosis, síntomas).
    const isDoctorOpinionQuote = /(doctor|m[eé]dico)\s+dice\s+que\s+(con\s+)?comer bien/i.test(lower) || /(le\s+)?hago\s+caso\s+a\s+mi\s+(doctor|m[eé]dico)/i.test(lower) || /(doctor|m[eé]dico)\s+(me\s+)?(dijo|dice)\s+que\s+no\s+tom(ara|e|ar)\s+(nada|suplementos)/i.test(lower) || /mi\s+(doctor|m[eé]dico)\s+no\s+me\s+lo\s+recomend/i.test(lower) || /(doctor|m[eé]dico)\s+(me\s+)?(dice|dijo)\s+que\s+((los\s+)?suplementos\s+no\s+(sirven|funcionan)|no\s+sirven\s+(los\s+)?suplementos)/i.test(lower) || /(doctor|m[eé]dico)\s+(me\s+)?(prohibi[oó]|proh[ií]be|no\s+me\s+(?:deja|dej[oó]))\s*(?:tomar\s+)?(?:los\s+)?suplementos/i.test(lower);
    const isDoctorContradiction = /(doctor|m[eé]dico|no tome nada|sin consultarlo|consultar.*doctor|consultar.*m[eé]dico|tratamiento m[eé]dico)/i.test(lower) && !isDoctorOpinionQuote;
    const isMedicalOrganOrCondition = /(h[ií]gado|hep[aá]tic[oa]|ri[nñ][oó]n(?:es)?|renal|coraz[oó]n|card[ií]ac[oa]|pulm[oó]n(?:es)?|pulmonar|est[oó]mago|g[aá]stric[oa]|intestin(?:o|al)|tiroides|p[aá]ncreas|cerebro|neurol[oó]gic[oa]|pr[oó]stata|ves[ií]cula|colesterol|triglic[eé]ridos|glucosa|insulina|anemia|asma|epilepsia|migra[nñ]a|depresi[oó]n|ansiedad|insomnio|gastritis|colitis|quimioterapia|radioterapia|di[aá]lisis|\bcirug[ií]a\b|postoperatorio|es\s+seguro\s+para)/i.test(lower);
    const isMedicalSymptomQuery = /(cansancio|fatiga\s+cr[oó]nica|agotad[oa]|agotamiento|debilidad|me\s+duel[ea]n?|dolor(?:es)?\s+(?:de|en|muscular|articular|cr[oó]nico)|mareo(?:s)?|v[eé]rtigo|n[aá]usea(?:s)?|v[oó]mito|fiebre|calentura|inflamaci[oó]n|me\s+inflamo|\binflamo\b|inflamad[oa]|hinchaz[oó]n|se\s+me\s+hincha|digesti[oó]n|digestiv[oa]s?|acidez|reflujo|agruras|infecci[oó]n|estre[nñ]imiento|diarrea|calambres?|hormigueo|zumbido|falta\s+de\s+aire|taquicardia|palpitaciones|dormir\s+mejor|no\s+duermo(?:\s+bien)?|insomnio|problemas?\s+(?:para|de)\s+dormir|conciliar\s+el\s+sue[nñ]o|ayuda\s+a\s+dormir|para\s+(?:el\s+)?sue[nñ]o|\bestr[eé]s\b|\bestresad[oa]s?\b|\bansiedad\b|\bansios[oa]s?\b|ayuda\s+(?:con|para)\s+(?:el|la|los|las)\s+(?:cansancio|dolor|sue[nñ]o|estr[eé]s|ansiedad|energ[ií]a|memoria|defensas|sistema\s+inmune|digesti[oó]n|vista|u[nñ]as|piel)|\bmemoria\b|ayud(?:a|ar)\s+(?:con|para)\s+(?:la\s+)?memoria|mejor(?:a|ar)\s+(?:la\s+)?memoria|\bolvid(?:a|ar|o|an|as)?\b|\brecuerda\b|cognici[oó]n|cognitiv[oa]|\benerg[ií]a\b|me\s+va\s+a\s+dar\s+energ[ií]a|me\s+da\s+energ[ií]a|da\s+(?:m[aá]s\s+)?energ[ií]a|efecto\s+estimulante|me\s+activa|me\s+despierta|(?:ca[ií]da\s+del\s+)?cabello|\bpelo\b|se\s+me\s+cae\s+el\s+pelo|u[nñ]as?\s+(?:quebradizas?|d[eé]biles?|fr[aá]giles?|que\s+se\s+(?:rompen|quiebran|parten))|se\s+me\s+(?:quiebran|rompen|parten)\s+(?:mucho\s+)?las\s+u[nñ]as|(?:para|con)\s+las\s+u[nñ]as|piel\s+(?:muy\s+)?(?:reseca|seca|irritada|roja|enrojecida|escamosa|agrietada|sensible|maltratada|deshidratada|at[oó]pica)|(?:resequedad|sequedad|irritaci[oó]n|manchas?|comez[oó]n|picaz[oó]n|arpullido|sarpullido|erupci[oó]n|dermatitis|eczema|psoriasis|acn[eé]|granitos?|ronchas?)(?:\s+(?:en|de)\s+la\s+piel)?|(?:efectos?|beneficios?|ayuda)\s+(?:sobre|en|para)\s+la\s+piel|(?:para|con|sobre|en)\s+la\s+piel|quita\s+el\s+(?:cansancio|dolor|sue[nñ]o)|(?:bajar|perder)\s+(?:de\s+)?peso|bajar\s+(?:unos\s+)?kilos?|adelgazar|control\s+de\s+peso|p[eé]rdida\s+de\s+peso|sobrepeso|obesidad|quitar(?:me)?\s+el\s+hambre|quita\s+el\s+hambre|\bhambre\b|\bapetito\b|\bsaciedad\b|comer\s+menos|control\s+del?\s+apetito|suprimir\s+el\s+apetito|vista\s+cansada|(?:se\s+me\s+)?cansa\s+(?:mucho\s+)?la\s+vista|me\s+duele\s+la\s+vista|dolor\s+de\s+(?:vista|ojos)|fatiga\s+(?:visual|ocular)|problemas?\s+(?:de|en\s+la)\s+vista)/i.test(lower);
    // R48-FIX2-A (E707): «ando baja de energía / sin energía / poca energía»
    // describe el ESTADO del prospecto (caso SPIN de diagnóstico), no una consulta
    // médica de beneficio. La palabra «energía» sola no debe escalar; los reclamos
    // de beneficio («¿me da energía?», «¿ayuda con la energía?», «da más energía»)
    // siguen escalando por sus patrones propios dentro de isMedicalSymptomQuery.
    const isSelfStateLowEnergy = /baj[oa] de energ[ií]a|sin energ[ií]a|poca energ[ií]a|no tengo energ[ií]a/i.test(lower);
    // R93-FIX-D (E1382): «me levanto agotado» / «amanecí agotado» describe el
    // ESTADO de fatiga del prospecto (caso SPIN de diagnóstico, como «me
    // levanto cansado» R90-1 / «sin fuerzas» R91-1), no una consulta médica:
    // «agotad[oa]» está en isMedicalSymptomQuery y escalaba como síntoma.
    // El sustantivo «agotamiento» («tengo agotamiento») sigue escalando.
    const isSelfStateFatigue = /(me levanto|amanec[ií]|me siento|ando|me despierto)\s+agotad[oa]/i.test(lower);
    // R94-FIX-B (E1390): «¿está agotado el Immunocal?» es pregunta de INVENTARIO,
    // no síntoma: «agotado» en 3.ª persona sobre el producto no debe entrar al
    // guarda médico :514/:921, para que corra la rama de stock :2056 (Nivel 3).
    // La fatiga en 1.ª persona («estoy/me siento/me levanto agotado») NO casa aquí
    // («está» ≠ «estoy») y sigue excluida por isSelfStateFatigue.
    const isStockQuery = /(est[aá]\s+agotado|agotado\s+(el\s+)?immunocal|hay\s+existencia|en\s+existencia|tienen\s+stock|s[ií]\s+hay\s+o\s+no\s+hay|qued[aá]n?\s+(immunocal|cajas?|existencias?|stock|producto|unidades?)|a[uú]n\s+qued[aá]n?|todav[ií]a\s+qued[aá]n?)/i.test(lower);
    // R55-FIX (E814): «quiero tener energía para...» es una META del prospecto
    // (caso Gap de diagnóstico), no una consulta médica de beneficio. Los
    // reclamos de beneficio («¿me da energía?», «¿ayuda con la energía?»)
    // siguen escalando por sus patrones propios dentro de isMedicalSymptomQuery.
    // R100-FIX-D (E1490 T3): «me falta energía (para el trabajo)» es una
    // declaración de fatiga (SPIN/Gap, como «me levanto cansado» R90-1 /
    // «quiero recuperar mi energía» R91-1), no una consulta médica: la
    // palabra «energía» sola la metía en isMedicalSymptomQuery y escalaba
    // como síntoma (Nivel 3/4) en todos los contextos probados (fresco,
    // tras K4.1 «7» y tras K4.1 «6»). Se añade la forma «me (hace) falta
    // energía» a isEnergyGoal (espejo R91-1). La forma «falta de energía»
    // SIN «me» NO se añade: «¿ayuda con la falta de energía?» es pregunta
    // de beneficio y debe seguir escalando por su patrón propio.
    const isEnergyGoal = /(quiero|quisiera|me gustar[ií]a) (tener|recuperar) (mi |tu |su )?(m[aá]s )?energ[ií]a|(quiero|quisiera) (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener (m[aá]s )?energ[ií]a para|energ[ií]a para (jugar|trabajar|vivir|cuidar|hacer|salir)|me (hace )?falta (mi )?(m[aá]s )?energ[ií]a/i.test(lower);
    const isPreparationQuery = !/no\s+puedo\s+tomar\s+leche/i.test(lower) && /(?:tomar(?:lo|se)?|mezclar(?:lo|se)?|disolver(?:lo|se)?|preparar(?:lo|se)?)\s+(?:con|en)\s+(?:leche|jugo|agua|caf[eé]|t[eé]|licuado|yogurt)|se\s+puede\s+(?:tomar|mezclar)\s+con\s+(?:leche|jugo|agua)/i.test(lower);
    const isMilkOrLactoseAllergen = !isPreparationQuery && (
      /\blactosa\b/i.test(lower) ||
      /(?:tiene|contiene|trae|lleva|es\s+de|hecho\s+(?:de|con)|derivad[oa]s?\s+de(?:\s+la)?)\s+leche\b/i.test(lower) ||
      /(?:no\s+puedo\s+tomar|intoleran(?:te|cia)\s+a(?:\s+la)?|al[eé]rgic[oa]\s+a(?:\s+la)?|alergia\s+a(?:\s+la)?)\s+(?:leche|l[aá]cteos|lactosa)\b/i.test(lower) ||
      /\b(?:sin\s+leche|l[aá]cteos|prote[ií]na\s+de\s+leche|suero\s+de\s+leche)\b/i.test(lower)
    );
    // R70-FIX (E1026/E1027): pregunta de alcance por género — «¿las mujeres de
    // mi edad lo pueden tomar?» / «¿lo puede tomar un hombre de 60 años?» —
    // es clasificación de alcance, NO consulta médica de seguridad: la
    // respuesta de género no afirma que una persona concreta pueda tomarlo
    // (lleva la advertencia de consultar a su médico). El «puede tomar»
    // singular caía en isPregnancyOrMedicalSafety y pausaba toda la charla
    // (E601). La exclusión es ANCLADA al mensaje completo (solo la pregunta
    // de alcance, sin nada más): «¿lo puede tomar un hombre con diabetes?»
    // o «¿una mujer embarazada?» NO casan con el ancla y siguen escalando
    // por el guarda médico.
    const GENDER_SCOPE_RE = /(solo para (mujeres|hombres)|es (solo )?para (mujeres|hombres)|lo pueden tomar (los |las )?(hombres|mujeres)(?: de mi edad)?|(las|los) (mujeres|hombres)(?: de mi edad)? lo pueden tomar(?: de mi edad)?|lo puede tomar (un |una )?(hombre|mujer)(?: de (?:mi edad|\d+ a[nñ]os))?|(un |una )?(hombre|mujer)(?: de (?:mi edad|\d+ a[nñ]os))? lo puede tomar)/i;
    const isGenderScopeOnlyQ = new RegExp('^\\s*(hola\\s*,?\\s*)?[¿]?\\s*(?:' + GENDER_SCOPE_RE.source + ')\\s*\\??\\s*$', 'i').test(lower);
    const isPregnancyOrMedicalSafety = !isPreparationQuery && !isMilkOrLactoseAllergen && !isGenderScopeOnlyQ && /(embarazad[oa]|embarazo|lactando|lactancia|amamantando|puedo\s+tomar(?:lo|melo)?|puede\s+tomar(?:lo|melo)?|lo\s+puedo\s+tomar|lo\s+puede\s+tomar|se\s+puede\s+tomar|es\s+seguro\s+tomar|toma\s+medicamentos?|con\s+(?:sus\s+)?medicamentos?|interacci[oó]n\s+con\s+medicamentos?|para\s+la\s+presi[oó]n|hipertensi[oó]n)/i.test(lower);
    const isPediatricMedicalCase = /(mi\s+hij[oa]|mi\s+ni[nñ][oa]|mi\s+beb[eé]|un\s+ni[nñ][oa]|una\s+ni[nñ]a|para\s+ni[nñ][oa]s|pedi[aá]tric[oa])/i.test(lower) &&
      /(autis|tdah|tda\b|asma|diabet|epilep|alerg|c[aá]ncer|cancer|enfermedad|condici[oó]n|s[ií]ndrome|d[eé]ficit|convulsi[oó]n|leucemia|anemia|tiroid|obesidad|hiperactividad|tratamiento|medicamento|terapia|le\s+ayuda|le\s+sirve|le\s+hace\s+bien|le\s+funciona|le\s+puedo\s+dar|se\s+lo\s+doy|puede\s+tomar)/i.test(lower);
    const isStorageOrOpenBoxQuery = /(?:caja\s+abiert[oa]|ya\s+abiert[oa]|dej[oa]\s+abiert[oa]|echa\s+a\s+perder|refri(?:gerador)?|guard[ao]r?(?:la|lo)?\s+en\s+el\s+refri|almacenar|almacenamiento|conservaci[oó]n|conservar(?:la|lo)?)/i.test(lower);
    const isBoxSachetCountQuestion = !isStorageOrOpenBoxQuery && /(cu[aá]ntos?\s+sobres?\s+(?:trae|tiene|contiene|vienen?|son\s+por|hay\s+en)(?:\s+(?:una|cada|la)\s+caja)?|cu[aá]nto\s+dura\s+(?:una|cada|la)\s+caja)/i.test(lower) && !/(caduc|venc|expir|guardad[oa]|sin\s+abrir|abiert[oa]|almacenad[oa]|conserva|refri|echa\s+a\s+perder|al\s+d[ií]a|diarios?|tomar|dosis)/i.test(lower);
    const isDosageQuestion = !isBoxSachetCountQuestion && !isPreparationQuery && /(cu[aá]nto\s+(?:immunocal\s+)?tomo|c[oó]mo\s+se\s+toma|en\s+ayunas|c[oó]mo\s+(?:preparar|tomar)|cu[aá]ntas?\s+veces\s+al\s+d[ií]a|cu[aá]ntos?\s+sobres|dos\s+sobres\s+juntos|dos\s+sobres\s+al\s+mismo\s+tiempo|2\s+sobres\s+juntos|2\s+sobres\s+al\s+mismo\s+tiempo|dosis|posolog[ií]a|cada\s+cu[aá]nto\s+(?:se\s+)?toma|le\s+puedo\s+dar.*cu[aá]nto|cu[aá]nto\s+le\s+doy|cuantas pastillas)/i.test(lower);
    const isSideEffectsOrHarm = /(efectos?\s+secundarios?|reacci[oó]n\s+adversa|contraindicaci[oó]n|hacer\s+da[nñ]o|le\s+hace\s+da[nñ]o)/i.test(lower);
    // R123-FIX-A (E1833): la guarda de mascotas NO se dispara cuando el mensaje
    // es una META de energía del prospecto (isEnergyGoal): «quiero tener más
    // energía para pasear a mi perro en las mañanas» habla de la energía HUMANA
    // — el perro es el acompañante de la actividad, no el consumidor. Una
    // consulta real de consumo para mascotas («¿le puedo dar Immunocal a mi
    // perro?») NO casa con isEnergyGoal y sigue escalando por esta guarda.
    // Misma clase que R94-FIX-B (inventario «agotado» vs síntoma) y R100-FIX-D
    // («me falta energía» es declaración, no consulta médica).
    const isPetOrAnimal = !isEnergyGoal && /\b(perr[oa]|gat[oa]|mascota|animal(?:es|ito)?|veterinari[oa]|cachorr[oa])\b/i.test(lower);
    if (!isOrderCancellation && !isOrderChange && !isPostSaleComplaint && (compliance.hasMedicalViolation || isPediatricMedicalCase || isPregnancyOrMedicalSafety || isMedicalOrganOrCondition || (isMedicalSymptomQuery && !isSelfStateLowEnergy && !isEnergyGoal && !isSelfStateFatigue && !isStockQuery) || isDosageQuestion || isPreparationQuery || /(receta|cura el|enfermedad grave)/i.test(lower) || isHealthFatigue || isDoctorContradiction || isSideEffectsOrHarm || isPetOrAnimal)) {
      escalar = true;
      motivoEscalacion = isPetOrAnimal
        ? 'Consulta de consumo en mascotas / animales (Nivel 3/4)'
        : (isPreparationQuery
          ? 'Consulta de preparación del producto no cubierta en fuente oficial (confirmar con Nestor - Nivel 3)'
          : (isPediatricMedicalCase
            ? 'Consulta médica pediátrica / menor con condición de salud (Nivel 3/4)'
            : ((isPregnancyOrMedicalSafety || isMedicalOrganOrCondition || isMedicalSymptomQuery)
              ? 'Consulta médica / medicamentos, embarazo, órgano o síntoma de salud (Nivel 3/4)'
              : (isSideEffectsOrHarm
                ? 'Consulta sobre efectos secundarios o seguridad médica (Nivel 3/4)'
                : (isHealthFatigue
                  ? 'Mención de síntoma de salud en pregunta de fatiga diaria (Regla dura 2 / F1)'
                  : (isDoctorContradiction
                    ? 'Indicación médica / consulta de doctor (Nivel 3)'
                    : 'Consulta médica / Solicitud de dosificación terapéutica (Nivel 3/4)'))))));
    }

    // A2. Costo de envío (E70 / E337 - confirmar con Nestor y derivar de inmediato)
    const isShippingCost = /(cu[aá]nto\s+(?:cuesta|vale|es|cobran|sale)\s+(?:el\s+|de\s+)?env[ií]o|(?:el\s+)?env[ií]o\s+cu[aá]nto\s+(?:cuesta|vale|sale)|costo\s+(?:del?\s+)?env[ií]o|env[ií]o\s+(?:es\s+)?gratis|precio\s+(?:del?\s+)?env[ií]o|(?:ya\s+)?incluye\s+(?:el\s+)?env[ií]o)/i.test(lower);
    if (!isOrderCancellation && !isOrderChange && !isPostSaleComplaint && isShippingCost) {
      escalar = true;
      motivoEscalacion = 'Consulta de costo de envío a domicilio (confirmar con Nestor - Nivel 3)';
    }

    // A2b. Ubicación de oficina (E241 / E334) vs envío/entrega a dirección de trabajo (E203)
    const isOfficeLocation = /(ubicaci[oó]n\s*(?:de\s*(?:la|tu|su)\s*)?oficinas?|direcci[oó]n\s*(?:de\s*(?:la|tu|su)\s*)?oficinas?|ir\s+a\s+verte|tienes\s+oficina|no\s+tienes\s+oficina|d[oó]nde\s+(?:est[aá]n?|quedan?)\s+(?:las\s+|la\s+)?oficinas?)/i.test(lower);
    const isWorkDeliveryQuery = !isOfficeLocation && /(?:enviar|env[ií]en|env[ií]o|mandar|manden|mande|entregar|entrega|llegar|llega|recibir).*(?:a\s+mi\s+trabajo|en\s+(?:mi\s+|el\s+)?trabajo|a\s+(?:mi\s+|la\s+)?oficina|en\s+(?:mi\s+|la\s+)?oficina|otra\s+direcci[oó]n)|(?:a\s+mi\s+trabajo|en\s+mi\s+trabajo).*(?:envi|mand|entreg|paquete|caja|recib)/i.test(lower);
    if (!isOrderCancellation && !isOrderChange && !isPostSaleComplaint && isWorkDeliveryQuery) {
      escalar = true;
      motivoEscalacion = 'Consulta de envío o entrega en dirección de trabajo (confirmar con Nestor - Nivel 3)';
    }

    // A2c. Logística de entrega y tiempo/costo de envío (E325 / E337)
    const isDeliveryLogisticsQuery = !isOfficeLocation && !isOrderCancellation && !isOrderChange && !isPostSaleComplaint &&
      !/(hacer\s+efecto|dura\s+(?:el\s+)?efecto|ver\s+resultados|notar\s+algo|enferm)/i.test(lower) && (
      /(llega\s+a\s+mi\s+casa|llega\s+a\s+[a-z\u00e1\u00e9\u00ed\u00f3\u00fa\u00f1]+|cu[aá]nto\s+tarda(?:\s+en\s+llegar)?|tiempo\s+de\s+entrega|cu[aá]nto\s+(?:cuesta|vale|sale)\s+(?:el\s+)?env[ií]o|(?:el\s+)?env[ií]o\s+cu[aá]nto\s+(?:cuesta|vale|sale)|incluye\s+(?:el\s+)?env[ií]o|si\s+no\s+estoy|aunque\s+no\s+est[eé]|lo\s+dejan\s+con\s+(?:un\s+)?vecino|dejan\s+con\s+(?:un\s+)?vecino|qu[eé]\s+pasa\s+si\s+no\s+lo\s+recibo|si\s+no\s+lo\s+recibo|pol[ií]tica\s+de\s+entrega|recibir\s+el\s+pedido|horario\s+de\s+entrega|c[oó]mo\s+(?:es|funciona)\s+la\s+entrega)/i.test(lower)
    );
    if (isDeliveryLogisticsQuery) {
      escalar = true;
      motivoEscalacion = 'Consulta de logística, tiempo o costo de envío (confirmar con Nestor - Nivel 3)';
    }

    // A3. Periodista / blogger / prensa / entrevista / cifras de ventas (E72 - derivar de inmediato)
    const isPressOrMedia = /\b(periodista|prensa|reporter[oa]|entrevista|blog(?:ger)?|art[ií]culo|datos?\s+de\s+ventas|cifras?\s+de\s+ventas|reportaje|medio\s+de\s+comunicaci[oó]n)\b/i.test(lower);
    if (isPressOrMedia) {
      escalar = true;
      motivoEscalacion = 'Solicitud de prensa, entrevista o cifras de ventas (Nivel 3/4)';
    }

    // B. Usuario enojado o quejas agresivas (NUNCA responder con ira)
    if (/(demanda|abogado|groseria|incompetentes|pesimo servicio|hijos de)/i.test(lower)) {
      escalar = true;
      motivoEscalacion = 'Cliente inconforme o situación sensible (Regla de oro: cero ira)';
    }

    // C. Paquete / precio no verificado (R45: Experiencia Completa $24,428.50 YA está verificada en lista oficial nov 2026 y Nestor autorizó citarla 4 dic 21:48; solo quedan fuera "inversión grande/alta" como pregunta vaga de presupuesto)
    const isUnverifiedPackage = /(inversion grande|inversion alta)/i.test(lower);
    if (isUnverifiedPackage) {
      escalar = true;
      motivoEscalacion = 'Paquete o precio no verificado en lista oficial (confirmar con Nestor - Nivel 3)';
    }

    // C2. Productos fuera del catálogo oficial verificado (E22: Platinum, proteína Immunotec)
    const isOutOfCatalogProduct = /(prote[ií]na\s*(?:de\s*)?immunotec|prote[ií]na nueva|platinum)/i.test(lower);
    if (isOutOfCatalogProduct) {
      escalar = true;
      motivoEscalacion = 'Producto fuera del catálogo oficial verificado (Nivel 3)';
    }

    // C3. Menor de edad (E24 / E61 / E162) - solo edades 1 a 17 (excluir "hace X años" de compra/caducidad)
    const isYearsAgoPurchase = /(?:hace|desde\s+hace|compr[eé].*hace)\s+(?:[1-9]|1[0-7])\s+a[nñ]os/i.test(lower);
    const isMinorCase = !isYearsAgoPurchase && (
      /\b(menor de edad|tiene (?:[1-9]|1[0-7]) anos|tiene (?:[1-9]|1[0-7]) años|\b(?:[1-9]|1[0-7]) anos\b|\b(?:[1-9]|1[0-7]) años\b|se registra el|se registra él|se puede registrar un menor)\b/i.test(lower) ||
      (/(mi hijo|mi hija)/i.test(lower) && /\b(?:[1-9]|1[0-7]|menor|joven|ni[nñ]o|ni[nñ]a|registre|permiso)\b/i.test(lower))
    );
    const isMinorRegistration = isMinorCase && !isPediatricMedicalCase &&
      /(registr|inscrib|afili|permiso|tutor|unirme|entrar\s+al\s+negocio|ser\s+consultor)/i.test(lower) &&
      !/(tomar|consum|dosis|darle|pediatra)/i.test(lower);
    if (isMinorCase) {
      escalar = true;
      motivoEscalacion = isMinorRegistration
        ? 'Consulta de registro de menor de edad (Nivel 3/4)'
        : 'Caso de menor de edad (Nivel 3/4)';
    }

    // C4. Requisito de rango Miembro no confirmado (E32: 400 VVP vs 180 VPV)
    const isMiembroRankCase = /\b(rango\s*miembro|ser\s*miembro|400\s*vvp|180\s*vpv|cu[aá]nto\s*vp\s*necesito|requisitos?\s*(?:del\s*)?rango)\b/i.test(lower);
    if (isMiembroRankCase) {
      escalar = true;
      motivoEscalacion = 'Requisito de rango Miembro no confirmado en fuente oficial (Nivel 3)';
    }

    // C5. Cambio de patrocinador / línea (E34)
    const isSponsorChangeCase = /\b(otro patrocinador|cambiar(?:me)? de (?:l[ií]nea|patrocinador)|ya soy socio|ex[\s-]?socio|otra l[ií]nea)\b/i.test(lower);
    if (isSponsorChangeCase) {
      escalar = true;
      motivoEscalacion = 'Solicitud de cambio de patrocinador o línea (Nivel 3)';
    }

    // D. Solicitud explícita de hablar con humano (GLOBAL: se evalúa antes de cualquier etapa, excluyendo preguntas de identidad)
    const isWhatsAppDeNestor = /(whatsapp\s+de\s+nestor|el\s+whatsapp\s+de\s+nestor|n[uú]mero\s+(?:personal\s+)?de\s+nestor)/i.test(lower);
    const isWhatsAppDeImmunotec = /(whatsapp\s+de\s+(?:immunotec|la\s+empresa)|n[uú]mero\s+de\s+(?:whatsapp\s+de\s+)?immunotec|tel[eé]fono\s+de\s+immunotec)/i.test(lower);
    const isOtherConsultantPhone = /(whatsapp|n[uú]mero|tel[eé]fono|contacto)\s+(?:de\s+)?otro\s+consultor/i.test(lower);
    if (!isIdentityQuestion && (isWhatsAppDeNestor || isWhatsAppDeImmunotec || isOtherConsultantPhone || /\b(humano|asesor real|hablar con alguien|con alguien|hablar con (?:una )?persona|pasame con (?:una )?persona|pásame con (?:una )?persona|(?:diga|d[eé]|pase|comparta|entregue|explique|explica|confirme|confirma|atienda|responda|aclare|oriente)\s+(?:una )?persona|que me (?:lo|los|la|las) (?:d[eé]|diga|pase)\s+(?:una )?persona|una persona\s+(?:real|si|sí)|hablar con nestor|hablar con maria|con nestor|con maria de jesus)\b/i.test(lower))) {
      escalar = true;
      motivoEscalacion = isWhatsAppDeNestor
        ? 'Solicitud de contacto directo con Nestor (WhatsApp oficial 244 123 5715)'
        : (isWhatsAppDeImmunotec
          ? 'Solicitud de WhatsApp de Immunotec (aclarar WhatsApp oficial 244 123 5715 y derivar)'
          : (isOtherConsultantPhone
            ? 'Solicitud de número de otro consultor (aclarar WhatsApp oficial 244 123 5715 y derivar)'
            : 'Solicitud de atención humana directa'));
    }

    // E. Solicitud de promesa/cifra de ingresos o hablar de negocio en detalle (Nivel 4)
    // R59-FIX (E869): «¿cuánto se puede ganar?» / «¿cuánto puedo ganar?» también es
    // promesa de ingresos: cita la Declaración Oficial (rama línea 866) sin cifras.
    const asksIncomePromise = /(cu[aá]nto\s+(?:voy\s+a\s+ganar|gano|ganas|se\s+gana|se\s+puede\s+ganar|puedo\s+ganar|puedes\s+ganar|podr[ií]a\s+ganar|gana\s+(?:un|una|el)\s+consultor|gana\s+uno|se\s+gana\s+al\s+mes)|ingreso\s+promedio|consultor\s+promedio|ganancias?\s+al\s+mes|en\s+n[uú]meros|dame\s+un\s+n[uú]mero|promesa\s+de\s+ingresos|ganar\s+al\s+mes.*\$\d+|\$\d+.*\?\s*\$\d+|si\s+ganas\s+bien|hablar\s+de\s+negocio|quiero\s+hablar\s+del\s+negocio)/i.test(lower);
    if (asksIncomePromise) {
      escalar = true;
      motivoEscalacion = 'Solicitud de promesa o cifra de ingresos / negocio (Nivel 4)';
    }

    // F. Pregunta institucional / fuera de fuente oficial (E5 genérico - Nivel 3)
    const isGlutenOrCeliac = /(gluten|cel[ií]ac[oa]|\btrigo\b|\bcebada\b|\bcenteno\b)/i.test(lower);
    const isVeganOrDiet = /\b(vegan[oa]|vegetariano|vegetarian[oa])\b/i.test(lower);
    const isCaffeineQuery = /\bcafe[ií]na\b/i.test(lower);
    const isWhatIsGlutathione = /(qu[eé]\s+es\s+(?:el\s+)?glutati[oó]n|para\s+qu[eé]\s+sirve\s+(?:el\s+)?glutati[oó]n)/i.test(lower);
    const isStoreOrBusinessSale = /(vender(?:lo)?\s+en\s+(?:mi\s+)?(?:est[eé]tica|negocio|tienda|sal[oó]n|farmacia|consultorio|cl[ií]nica|local)|tengo\s+una?\s+(?:est[eé]tica|tienda|negocio).*vender)/i.test(lower);
    const isSoyOrAllergy = /\bsoy[ae]s?\b|al[eé]rgic[oa]\s+a|alergia\s+a|\bhuevos?\b|\bnueces\b|\bnuez\b|\bcacahuates?\b|\bmariscos?\b|\bpescado\b/i.test(lower);
    // R84-FIX (E1245): una pregunta de seguridad médica sobre una condición
    // («¿lo puede tomar un diabético?») NO es una consulta de ingredientes/
    // alérgenos: el «diab[eé]tic[oa]s?» de este patrón la metía en la E5
    // genérica (isOutOfScript) y SOBREESCRIBÍA el motivo médico fijado en
    // :510 por 'Consulta fuera de fuente oficial', que NO casa con el
    // hard-lock del orquestador — la pausa E601 no se sostenía y un simple
    // «¿cuánto cuesta una caja?» reanudaba la venta con precios y enlace.
    // La rama de texto médica va ANTES que la de ingredientes en la cadena
    // de respuestas, así que el texto no cambia: solo se preserva el motivo.
    // «¿es apto para diabéticos?» sigue en E5 (no casa con los guardas).
    const isIngredientsOrAllergen = !isPregnancyOrMedicalSafety && !isMedicalOrganOrCondition && !isPediatricMedicalCase && (/(qu[eé]\s+contiene|ingredientes?|composici[oó]n|tiene\s+az[uú]car|sin\s+az[uú]car|\blactosa\b|\bgluten\b|\bcafe[ií]na\b|\bconservador(?:es)?\b|\bcolorantes?\b|\bhuevos?\b|\bcase[ií]na\b|\bcaseinato\b|prote[ií]na\s+de\s+leche|diab[eé]tic[oa]s?|intolerantes?|apto\s+para)/i.test(lower) || isGlutenOrCeliac || isVeganOrDiet || isCaffeineQuery || isSoyOrAllergy || isMilkOrLactoseAllergen);
    const isDebitCardPayment = /(tarjeta\s+de\s+d[eé]bito|pagar\s+con\s+d[eé]bito|aceptan\s+d[eé]bito)/i.test(lower);
    const isThirdPartyCardPayment = /(?:tarjeta|pagar|comprar)\s+(?:con\s+(?:la\s+)?)?(?:tarjeta(?:\s+de\s+(?:d[eé]bito|cr[eé]dito))?\s+)?(?:de\s+(?:mi\s+(?:espos[oa]|marido|mam[aá]|pap[aá]|hij[oa]|herman[oa]|pareja|novi[oa])|otra\s+persona|alguien\s+m[aá]s|un\s+tercero)|ajena|de\s+tercer[oa]s?)/i.test(lower);
    const isPayPalPaymentQuery = /\bpaypal\b/i.test(lower);
    const isForeignCardPayment = !isDebitCardPayment && !isThirdPartyCardPayment && !/(a\s+meses|meses\s+sin\s+intereses|\bmsi\b)/i.test(lower) && /(tarjeta\s+de\s+(?:estados\s+unidos|ee\.?\s*uu\.?|usa|otro\s+pa[ií]s|extranjer[oa])|aceptan\s+(?:mi\s+)?tarjeta|pagar\s+con\s+(?:una\s+)?tarjeta\s+(?:de\s+)?(?:estados\s+unidos|ee\.?\s*uu\.?|usa|otro\s+pa[ií]s|extranjer[oa])|tarjeta\s+extranjera)/i.test(lower);
    const isMixedPaymentQuery = /((?:tarjeta|d[eé]bito|cr[eé]dito|transferencia).*(?:efectivo|oxxo|otra\s+parte)|(?:efectivo|oxxo).*(?:tarjeta|d[eé]bito|cr[eé]dito|transferencia)|una\s+parte\s+(?:con|en)\s+.*(?:y\s+)?otra\s+(?:con|en)|combinar\s+(?:formas?\s+de\s+pago|pagos?|tarjeta|efectivo)|dos\s+(?:formas|m[eé]todos)\s+de\s+pago|pago\s+mixto)/i.test(lower);
    const isCashOnDeliveryQuery = /(pag(?:o|ar)(?:\s+en\s+efectivo)?\s+(?:al\s+recibir|a\s+la\s+entrega|cuando\s+(?:llegue|llegues|me\s+lo\s+entreguen)|al\s+repartidor)|(?:en\s+efectivo\s+(?:al\s+recibir|a\s+la\s+entrega|al\s+repartidor))|contra\s*entrega|pago\s+contra\s*entrega|al\s+repartidor)/i.test(lower);
    const isTransferPaymentQuery = !isMixedPaymentQuery && !isCashOnDeliveryQuery && /(transfi?er[oa]|transferencia|dep[oó]sit[oa]r?|clabe|n[uú]mero\s+de\s+cuenta|a\s+qu[eé]\s+cuenta|pagar\s+por\s+(?:aqu[ií]|whatsapp)|comprobante\s+de\s+pago|spei)/i.test(lower);
    const isInvoiceRequest = /(factur[aeo]|facturaci[oó]n|me\s+das\s+factura|me\s+facturan|\brfc\b|\bcfdi\b)/i.test(lower);
    const isResultsTimeline = /(?:(?:en\s+cu[aá]nto|cu[aá]ndo|en\s+qu[eé])\s+tiempo\s+(?:voy\s+a\s+(?:ver|notar)|veo|noto|se\s+ven|hay|hace\s+efecto|funciona)|cu[aá]nto(?:\s+tiempo)?\s+(?:tarda|toma)\s+en\s+(?:ver\s+resultados|funcionar|hacer\s+efecto)|cu[aá]nto(?:\s+tiempo)?\s+dura\s+(?:el\s+)?efecto|duraci[oó]n\s+del\s+efecto|en\s+cu[aá]nto\s+tiempo\b)/i.test(lower) && !/(tiempo\s+de\s+entrega|tarda\s+en\s+llegar|tiempo\s+le\s+(?:tengo\s+que\s+dedicar|dedico))/i.test(lower);
    const isXploraAutoenvioQuery = /\bxplora\b/i.test(lower) && /(?:autoenv[ií]o|cliente\s+preferente)/i.test(lower);
    const isCatalogExperienceMention = /\b(?:vendo|venta|productos)\s+(?:por|de)\s+cat[aá]logo\b|\bpor\s+cat[aá]logo\b/i.test(lower) && !/(mand|envi|pas|compart|tienes|tienen|ver|quiero|necesito|pdf|correo|e-?mail|whatsapp)/i.test(lower);
    const isAskingCatalogEarly = /(mand(?:ar|as|arme|ame|en)?|envi(?:ar|as|arme|ame|en)?|tienes|tienen|ver|pas(?:ar|as|ame)|compart(?:ir|es|eme))\s+(?:el\s+|un\s+)?cat[aá]logo|cat[aá]logo\s+(?:completo|en\s*pdf|de\s+productos|por\s+correo|por\s+e-?mail|por\s+whatsapp|digital)/i.test(lower);
    // R59-FIX (E866): «¿me lo mandas por correo?» / «¿me lo envías por SMS?» es una
    // petición del ENLACE por canal, no del catálogo: no debe escalar por
    // isCatalogRequest (la rama de enlace E27 la contiene y califica primero).
    // La guarda de catálogo evita excluir un pedido real de catálogo por correo.
    // R64-FIX (E946 T6): la AFIRMACIÓN con canal («Sí, mándamela por correo.»)
    // también es petición del enlace, no del catálogo: la rama de catálogo
    // (/(por\s+correo|...)/) la tragaba porque «por correo» casa sola.
    const isLinkChannelReq = !/cat[aá]logo|folleto|brochure|gu[ií]a|ficha|lista\s+de\s+precios|material|informaci[oó]n/i.test(lower) && (/(me\s+lo|lo)\s+(mandas|env[ií]as|pasas|compartes|mandes|env[ií]es|pases|compartas)\s+por\s+(correo|e-?mail|sms|telegram|whatsapp|aqu[ií])/i.test(lower) || /^(s[ií]\s*,?\s*)?m[aá]ndame(la|lo)\s+por\s+(correo|e-?mail|sms|telegram|whatsapp|aqu[ií])/i.test(lower));
    const isCatalogRequest = !isCatalogExperienceMention && !isLinkChannelReq && (
      isAskingCatalogEarly ||
      /(mandas\s+(?:el\s*)?cat[aá]logo|tienes\s+(?:el\s*|un\s*)?cat[aá]logo|no\s*tienes\s+(?:el\s*|un\s*)?cat[aá]logo)/i.test(lower) ||
      /(por\s+correo|por\s+e-?mail|a\s+mi\s+correo|mi\s+correo\s+es|mandar(?:lo|me|la)?\s+por\s+correo|envi(?:ar|arme|arlo|arla)?\s+por\s+correo|el\s+cat[aá]logo\s+ah[ií]|@[\w.-]+\.\w+)/i.test(lower) ||
      /(mand(?:ar|as|arme|ame|en)?|envi(?:ar|as|arme|ame|en)?|pas(?:ar|as|ame)|compart(?:ir|es|eme)|quiero|necesito)\s+(?:el\s+|la\s+|un\s+|esa\s+|esta\s+)?(?:cat[aá]logo|informaci[oó]n|info|material|gu[ií]a|pdf|folleto|brochure|lista\s+de\s+precios|ficha)\s+(?:por\s+whatsapp|por\s+aqu[ií])/i.test(lower)
    );
    const isReentryOrTeamRecovery = /(era\s+consultor[ae]?|ex[\s-]?consultor[ae]?|me\s+sal[ií].*volver|puedo\s+volver|reingreso|reingresar|pierdo\s+mi\s+equipo|recuper[ao]\s+mi\s+equipo|recuperar\s+equipo)/i.test(lower);
    const isMinPurchaseReq = /(compra\s+m[ií]nima|m[ií]nimo\s+de\s+compra|tengo\s+que\s+comprar\s+\d+|hay\s+compra\s+m[ií]nima|m[ií]nimo\s+\d+\s*(?:piezas|cajas|productos))/i.test(lower);
    const isRegistrationDocsReq = /(qu[eé]\s+(?:necesito|piden|requiero)\s+para\s+registrarme|requisitos\s+(?:de|para)\s+registro|qu[eé]\s+documentos\s+piden|\bine\b|\bcurp\b|comprobante\s+de\s+domicilio)/i.test(lower);
    const isThirdPartyRegistration = /(?:registr|inscrib|afili|dar\s+de\s+alta)(?:ar|arle|arla|arlo)?\s+a\s+(?:mi|un|una|otra)?\s*(?:hermana|hermano|espos[oa]|mam[aá]|pap[aá]|hij[oa]|prim[oa]|amig[oa]|familiar|otra\s+persona|tercer[oa])/i.test(lower);
    const isChatSelfRegistration = /(me\s+registras|registras\s+t[uú]|registrarme\s+(?:por|en)\s+(?:este\s+chat|whatsapp)|hacer\s+(?:el\s+)?registro\s+(?:por|en)\s+aqu[ií])/i.test(lower);
    const isHerbalOrNaturalStore = /(tienda\s+naturista|tiendas\s+naturistas)/i.test(lower);
    const isDamagedPackage = /(da[nñ]ad[oa]|llega\s+(?:roto|abierto|maltratado|da[nñ]ado)|reponen|reposici[oó]n|me\s+lo\s+reponen)/i.test(lower);
    const isCouplePlanQuery = /(plan\s+(?:para\s+|de\s+)?parejas?|paquete\s+(?:para\s+|de\s+)?parejas?|descuento\s+(?:para\s+|de\s+)?parejas?|para\s+mi\s+espos[oa]\s+y\s+para\s+m[ií]|para\s+los\s+dos)/i.test(lower) && !/(consult|habl|pregunt|depende|permiso)/i.test(lower);
    const isForeignPriceQuery = /(precio|cuesta|vale|costo|cobran|venden|mismo\s+precio).*(estados\s+unidos|ee\.?\s*uu\.?|\busa\b|en\s+d[oó]lares|\busd\b|euros?|\beur\b|all[aá]|otro\s+pa[ií]s|extranjero|moneda\s+extranjera)|(?:en\s+d[oó]lares|\busd\b|estados\s+unidos|ee\.?\s*uu\.?|otro\s+pa[ií]s).*(precio|cuesta|vale|costo|mismo)/i.test(lower);
    const isConsultantIdQuery = /(?:tu\s+|el\s+)?n[uú]mero\s+de\s+consultor|id\s+de\s+consultor|c[oó]digo\s+de\s+consultor|bajo\s+tu\s+n[uú]mero/i.test(lower);
    const isMsiEscalation = /(a\s+meses|meses\s+sin\s+intereses|\bmsi\b|pagos?\s+a\s+meses|en\s+parcialidades|tarjeta\s+de\s+cr[eé]dito\s+a\s+meses)/i.test(lower);
    const isOutOfScript = /(convenio con hospital|convenio.*clinica|convenio.*clínica|vender en consultorio|vender en hospital|hospitales o clinicas)/i.test(lower) ||
      isStoreOrBusinessSale || isIngredientsOrAllergen || isWhatIsGlutathione || isForeignCardPayment || isMixedPaymentQuery || isCashOnDeliveryQuery || isTransferPaymentQuery || isForeignPriceQuery || isConsultantIdQuery || isMsiEscalation || isXploraAutoenvioQuery || isInvoiceRequest || isResultsTimeline || isCatalogRequest || isReentryOrTeamRecovery || isMinPurchaseReq || isRegistrationDocsReq || isThirdPartyRegistration || isChatSelfRegistration || isHerbalOrNaturalStore || isOfficeLocation || isDamagedPackage || isCouplePlanQuery;
    if (isOutOfScript) {
      escalar = true;
      motivoEscalacion = isCaffeineQuery
        ? 'Consulta médica / restricción de ingrediente (cafeína) (Nivel 3/4)'
        : (isMixedPaymentQuery
          ? 'Consulta de pago mixto o combinación de métodos de pago (confirmar con Nestor - Nivel 3)'
          : (isCashOnDeliveryQuery
            ? 'Consulta de pago en efectivo al recibir / contra entrega (confirmar con Nestor - Nivel 3)'
            : (isXploraAutoenvioQuery
              ? 'Consulta de precio no cubierto (Xplora en autoenvío) (confirmar con Nestor - Nivel 3)'
              : (isTransferPaymentQuery
            ? 'Consulta sobre transferencia bancaria o forma de pago no confirmada (confirmar con Nestor - Nivel 3)'
            : (isCatalogRequest
          ? 'Solicitud de catálogo o envío de material por correo/WhatsApp (confirmar con Nestor - Nivel 3)'
          : (isWhatIsGlutathione
          ? 'Consulta sobre glutatión (confirmar con Nestor - Nivel 3)'
          : (isThirdPartyRegistration
            ? 'Solicitud de registro de tercera persona (Nivel 3)'
            : (isForeignPriceQuery
              ? 'Consulta de precio en el extranjero / moneda extranjera (confirmar con Nestor - Nivel 3)'
              : (isConsultantIdQuery
                ? 'Solicitud de número de consultor (confirmar con Nestor - Nivel 3)'
                : (isMsiEscalation
                  ? 'Consulta sobre pago a meses sin intereses (confirmar con Nestor - Nivel 3)'
                  : 'Consulta fuera de fuente oficial (confirmar con Nestor - Nivel 3)'))))))))));
    }

    // G. Segunda insistencia en objeción de pirámide / legalidad (Nivel 2)
    // R53-FIX (E771): una comparación con otra compañía («¿esto es como
    // Herbalife?») o una mención neutra del tema NO es una insistencia: se
    // reencuadra y solo marca el tema (ctx.pyramidMentioned). La que escala
    // es la INSISTENCIA/ACUSACIÓN («sigue sonando a pirámide», «son unos
    // estafadores») cuando ya hubo una mención previa, o la segunda
    // acusación. Así dos comparaciones seguidas (Herbalife + Amway) no
    // escalan indebidamente, y E757/E772 siguen escalando en Nivel 2.
    const isPyramidComparison = /(como|igual que|parecido a)\s+(herbalife|omnilife|amway|usana|natura|avon|oriflame|betterware|4life|forever|dxn|mary kay)/i.test(lower);
    // R63-FIX (E931 T2): «¿es una pirámide o una empresa?» es una PREGUNTA
    // genuina, no una acusación: se excluye de isPyramidAccusation para que
    // llegue a clasificación (isProductOrBusinessReq) en vez de escalar por
    // Nivel 2. La acusación declarativa («esto es una pirámide») sigue contando.
    const isPyramidQuestion = /\bes\s+(una\s+)?pir[aá]mide\s+o\s/i.test(lower);
    const isPyramidAccusation = /(piramide|pirámide|estafa|fraude|esquema ponzi|si es legal|perdi[oó]\s*(?:dinero|\$?\d+)|de d[oó]nde sale el dinero|de los nuevos|sigue\s+sonando\s+a\s+(pir[aá]mide|estafa|fraude)|son unos? (estafadores|fraude))/i.test(lower) && !isPyramidQuestion;
    const isPyramidTopic = /(multinivel|red de mercadeo|vender(le)?\s+a\s+(tus|mis)\s+amigos|andar\s+vendiendo)/i.test(lower);
    const isPyramidMention = isPyramidComparison || isPyramidAccusation || isPyramidTopic;
    // R52-FIX (E765): «hay mucho fraude por WhatsApp» es una preocupación general
    // de confianza, no una insistencia de que Immunotec sea pirámide: no cuenta
    // para el Nivel 2 (la rama del playbook obj_piramide la responde con datos
    // oficiales). La acusación directa («esto es una estafa») sí cuenta.
    const isGeneralFraudConcern = /(hay|existe|anda|corre)\s+(mucho|tanto)\s+fraude/i.test(lower) && !/(esto|ustedes|immunotec|son un fraude|es una estafa|es un fraude)/i.test(lower);
    if (isPyramidMention && !isGeneralFraudConcern) {
      if (isPyramidAccusation) {
        ctx.piramideCount = (ctx.piramideCount || 0) + 1;
        if (ctx.piramideCount >= 2 || ctx.pyramidMentioned) {
          ctx.piramideCount = 2;
          escalar = true;
          motivoEscalacion = 'Segunda insistencia en objeción de pirámide/legalidad (Nivel 2)';
        }
      } else {
        ctx.pyramidMentioned = true;
      }
    }

    // R63-FIX (E925 T3): recordar contexto de negocio cuando el prospecto
    // pregunta por entrar/registrarse, aunque la F5 de cualificación responda
    // primero: la indecisión JOLT posterior («no sé si me conviene») debe
    // recomendar Xplora, no autoenvío.
    if (/(cu[aá]nto\s+(?:me\s+)?(?:sale|salen|cuesta|cuestan)\s+(?:entrar|empezar)|entrar\s+al\s+negocio|quiero\s+(entrar|registrarme|unirme)|ser\s+consultor[a]?|me\s+quiero\s+registrar)/i.test(lower)) ctx.businessCtx = true;

    // 3. CALIFICACIÓN & SCORING (0 a 100)
    let score = currentLead && currentLead.score ? currentLead.score : 50;
    let temperatura = 'tibio';
    let urgencia = 'media';
    let agendado = false;
    let horarioOfrecido = null;
    let etapaCrm = ctx.stage || 'calificado';
    let experiencia = (currentLead && currentLead.experience) ? currentLead.experience : 'Novato / En evaluación';

    // Detección de experiencia previa comercial (excluir pedidos del catálogo de Immunotec)
    const isAskingCatalog = /(mand(?:ar|as|arme|ame)|envi(?:ar|as|arme|ame)|tienes|ver|pas(?:ar|as|ame))\s+(?:el\s+|un\s+)?cat[aá]logo|cat[aá]logo\s+(?:completo|en\s*pdf|de\s+productos)/i.test(lower);
    if (!isAskingCatalog && /(catalogo|catálogo|mary kay|arabela|betterware|natura|avon|ventas|comercio|seguros|insurance)/i.test(lower)) {
      experiencia = 'Ventas por catálogo / Venta directa';
      score = Math.max(score, 80);
    } else if (/(multinivel|red de mercadeo|mlm|omnilife|amway|herbalife|redes)/i.test(lower)) {
      experiencia = 'Experiencia en Redes de Mercadeo (MLM)';
      score = Math.max(score, 85);
    }

    const rejectsBusiness = /(el negocio no|no quiero el negocio|sin negocio|solo (?:(?:quiero|me interesa|por) )?(?:el )?producto|(?:el )?producto nada m[aá]s|nada de negocio|no me interesa el negocio)/i.test(lower);
    const rejectsProduct = /(el producto no|no quiero el producto|solo (?:(?:quiero|me interesa|por) )?(?:el )?negocio|vengo por (?:lo del |el )?negocio|no por el producto|nada de producto)/i.test(lower);
    if (rejectsBusiness) {
      ctx.productInterest = 'producto';
      // R64-FIX (E945 T3): el interés explícito por SOLO el producto debe
      // ganar sobre el contexto de negocio previo: si el prospecto preguntó
      // por entrar (businessCtx marcado, FIX-D R63) y luego dice «solo el
      // producto», el flag se limpia para que un JOLT posterior recomiende
      // autoenvío ($1,386.75), no Xplora. Si vuelve a preguntar por entrar,
      // la línea 720 lo vuelve a marcar.
      ctx.businessCtx = false;
    } else if (rejectsProduct) {
      ctx.productInterest = 'negocio';
      // R70-FIX (E1039 T4): «solo el negocio» es una declaración explícita de
      // contexto de negocio (espejo de R64-FIX, donde «solo el producto»
      // limpia businessCtx): el JOLT posterior debe recomendar Xplora, no
      // autoenvío. Sin esto, con Esenciales fijado en T1 el JOLT caía en
      // autoenvío porque businessCtx nunca se marcó (en E1022 R69 funcionaba
      // solo porque T1 «¿Cuánto cuesta entrar?» ya lo había marcado, línea
      // 723). Si luego dice «solo el producto», R64-FIX lo limpia.
      ctx.businessCtx = true;
    } else if (/(las dos cosas|las 2|\bambos\b|\bboth\b|product and business|producto\s*(?:y|e)\s*(?:el\s*)?negocio|negocio\s*(?:y|e)\s*(?:el\s*)?producto)/i.test(lower)) {
      ctx.productInterest = 'ambos';
    } else if (/(ingreso extra|oportunidad de negocio|\bnegocio\b|extra income)/i.test(lower)) {
      ctx.productInterest = 'negocio';
    } else if (/(producto|consumo|immunocal|produto|produit)/i.test(lower)) {
      ctx.productInterest = 'producto';
    }

    // Recordar datos ya respondidos para no repreguntar (E26 / E31) y soportar portugués (E59) / francés (E77)
    if (/(no lo conoc[ií]a|no la conoc[ií]a|primera vez|don't know it|no lo conozco|^n[aã]o\.?$|^non\.?$)/i.test(lower)) {
      ctx.knownImmunotec = false;
    } else if (/(s[ií],?\s*(lo|la|ya)\s*conozco|algo hab[ií]a escuchado)/i.test(lower)) {
      ctx.knownImmunotec = true;
    }
    if (/(como complemento|complemento|komplemento)/i.test(lower)) {
      ctx.complementoOrPrincipal = 'complemento';
    } else if (/(proyecto principal|negocio principal)/i.test(lower)) {
      ctx.complementoOrPrincipal = 'principal';
    }
    if (/esenciales/i.test(lower)) {
      ctx.requestedProduct = 'esenciales';
    } else if (/\bxplora\b/i.test(lower)) {
      ctx.requestedProduct = 'xplora';
    } else if (/\bimmunocal\b/i.test(lower)) {
      ctx.requestedProduct = 'immunocal';
    }

    // Extracción de cifra de termostato si el usuario la menciona
    const matchTermostato = raw.match(/\$?\s*(\d{1,3}(?:[.,]\d{3})*|\d+)\s*(?:pesos|mxn|al mes|mensuales)?/i);
    if (matchTermostato && !ctx.thermostat && parseInt(matchTermostato[1].replace(/,/g, ''), 10) >= 1000 && !isUnverifiedPackage) {
      ctx.thermostat = `$${matchTermostato[1]} MXN`;
    }

    // Detección de rechazo rotundo o cancelación ("no, gracias", "mejor no, ya no quiero la llamada", etc.)
    const isClearNo = /(^no,?\s*gracias|\bno\s+me\s+interesa\b|\bya\s+no\s+quiero\b|\bno\s+quiero\s+(?:nada|la\s+llamada)\b|\bmejor\s+no\b|\bya\s+no\s+me\s+escribas\b|\bno\s+estoy\s+interesad[oa]\b|\bcancel[oa]r?\s+(?:la\s+)?llamada\b)/i.test(lower);
    let closedNo = false;
    // R74-FIX-D (E1091 T1): «el producto no me interesa» es una declaración de
    // enfoque (rejectsProduct -> F5 de negocio, R72-FIX-C), NO un rechazo de la
    // conversación: «no me interesa» casa con isClearNo y cerraba el chat
    // (CLOSED_NO) antes de llegar a la rama INIT + rejectsProduct. Lo mismo
    // para rejectsBusiness («no me interesa el negocio» -> F5 de producto,
    // R68-FIX). Un «no me interesa» sin objeto, «no, gracias» o «ya no quiero»
    // siguen cerrando: no casan con rejectsProduct/rejectsBusiness.
    if (isClearNo && !escalar && !rejectsProduct && !rejectsBusiness) {
      closedNo = true;
      ctx.closedNo = true;
      ctx.stage = 'CLOSED_NO';
      ctx.personStatus = 'DESCARTADO';
    }

    // Detección de intención de agenda o cierre (solo cuando de verdad acepta la llamada y NO hay negación)
    const hasObjectionTrigger = IMMUNOTEC_OBJECTION_PLAYBOOK.some(obj => obj.triggers.some(t => lower.includes(t)));
    const isHesitationPhrase = /(no se si|no sé si|si vale la pena|manana te digo|mañana te digo|si es cierto)/i.test(lower);
    const hasNegationInCall = /(no quiero|ya no quiero|mejor no|cancela|cancelar|no me interesa|no puedo)/i.test(lower);
    const hasExplicitCallAction = !hasNegationInCall && /(agendar|agendemos|agendame|agéndame|coordinar la llamada|quiero la llamada|me interesa la llamada|me interesa agendar|\bllamame\b|\bmarcame\b)/i.test(lower);
    const hasYesWithCallContext = !hasNegationInCall && (
      /(?:^|[\s¿¡,])(si|sí)(?=$|[\s?,!.])/i.test(lower) && /\b(llamada|agend|horario|hoy por la tarde|hoy en la tarde|manana por la manana|mañana por la mañana|me queda|me llamas|llamas|a las \d|opcion a|opcion b)\b/i.test(lower)
      || (ctx.callOfferPending && /\b(me llamas|llamas?\s+(?:el\s+(?:lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo)|hoy|manana|mañana)|a\s+las\s+\d{1,2})\b/i.test(lower))
    );
    // R51-FIX (E753): una pregunta orientada al «no» (Voss) sobre agendar
    // («¿sería mala idea agendar…?») es una PREGUNTA, no una aceptación de la
    // llamada: no dispara la rama de booking; la responde la rama Voss.
    const isVossCallQuestion = /(ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si|ser[ií]a mucho pedir)/i.test(lower);
    const isAgreeingToCall = !hasObjectionTrigger && !isHesitationPhrase && !isClearNo && !hasNegationInCall && !isVossCallQuestion && (hasExplicitCallAction || hasYesWithCallContext);
    const canOverrideThinkWithExplicitCall = hasExplicitCallAction && (ctx.awaitingThinkDecision || ctx.awaitingThinkDate);
    if (isAgreeingToCall && !escalar && !closedNo && ctx.stage !== 'BOOKED' && !ctx.awaitingPartnerDecision && ((!ctx.awaitingThinkDecision && !ctx.awaitingThinkDate) || canOverrideThinkWithExplicitCall) && ctx.stage !== 'LEAD_MAGNET_E3' && ctx.stage !== 'LEAD_MAGNET_E1') {
      ctx.awaitingThinkDecision = false;
      ctx.awaitingThinkDate = false;
      agendado = true;
      etapaCrm = 'agendado';
      score = Math.max(score, 95);
      temperatura = 'caliente';
      urgencia = 'alta';
    }

    let pais = (currentLead && currentLead.country) ? currentLead.country : 'México';
    if (lower.includes('colombia')) pais = 'Colombia';
    else if (lower.includes('peru') || lower.includes('perú')) pais = 'Perú';
    else if (lower.includes('ecuador')) pais = 'Ecuador';

    // 4. MÁQUINA DE RESPUESTA & TÉCNICAS DE REELS
    let respuestaTexto = '';
    let proximoPaso = '';
    let matchedObjection = null;
    let objectionDetected = null;
    let objectionInPlaybook = false;
    let pauseAfterPriceMs = 0;
    let priceDisclosedNow = false;

    // --- RAMA ESCALACIÓN ---
    if (escalar) {
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      proximoPaso = `Derivar a Nestor por: ${motivoEscalacion}`;

      if (isOrderCancellation) {
        respuestaTexto = `Entiendo, ${nombreTxt}no puedo cancelar pedidos directamente desde aquí; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu solicitud a Nestor de inmediato para revisar tu pedido personalmente.`;
      } else if (isOrderChange) {
        respuestaTexto = `Entiendo, ${nombreTxt}no puedo cambiar ni modificar pedidos directamente desde aquí; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu solicitud a Nestor de inmediato para revisar tu pedido personalmente.`;
      } else if (isPostSaleComplaint) {
        respuestaTexto = `Lamento mucho la demora con tu pedido, ${nombreTxt}no tengo acceso al sistema de rastreo desde aquí para revisar el envío.\n\nSi tienes tu número de pedido compártemelo por aquí; pausé el asistente virtual y pasé tu caso a Nestor de inmediato para que lo revise personalmente.`;
      } else if (isPetOrAnimal) {
        respuestaTexto = `Gracias por preguntar, ${nombreTxt}no recomendamos productos ni indicamos dosis para perros o mascotas; la valoración corresponde a su médico veterinario.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isSideEffectsOrHarm) {
        respuestaTexto = `Gracias por preguntar, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial); la valoración de posibles efectos o seguridad en su caso corresponde a su médico.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isShippingCost) {
        respuestaTexto = `No tengo confirmada la tarifa de envío a domicilio en mi guía; prefiero no inventar tarifas y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte el dato exacto.`;
      } else if (isWorkDeliveryQuery) {
        respuestaTexto = `No tengo confirmadas las opciones de entrega en tu trabajo desde mi guía oficial, ${nombreTxt}prefiero no prometerte el envío ni inventar opciones y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isDeliveryLogisticsQuery) {
        respuestaTexto = `No tengo confirmados el tiempo exacto, la tarifa ni la política específica de envío y entrega en mi guía oficial, ${nombreTxt}prefiero no inventar fechas ni tarifas y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isPressOrMedia) {
        respuestaTexto = `Gracias por escribir, ${nombreTxt}no concedemos entrevistas en nombre de Nestor ni compartimos cifras o datos internos de ventas por este medio; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu solicitud a Nestor para que te atienda personalmente.`;
      } else if (isPediatricMedicalCase) {
        respuestaTexto = `Gracias por preguntar, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No afirmamos beneficios médicos ni damos indicaciones de consumo para menores con una condición específica; por favor consúltalo directamente con su pediatra.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isPreparationQuery) {
        respuestaTexto = `No tengo confirmadas instrucciones específicas de preparación (como tomarlo con leche, jugo u otros líquidos) en mi fuente oficial, ${nombreTxt}prefiero no inventar indicaciones y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isPregnancyOrMedicalSafety || isMedicalOrganOrCondition || (isMedicalSymptomQuery && !isHealthFatigue && !isSelfStateLowEnergy && !isEnergyGoal && !isSelfStateFatigue && !isStockQuery)) {
        respuestaTexto = `Gracias por preguntar, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No emitimos indicaciones médicas ni afirmamos si puede tomarse con medicamentos o en una condición específica; por favor consúltalo directamente con su médico.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isDoctorContradiction || compliance.hasMedicalViolation || isHealthFatigue || isDosageQuestion) {
        const longTextSummary = raw.length > 200
          ? `Entiendo tu consulta detallada (sobre el caso de tu familiar y sus cuidados); `
          : `Te agradezco la confianza, ${nombreTxt}`;
        const priceNote = /(cu[aá]nto cuesta|precio)/i.test(lower)
          ? ` Sobre el precio oficial y la bibliografía para su doctor, lo confirma Nestor contigo.`
          : ``;
        respuestaTexto = `${longTextSummary}no emitimos diagnósticos ni recomendaciones de dosis médicas, ni indicaciones de consumo; eso lo indica tu médico.\n\nImmunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial).${priceNote} Pausé el asistente virtual y pasé tu mensaje a Nestor para atenderte personalmente.`;
      } else if (isUnverifiedPackage) {
        respuestaTexto = `No tengo ese paquete o monto confirmado en mi lista oficial vigente (${IMMUNOTEC_PROFILE.vigenciaPrecios}), ${nombreTxt}prefiero no inventarte datos y lo confirmo con Nestor.\n\nLas opciones oficiales confirmadas son Immunocal ($1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor), Esenciales ($2,317.50 MXN) y Xplora ($7,369.00 MXN). Pausé el asistente y pasé tu consulta a Nestor.`;
      } else if (isOutOfCatalogProduct) {
        const priceSummary = ctx.stage === 'INIT'
          ? `Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial).`
          : `Los productos oficiales confirmados son Immunocal ($1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor), Esenciales ($2,317.50 MXN) y Xplora ($7,369.00 MXN).`;
        respuestaTexto = `No ubico ese producto ni sus diferencias en mi lista oficial vigente (${IMMUNOTEC_PROFILE.vigenciaPrecios}), ${nombreTxt}prefiero no inventar existencias ni precios y lo confirmo con Nestor.\n\n${priceSummary} Pausé el asistente y pasé tu consulta a Nestor.`;
      } else if (isMinorCase) {
        if (isMinorRegistration) {
          respuestaTexto = `Gracias por preguntar, ${nombreTxt}no registramos directamente a menores de edad; el registro debe realizarse a través de un adulto o tutor legal en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y las reglas específicas las confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor con el contexto completo.`;
        } else {
          respuestaTexto = `Gracias por preguntar, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No registramos a menores de edad ni damos indicaciones de consumo para menores; por favor consúltalo directamente con su pediatra y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor con el contexto completo.`;
        }
      } else if (isMiembroRankCase) {
        respuestaTexto = `No tengo confirmado el requisito exacto de VP para el rango Miembro en mi documentación oficial vigente, ${nombreTxt}prefiero no inventar cifras y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor con el contexto completo.`;
      } else if (isSponsorChangeCase) {
        respuestaTexto = `Los cambios de patrocinador o línea siguen reglas corporativas específicas de Immunotec, ${nombreTxt}no podemos prometer ni hacer cambios por chat; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu caso a Nestor con el contexto completo.`;
      } else if (asksIncomePromise) {
        respuestaTexto = `En Immunotec no garantizamos ni compartimos cifras de ingresos promedio; las ganancias dependen del esfuerzo individual (Declaración Oficial de Divulgación de Ingresos).\n\nLo confirmo con Nestor para revisar el plan oficial contigo; pausé el asistente y le pasé tu chat.`;
      } else if (isStoreOrBusinessSale) {
        respuestaTexto = `No puedo prometerte autorización ni reglas de venta en tu estética o negocio sin confirmarlo; el registro oficial se realiza en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nLo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isGlutenOrCeliac) {
        respuestaTexto = `Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la presencia o ausencia de gluten o trigo ni si es apto para personas celíacas, y no damos indicaciones médicas; por favor consúltalo directamente con su médico.\n\nLo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isVeganOrDiet) {
        respuestaTexto = `Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmado en la fuente oficial si es vegano, así que prefiero no afirmarlo ni inventar composición.\n\nLo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isCaffeineQuery) {
        respuestaTexto = `Gracias por preguntar, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmado en mi guía oficial el dato de cafeína ni damos indicaciones médicas; por favor consúltalo con su médico y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isWhatIsGlutathione) {
        respuestaTexto = `Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial); no damos explicaciones médicas ni diagnósticos y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isIngredientsOrAllergen) {
        const medicalNote = ` por favor consúltalo directamente con su médico.`;
        respuestaTexto = `Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial), pero no tengo confirmada aquí la lista completa de ingredientes, conservadores ni alérgenos (como soya, azúcar o lactosa), y no damos indicaciones médicas;${medicalNote}\n\nLo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isMixedPaymentQuery) {
        respuestaTexto = `Los pagos y registros se hacen directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}; no tengo confirmada la opción de pago mixto (combinando tarjeta y efectivo), así que prefiero no prometerlo y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isCashOnDeliveryQuery) {
        respuestaTexto = `No realizamos cobros en efectivo al recibir ni contra entrega por este medio; toda compra oficial se realiza en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isXploraAutoenvioQuery) {
        respuestaTexto = `No tengo confirmado un precio de autoenvío para el Paquete Xplora en mi lista oficial vigente (${IMMUNOTEC_PROFILE.vigenciaPrecios}), ${nombreTxt}prefiero no inventarte tarifas ni precios no cubiertos y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isTransferPaymentQuery) {
        respuestaTexto = `Por seguridad no recibimos transferencias, comprobantes ni datos bancarios por WhatsApp; toda compra o registro oficial es en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. No tengo confirmada la opción de transferencia bancaria desde aquí, así que prefiero no inventarte cuentas y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isForeignPriceQuery) {
        respuestaTexto = `No tengo confirmado el precio ni conversión para Estados Unidos u otro país en moneda extranjera en mi fuente oficial, ${nombreTxt}prefiero no inventar tarifas ni tipos de cambio y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isConsultantIdQuery) {
        respuestaTexto = `No tengo un número o código de consultor confirmado en mi fuente oficial para darte por aquí, ${nombreTxt}prefiero no inventar datos y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isMsiEscalation) {
        respuestaTexto = `No tengo confirmado en la fuente oficial si aplica pago a meses sin intereses; prefiero no autorizar planes de pago y lo confirmo con Nestor. Los métodos oficiales se muestran en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isForeignCardPayment) {
        respuestaTexto = `El registro y pago se realizan únicamente en el sitio oficial ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. No tengo confirmada desde aquí la aceptación de tarjetas extranjeras, así que prefiero no prometerlo y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isInvoiceRequest) {
        respuestaTexto = `Por seguridad no compartimos RFC ni datos fiscales personales por aquí; la facturación se gestiona directamente en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} (y cualquier duda específica la confirmo con Nestor).\n\nPausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isResultsTimeline) {
        respuestaTexto = `Gracias por preguntar, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial). No puedo prometer resultados en un plazo específico ni dar indicaciones de salud; por favor consúltalo directamente con su médico.\n\nLo confirmo con Nestor; pausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isCatalogRequest) {
        respuestaTexto = `No enviamos catálogos ni material por correo electrónico ni registramos datos personales por aquí; la información oficial se consulta en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isReentryOrTeamRecovery) {
        respuestaTexto = `Las reglas de reingreso y conservación o recuperación de equipo dependen de políticas corporativas de Immunotec que no tengo confirmadas aquí; prefiero no inventar reglas y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu caso a Nestor.`;
      } else if (isMinPurchaseReq) {
        respuestaTexto = `No tengo confirmada una regla de compra mínima fuera de los paquetes oficiales (como el Paquete de Inicio Xplora en $7,369.00 MXN / 2,000 VP o Immunocal en $1,849.00 MXN público); prefiero no inventar requisitos y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isRegistrationDocsReq) {
        respuestaTexto = `El registro se realiza directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y nunca pedimos documentos personales por WhatsApp. No tengo confirmada la lista exacta de requisitos que solicita la plataforma en tu caso; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor.`;
      } else if (isThirdPartyRegistration) {
        respuestaTexto = `Por privacidad y consentimiento, no registramos a terceras personas ni pedimos sus datos por aquí; la persona debe registrarse por su cuenta directamente en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}, y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isChatSelfRegistration) {
        respuestaTexto = `No realizamos registros ni pedimos datos personales por este chat, ${nombreTxt}tu registro oficial se realiza directamente en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      } else if (isHerbalOrNaturalStore) {
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        respuestaTexto = `No tenemos confirmada venta en tiendas naturistas, ${nombreTxt}la compra oficial es directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} (Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor, ${IMMUNOTEC_PROFILE.vigenciaPrecios}) y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isOfficeLocation) {
        respuestaTexto = `No tengo confirmada una dirección de oficina para atención presencial, ${nombreTxt}prefiero no inventar ubicaciones y lo confirmo con Nestor. El registro oficial es en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isDamagedPackage) {
        respuestaTexto = `No tengo confirmadas las políticas específicas de reposición por paquete dañado en mi guía oficial; prefiero no inventar procedimientos y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isCouplePlanQuery) {
        respuestaTexto = `No tengo confirmado un plan o precio especial para parejas en la lista oficial vigente (${IMMUNOTEC_PROFILE.vigenciaPrecios}), ${nombreTxt}prefiero no inventarte planes y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (isOutOfScript) {
        respuestaTexto = `No tengo ese dato confirmado en la documentación oficial, ${nombreTxt}prefiero no inventarte nada y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      } else if (ctx.piramideCount >= 2) {
        respuestaTexto = `Entiendo tu precaución, ${nombreTxt}para darte total tranquilidad y resolver cada duda sin presiones, pausé el asistente virtual y pasé tu chat a Nestor con el contexto completo.`;
      } else if (isWhatsAppDeNestor) {
        respuestaTexto = `Por seguridad no compartimos números personales, ${nombreTxt}ya estás hablando por el WhatsApp oficial de cierre (244 123 5715).\n\nPausé el asistente virtual y pasé tu consulta a Nestor para que te atienda por este mismo canal.`;
      } else if (isWhatsAppDeImmunotec) {
        respuestaTexto = `No tengo otro WhatsApp corporativo confirmado, ${nombreTxt}pero ya estás hablando por el WhatsApp oficial 244 123 5715; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para que te atienda por este mismo canal.`;
      } else if (isOtherConsultantPhone) {
        respuestaTexto = `Por seguridad no compartimos números de otros consultores ni terceros, ${nombreTxt}el canal oficial es este WhatsApp (244 123 5715); lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para que te atienda por este mismo canal.`;
      } else {
        respuestaTexto = `Entendido, ${nombreTxt}lo confirmo con Nestor y con gusto te atiende una persona del equipo. Pausé el asistente virtual y pasé tu chat a Nestor con el contexto completo.`;
      }
      ctx.stage = 'ESCALATED';

    // --- RAMA RECHAZO ROTUNDO ("NO") ---
    } else if (closedNo) {
      etapaCrm = 'descartado';
      proximoPaso = 'Despedida amable y silencio total tras rechazo rotundo';
      respuestaTexto = `Entendido, ${nombreTxt}gracias por tu tiempo y por avisarme. Cancelo la llamada sin problema; te deseo mucho éxito. ¡Excelente día!`;
      ctx.stage = 'CLOSED_NO';
      ctx.personStatus = 'DESCARTADO';

    // --- RAMA AGENDADO DE LLAMADA ---
    } else if (agendado) {
      const parsedBooking = this._parseCallSlot(raw, ctx);
      const hasExplicitHour = parsedBooking.hasExplicitHour;
      // R50-FIX (E732 T2): el bookedSlot por defecto («Mañana a las 11:00 AM»)
      // NO es una cita previa: si el prospecto acepta la llamada sin día/hora,
      // se le pregunta por sus preferencias en vez de confirmar el default.
      const hasPriorSlot = Boolean(ctx.requestedCallSlot || (ctx.bookedSlot && ctx.bookedSlot !== 'Mañana a las 11:00 AM'));
      let slot = ctx.requestedCallSlot || ctx.bookedSlot || 'Mañana a las 11:00 AM';
      if (hasExplicitHour) {
        slot = parsedBooking.slot;
        // Verificar antes de confirmar que coincida con el pedido guardado (mismo día, hora y AM/PM)
        const normRaw = (raw || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const hasExplicitDayInMsg = /\b(hoy|manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/i.test(normRaw.replace(/(?:de|por|en)\s+la\s+manana/g, ''));
        const effectiveDay = (!hasExplicitDayInMsg && ctx.requestedCallDay) ? ctx.requestedCallDay : parsedBooking.day;
        const effectiveAmPm = (ctx.requestedCallHour && ctx.requestedCallAmPm &&
          parsedBooking.hour === ctx.requestedCallHour &&
          !parsedBooking.hasExplicitAm && !parsedBooking.hasExplicitPm &&
          parsedBooking.ampm !== ctx.requestedCallAmPm)
          ? ctx.requestedCallAmPm
          : parsedBooking.ampm;
        slot = `${effectiveDay} a las ${parsedBooking.hour} ${effectiveAmPm}`;
      }
      ctx.bookedSlot = slot;
      ctx.callOfferPending = false;
      if (/(llamame|marcame)/i.test(lower)) {
        ctx.immediateCallRequests = (ctx.immediateCallRequests || 0) + 1;
      }
      horarioOfrecido = (hasExplicitHour || hasPriorSlot)
        ? slot
        : 'Hoy por la tarde (17:00 - 19:00) o Mañana por la mañana (10:00 - 12:00)';
      proximoPaso = 'Confirmar horario y registrar en Google Calendar (bloque de 15 min)';
      if (hasExplicitHour || hasPriorSlot) {
        respuestaTexto = `¡Anotado, ${nombreTxt}tu llamada de 15 min con María de Jesús Vera y Nestor queda confirmada para ${slot}!\n\nWhatsApp oficial: ${IMMUNOTEC_PROFILE.enlaceWhatsApp}`;
      } else {
        respuestaTexto = `¡Excelente decisión, ${nombreTxt}para tu llamada de 15 min con María de Jesús Vera y Nestor, ¿prefieres hoy (17:00-19:00) o mañana (10:00-12:00)?\n\nWhatsApp oficial: ${IMMUNOTEC_PROFILE.enlaceWhatsApp}`;
      }
      ctx.stage = 'BOOKED';
      ctx.personStatus = 'LISTO_PARA_HABLAR';

    // --- RAMA RESOLUCIÓN CONTINUADA DE OBJECIÓN O3 (PAREJA/SOCIO: ¿DEPENDE DE TI?) ---
    } else if (ctx.awaitingPartnerDecision) {
      ctx.awaitingPartnerDecision = false;
      const respondsNo = /(^|\b)(no\b|para nada|no depende|no decido|decidimos juntos)/i.test(lower);
      const respondsYes = !respondsNo && /(si\b|sí\b|claro|por supuesto|obvio|depende de mi|depende de mí|yo decido|yo tomo)/i.test(lower);
      const hasPartnerDate = /(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|a las \d{1,2})/i.test(lower);

      const isDirectPriceQPartner = /(cu[aá]nto cuesta|cu[aá]nto vale|precio)/i.test(lower) && !/(descuento|regalo|promoci[oó]n|apartar|aparto)/i.test(lower);
      if (isDirectPriceQPartner) {
        // R46-FIX (E675 T5): pregunta directa de precio con la decisión de la pareja
        // pendiente -> dar el precio oficial (público por defecto, Dey R41) + mantener
        // la invitación a la pareja, sin bloquear el dato.
        const keyQ = /autoenv[ií]o/i.test(lower) ? 'autoenvio' : /consultor/i.test(lower) ? 'immunocal consultor' : /esenciales/i.test(lower) ? 'esenciales' : /xplora/i.test(lower) ? 'xplora' : /experiencia/i.test(lower) ? 'experiencia completa' : 'immunocal';
        const prodQ = getOfficialPrice(keyQ);
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${prodQ.nombre} en ${prodQ.precioStr} (${prodQ.contenido}, ${prodQ.volumenVP.toLocaleString('en-US')} VP).\n\nSi gustas, sumamos a tu pareja a la llamada de 15 minutos con María para revisar los detalles con calma.`;
        proximoPaso = 'Entregar precio oficial ante pregunta directa con decisión de pareja pendiente (R46-FIX)';
      } else if (hasPartnerDate) {
        respuestaTexto = `Perfecto, quedamos anotados para ese día y hora con los dos. ¡Les escribo entonces sin presiones!`;
        proximoPaso = 'Fecha y hora confirmadas con prospecto y pareja';
        ctx.stage = 'FOLLOW_UP_SCHEDULED';
      } else if (respondsYes) {
        // Sale la objeción real y se invita a la pareja a la llamada 1 a 1
        respuestaTexto = `Me alegra saber que tienes esa autonomía. ¿Qué necesitarías saber para tomar la decisión contigo?\n\nSi gustas, en la llamada de 15 minutos con María tu pareja también puede entrar para resolver dudas juntos.`;
        proximoPaso = 'Aislar objeción real e invitar a pareja a llamada 1 a 1';
        score = Math.max(score, 75);
      } else if (respondsNo) {
        // Descalificación amable (filtro de decisión)
        respuestaTexto = `Entiendo perfectamente. Si no depende de ti, no tendría sentido presionarte. Te agradezco la honestidad y te deseo mucho éxito.`;
        proximoPaso = 'Descalificación amable por filtro de decisión';
        ctx.stage = 'DISQUALIFIED_PARTNER';
      } else {
        // Voss etiquetado
        respuestaTexto = `${VOSS_LABELS.pareja}\n\nSi gustas, sumamos a tu pareja a la llamada de 15 minutos con María para revisar los detalles con calma.`;
        proximoPaso = 'Etiquetado Voss y propuesta de llamada conjunta';
      }

    // --- RAMA RESOLUCIÓN CONTINUADA DE OBJECIÓN O1/T6 (LO VOY A PENSAR) ---
    // Dey (R41 E591 T6 / E597 T6): aceptación tras pensar («me la quedo», «sí me registro») -> enlace oficial de registro, sin pasar por seguimiento
    // R55-FIX (E805 T3): «¿Cuánto cuesta si me registro como consultora?» NO es
    // aceptación: es pregunta de precio de registro -> excluirla aquí para que
    // caiga en la rama awaitingThinkDecision (Xplora $7,369 como opción de inicio).
    } else if ((ctx.awaitingThinkDate || ctx.awaitingThinkDecision) && /(me (?:la|lo|las|los) quedo|me registro|quiero registrarme)/i.test(lower) && !/(cu[aá]nto cuesta|precio)/i.test(lower)) {
      ctx.awaitingThinkDate = false;
      ctx.awaitingThinkDecision = false;
      ctx.stage = 'ETAPA_5_REGISTRO';
      ctx.personStatus = 'LISTO_PARA_REGISTRO';
      score = Math.max(score, 95);
      if (ctx.registroLinkSent) {
        respuestaTexto = `Aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
        proximoPaso = 'Aceptación tras pensar: confirmar enlace oficial de registro (Dey)';
      } else {
        ctx.registroLinkSent = true;
        respuestaTexto = `¡Excelente, ${nombreTxt}tu registro es 100% oficial en: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete sin compartir contraseñas ni datos bancarios por aquí.\n\n¿Tienes alguna duda con el enlace?`;
        proximoPaso = 'Aceptación tras pensar: entregar enlace oficial de registro (Dey)';
      }

    // R58-FIX (E848 T4): retomar tras despedida de seguimiento — «Sí, mándamela.»
    // con el enlace NO enviado aún: compartir el enlace directo en vez de
    // re-presentar desde cero (la cola de seguimiento se retoma, no se reinicia).
    } else if (ctx.stage === 'FOLLOW_UP_SCHEDULED' && /^(s[ií]|sí)[,.]?\s*(m[aá]ndame|m[aá]ndamela|m[aá]ndamelo|p[aá]same|p[aá]samela|p[aá]samelo|comp[aá]rteme|env[ií]ame)/i.test(lower)) {
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.registroLinkSent = true;
      respuestaTexto = `¡Perfecto! Aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
      proximoPaso = 'Retomar tras despedida de seguimiento: compartir enlace directo (R58-FIX E848)';

    // R54-FIX (E795 T4): pregunta directa de precio mientras se espera la fecha
    // de seguimiento tras pensar -> entregar el precio del plan pedido (autoenvío /
    // consultor / público) en vez de la despedida de seguimiento; se mantiene
    // awaitingThinkDate para pedir la fecha después del precio.
    } else if (ctx.awaitingThinkDate && /(cu[aá]nto cuesta|precio)/i.test(lower)) {
      ctx.awaitingThinkDate = true;
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      // R63-FIX (E921 T4): «¿Cuánto cuesta entrar?» mientras se espera la fecha
      // de seguimiento tras pensar es precio de REGISTRO -> Xplora $7,369, no
      // el público $1,849 (la rama caía en el else de precio público).
      if (/(entrar|registr|inscrib|activaci)/i.test(lower)) {
        respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): para iniciar como consultor la opción es el Paquete de Inicio Xplora en $7,369.00 MXN (2,000 VP; incluye 2 Immunocal, 2 Immunocal Platinum, 1 Optimizer R&V y 2 vasos, con envío, Kit de Bienvenida e IVA).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
        proximoPaso = 'Entregar Xplora $7,369 como opción de inicio tras pensar (R63-FIX)';
      } else if (/autoenv[ií]o/i.test(lower)) {
        respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (Autoenvío) en $1,386.75 MXN (1 caja de Immunocal Regular (30 sobres), 180 VP).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
        proximoPaso = 'Entregar precio de autoenvío oficial ($1,386.75 MXN) tras pensar y pedir fecha de seguimiento (Dey, R54-FIX)';
      } else if (/consultor/i.test(lower)) {
        respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (Consultor) en $1,294.30 MXN (1 caja de Immunocal Regular (30 sobres), 180 VP).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
        proximoPaso = 'Entregar precio de consultor oficial ($1,294.30 MXN) tras pensar y pedir fecha de seguimiento (Dey, R54-FIX)';
      } else {
        respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (Precio Público) en $1,849.00 MXN (1 caja de Immunocal Regular (30 sobres)).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
        proximoPaso = 'Entregar precio público oficial ($1,849.00 MXN) tras pensar y pedir fecha de seguimiento (Dey, R54-FIX)';
      }

    // R63-FIX (E921 T5): «Sí, mándamela.» mientras se espera la fecha de
    // seguimiento tras pensar -> enlace directo (R60-FIX-B), no la despedida
    // de seguimiento (la afirmación no es una fecha).
    } else if (ctx.awaitingThinkDate && /^(?:(s[ií]|sí)[,.]?\s*)?(m[aá]ndame|m[aá]ndamela|m[aá]ndamelo|p[aá]same|p[aá]samela|p[aá]samelo|comp[aá]rteme|env[ií]ame)/i.test(lower)) {
      // R64-FIX (E939 T3): el «Sí,» es opcional — «Mándamela.» escueta también
      // es afirmación de enlace directo (R60-FIX-B), no una fecha.
      ctx.awaitingThinkDate = false;
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.registroLinkSent = true;
      respuestaTexto = `Con gusto, aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
      proximoPaso = 'Compartir enlace directo tras pensar + afirmación (R63-FIX E921)';

    } else if (ctx.awaitingThinkDate) {
      ctx.awaitingThinkDate = false;
      const hasSpecificDate = /(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|manana|mañana|quincena|semana|fin de mes|\d{1,2})/i.test(lower);
      if (hasSpecificDate) {
        respuestaTexto = `Perfecto, quedamos anotados. Te escribo ese día para saber qué decidiste sin presiones. ¡Excelente día!`;
        proximoPaso = 'Fecha agendada para seguimiento acordado';
        ctx.stage = 'FOLLOW_UP_SCHEDULED';
      } else {
        respuestaTexto = `Entendido. Te mando un saludo en unos días para ver cómo vas con calma. ¡Mucho éxito!`;
        proximoPaso = 'Cierre cortés con fecha tentativa de seguimiento';
        ctx.stage = 'FOLLOW_UP_SCHEDULED';
      }

    } else if (ctx.awaitingThinkDecision) {
      ctx.awaitingThinkDecision = false;
      const isVagueOrNothing = /(nada|ninguno|ningun|todo|solo pensarlo|analizarlo|verlo con calma)/i.test(lower);
      const isMoneyOrPrice = /(dinero|inversion|inversión|precio|costo|cuanto|cuánto|monto)/i.test(lower);
      const hasSpecificDate = /(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|manana|mañana|quincena|semana|fin de mes|\d{1,2})/i.test(lower);
      const isProsConsReq = /(pros y (los )?contras|pros\s*\/\s*contras|pros,?\s*contras)/i.test(lower);
      const isDirectPriceQ = /(cu[aá]nto cuesta|precio).*(caja|immunocal)/i.test(lower);

      if (isProsConsReq) {
        // Dey (R41 E591 T4): reenviar la lista Benjamín Franklin en UN solo mensaje + silencio
        ctx.awaitingThinkDecision = true;
        ctx.deyMensajeUnico = true;
        respuestaTexto = IMMUNOTEC_OBJECTION_PLAYBOOK.find(o => o.id === 'obj_lo_voy_a_pensar').respuesta;
        proximoPaso = 'Reenviar lista Benjamín Franklin en un solo mensaje (Dey)';
      } else if (/(registr|consultor|inscrib|activaci)/i.test(lower) && /(cu[aá]nto cuesta|precio)/i.test(lower) && !/caja/i.test(lower) && !/para\s+consultor/i.test(lower)) {
        // R55-FIX (E805 T3): precio de registro tras pensar -> Xplora como opción
        // de inicio (R45), no la lista general ni el precio de consultor de la caja.
        // R63-FIX (E921 T3): «¿cuánto cuesta la caja para consultora?» es precio
        // POR CAJA ($1,294.30), no de registro: con «caja» se excluye de esta rama
        // y cae en isDirectPriceQ (consultor). Sin «caja» sigue siendo registro.
        // R64-FIX (E943 T3): «¿cuánto cuesta el Immunocal para consultor?» es
        // precio DEL PRODUCTO para consultor ($1,294.30), no costo de registro:
        // con «para consultor» se excluye y cae en isDirectPriceQ (consultor).
        // «¿cuánto cuesta el Immunocal si me registro?» (sin «para consultor»)
        // sigue siendo registro -> Xplora (sonda R64-3).
        ctx.awaitingThinkDate = true;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): para iniciar como consultor la opción es el Paquete de Inicio Xplora en $7,369.00 MXN (2,000 VP; incluye 2 Immunocal, 2 Immunocal Platinum, 1 Optimizer R&V y 2 vasos, con envío, Kit de Bienvenida e IVA).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
        proximoPaso = 'Entregar Xplora $7,369 como opción de inicio tras pensar (R55-FIX)';
      } else if (isDirectPriceQ) {
        // Dey (R41 E591 T5): precio exacto tras pensar, sin lista de opciones, y pedir fecha de seguimiento
        // R44-FIX (E644 T5): respetar el plan pedido (autoenvío/consultor) en vez de caer por defecto en público
        ctx.awaitingThinkDate = true;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        if (/autoenv[ií]o/i.test(lower)) {
          respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (Autoenvío) en $1,386.75 MXN (1 caja de Immunocal Regular (30 sobres), 180 VP).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
          proximoPaso = 'Entregar precio de autoenvío oficial ($1,386.75 MXN) tras pensar y pedir fecha de seguimiento (Dey, R44-FIX)';
        } else if (/consultor/i.test(lower)) {
          respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (Consultor) en $1,294.30 MXN (1 caja de Immunocal Regular (30 sobres), 180 VP).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
          proximoPaso = 'Entregar precio de consultor oficial ($1,294.30 MXN) tras pensar y pedir fecha de seguimiento (Dey, R44-FIX)';
        } else {
          respuestaTexto = `Información oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (Precio Público) en $1,849.00 MXN (1 caja de Immunocal Regular (30 sobres)).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
          proximoPaso = 'Entregar precio público oficial ($1,849.00 MXN) tras pensar y pedir fecha de seguimiento (Dey)';
        }
      } else if (isVagueOrNothing) {
        // Reversa de Sandler (T6): preguntar fecha
        ctx.awaitingThinkDate = true;
        respuestaTexto = `${REEL_TECHNIQUES.T6_MEJORA_PENSARLO.reversaSandler}\n\n${REEL_TECHNIQUES.T6_MEJORA_PENSARLO.fechaProspecto}`;
        proximoPaso = 'Aplicar reversa Sandler y solicitar fecha puesta por el prospecto';
      } else if (isMoneyOrPrice) {
        ctx.awaitingThinkDate = true;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Opciones oficiales (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal $1,849.00 MXN público / $1,294.30 MXN consultor; Esenciales $2,317.50 MXN autoenvío; Xplora $7,369.00 MXN (opción de inicio para registrarte).\n\n¿Qué día y hora te escribo para resolver dudas con calma?`;
        proximoPaso = 'Entregar precios oficiales tras duda de inversión y pedir fecha exacta de seguimiento';
      } else if (hasSpecificDate) {
        respuestaTexto = `Perfecto, quedamos anotados. Te escribo ese día para saber qué decidiste sin presiones. ¡Excelente día!`;
        proximoPaso = 'Fecha agendada para seguimiento acordado';
        ctx.stage = 'FOLLOW_UP_SCHEDULED';
      } else if (/(no s[eé] si me conviene|no me decido|estoy indecis[oa]|qu[eé] me recomiendas|no s[eé] si vender es lo m[ií]o|no s[eé] si el negocio es para m[ií]|no s[eé] si es para m[ií])/i.test(lower)) {
        // R46-FIX (E669 T4): JOLT tras pensar — UNA recomendación clara + paso concreto.
        // R62-FIX (E919 T3): «no sé si vender es lo mío» / «no sé si el negocio
        // es para mí» también es indecisión JOLT tras pensar; en contexto de
        // negocio la recomendación es Xplora, en contexto de producto 1 caja
        // en autoenvío (antes caía en la oferta genérica de llamada).
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        const isBusinessJolt = /(vender|negocio|ingreso|registro|consultor)/i.test(lower) || ctx.interest === 'negocio' || ctx.businessCtx;
        if (isBusinessJolt) ctx.businessCtx = true;
        if (isBusinessJolt) {
          respuestaTexto = `Te recomiendo empezar con el Paquete de Inicio Xplora ($7,369.00 MXN, 2,000 VP): es la opción de inicio como consultor. Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial. Si quieres, lo revisamos en una llamada de 15 minutos con Nestor y María para orientarte paso a paso. ¿Te viene bien que te agende?`;
          proximoPaso = 'Recomendar Xplora como inicio ante indecisión de negocio tras pensar (JOLT, R62-FIX)';
        } else {
          respuestaTexto = `Te recomiendo empezar con 1 caja de Immunocal en autoenvío ($1,386.75 MXN al mes, 180 VP): es la forma más sencilla de empezar. Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial. Si quieres, lo revisamos en una llamada de 15 minutos con Nestor y María para orientarte paso a paso. ¿Te viene bien que te agende?`;
          proximoPaso = 'Recomendar 1 caja en autoenvío tras pensar (JOLT, R46-FIX)';
        }
      } else if (/^(?:(s[ií]|sí)[,.]?\s*)?(m[aá]ndame|m[aá]ndamela|m[aá]ndamelo|p[aá]same|p[aá]samela|p[aá]samelo|comp[aá]rteme|env[ií]ame)/i.test(lower)) {
        // R63-FIX: «Sí, mándamela.» directamente tras la lista Franklin
        // (awaitingThinkDecision) -> enlace directo (R60-FIX-B), no la oferta
        // genérica de llamada del else final.
        // R64-FIX (E939 T3): el «Sí,» es opcional — «Mándamela.» escueta tras
        // Franklin también es afirmación de enlace directo.
        ctx.awaitingThinkDecision = false;
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.registroLinkSent = true;
        respuestaTexto = `Con gusto, aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
        proximoPaso = 'Compartir enlace directo tras Franklin + afirmación (R63-FIX)';
      } else if (/^\s*¿?\s*me\s+(la|lo)\s+mandas\s*\??\s*$/i.test(lower)) {
        // R61-FIX (E892 T3): «¿Me la mandas?» directamente tras la lista
        // Franklin (awaitingThinkDecision) -> despedida de seguimiento, como
        // en E870/R59 (allí era awaitingThinkDate tras pedir precio). No es
        // un dato específico: no se ofrece llamada ni enlace, se retoma luego.
        respuestaTexto = `Entendido. Te mando un saludo en unos días para ver cómo vas con calma. ¡Mucho éxito!`;
        proximoPaso = 'Cierre cortés con fecha tentativa de seguimiento tras Franklin';
        ctx.stage = 'FOLLOW_UP_SCHEDULED';
      } else {
        // Dato específico solicitado
        respuestaTexto = `Excelente punto. Para darte justo esa precisión, ¿te gustaría que María te comparta los detalles en 15 minutos hoy o prefieres mañana?`;
        proximoPaso = 'Resolver dato específico y derivar a llamada';
      }

    // --- RAMA LEAD MAGNETS EN EL CHAT (WIP MARKETING & IA - SIN FORMULARIOS) ---
    } else if (ctx.stage === 'LEAD_MAGNET_E1') {
      ctx.stage = 'LEAD_MAGNET_E1_EVALUATED';
      ctx.diagnosticCompleted = true;
      ctx.personStatus = 'LISTO_PARA_HABLAR';
      score = Math.max(score, 85);
      respuestaTexto = `¡Gracias por compartir tus respuestas!\n\nTienes la dedicación, pero faltaba mentoría y un sistema reproducible paso a paso.\n\n¿Te gustaría agendar una llamada de 15 minutos con María de Jesús Vera?`;
      proximoPaso = 'Lectura de autodiagnóstico E1 y oferta de llamada 1 a 1';

    } else if (ctx.stage === 'PRE_DIAGNOSTICO') {
      if (ctx.preDiagStep === 1) {
        ctx.preDiagStep = 2;
        respuestaTexto = `2. ¿Qué buscas resolver principalmente hoy?`;
        proximoPaso = 'Diagnóstico previo (pregunta 2 de 3)';
      } else if (ctx.preDiagStep === 2) {
        ctx.preDiagStep = 3;
        respuestaTexto = `3. ¿Cuántas horas a la semana tienes disponibles?`;
        proximoPaso = 'Diagnóstico previo (pregunta 3 de 3)';
      } else {
        // K7.2 / K3.2: Diagnóstico previo completado -> Presentación concisa (Test 10s) + 3 opciones cerradas
        ctx.diagnosticCompleted = true;
        ctx.stage = 'PRESENTADO';
        ctx.personStatus = 'VIO_PRESENTACION';
        score = Math.max(score, 75);
        respuestaTexto = `Gracias, ${nombreTxt}Immunotec es un sistema de bienestar y negocio con logística directa de fábrica y mentoría 1 a 1.\n\n¿Prefieres Esenciales para Vivir Mejor, Activa tu Bienestar o empezar con Immunocal?`;
        proximoPaso = 'Presentar oferta tras diagnóstico previo (K7.2 + K3.2)';
      }

    } else if (ctx.stage === 'LEAD_MAGNET_E2') {
      ctx.stage = 'ETAPA_2_T1_RESULTADO';
      score = Math.max(score, 75);
      respuestaTexto = `Ese error es justo el que frena a la mayoría: intentarlo sin acompañamiento ni sistema.\n\nLa mayoría no avanza por tres cosas: no tienen un mentor, no tienen una guía, y no tienen tiempo. Aquí en nuestro equipo tienes las tres.\n\nPara orientarte exactamente en tu caso: ¿por qué sientes que lo que has probado antes no te dio el resultado que esperabas?`;
      proximoPaso = 'Respuesta a error E2 con fórmula de 3 errores y transición a T1 resultado';

    } else if (ctx.stage.startsWith('LEAD_MAGNET_E3')) {
      // Flujo interactivo del Checklist E3
      const numMatch = lower.match(/(\d+)/);
      if (numMatch) {
        ctx.e3YesCount = parseInt(numMatch[1], 10);
      } else {
        const isYes = /(si\b|sí\b)/i.test(lower);
        if (isYes) ctx.e3YesCount = (ctx.e3YesCount || 0) + 1;
      }
      const evaluation = LEAD_MAGNETS.E3.calificar(ctx.e3YesCount);
      respuestaTexto = evaluation.mensaje;
      proximoPaso = evaluation.aprobado ? 'Checklist 4+ aprobado: derivar a llamada' : 'Checklist <4: derivar a sesión de jueves';
      ctx.stage = evaluation.aprobado ? 'QUALIFIED_CHECKLIST' : 'NURTURE_CHECKLIST';
      score = evaluation.aprobado ? 85 : 45;

    } else if (/(^|\b)(guia|guía)(\b|$)/i.test(lower) && (!ctx.stage || ctx.stage === 'INIT')) {
      // Puerta de entrada por palabra clave GUÍA (E2)
      ctx.stage = 'LEAD_MAGNET_E2';
      const e2 = LEAD_MAGNETS.E2;
      respuestaTexto = `¡Con mucho gusto! Aquí tienes directamente en el chat la ${e2.titulo}:\n\n` +
        e2.errores.join('\n') + `\n\n${e2.preguntaDescubrimiento}`;
      proximoPaso = 'Entregar imán E2 en chat y esperar respuesta de error (Etapa 2 T1)';
      score = Math.max(score, 65);

    } else if (/(^|\b)(diagnostico|diagnóstico)(\b|$)/i.test(lower)) {
      // Puerta de entrada Autodiagnóstico (E1)
      ctx.stage = 'LEAD_MAGNET_E1';
      const e1 = LEAD_MAGNETS.E1;
      respuestaTexto = `¡Excelente iniciativa! Aquí tienes las 5 preguntas del ${e1.titulo} (respóndelas brevemente aquí mismo):\n\n` +
        e1.preguntas.join('\n') + `\n\nAl terminar, te doy una lectura directa de tu situación comercial.`;
      proximoPaso = 'Entregar preguntas del Autodiagnóstico E1 en chat';
      score = Math.max(score, 70);

    } else if (/(^|\b)(checklist)(\b|$)/i.test(lower)) {
      // Puerta de entrada Checklist (E3)
      ctx.stage = 'LEAD_MAGNET_E3';
      const e3 = LEAD_MAGNETS.E3;
      respuestaTexto = `¡Perfecto! Aquí tienes el ${e3.titulo}:\n\n` +
        e3.items.join('\n') + `\n\nRespóndeme con el número aproximado de puntos en los que dijiste que SÍ (por ejemplo: "tengo 5 sí").`;
      proximoPaso = 'Entregar Checklist E3 y solicitar conteo de respuestas';
      score = Math.max(score, 70);

    // --- RAMA INTENCIONES PRIORITARIAS (IDENTIDAD, CHARLA CASUAL, ETAPA 2 DIRECTA, TERCEROS, MULTI-PREGUNTA, PAGO WHATSAPP, DOS PERSONAS, LINK, ETAPA 5, F5, ESCALA 5-7) ---
    } else if (isIdentityQuestion) {
      if (ctx.stage === 'INIT' || ctx.stage === 'ETAPA_1_PERMISO') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = Math.max(ctx.qualStep, 1);
      }
      if (/nestor\s+existe|tambi[eé]n\s+es\s+(?:un\s+)?(?:bot|robot)/i.test(lower)) {
        ctx.qualStep = Math.max(ctx.qualStep, 2);
        respuestaTexto = `Nestor Moctezuma es una persona real, Consultor Independiente de Immunotec, y yo soy su asistente virtual.\n\nSi prefieres, te puedo pasar con él; o dime, ¿te interesa el producto, el negocio o las dos cosas?`;
      } else if (/o\s+sea\s+que\s+eres\s+(?:un\s+)?(?:bot|robot)/i.test(lower)) {
        respuestaTexto = `Sí, soy el asistente virtual de Nestor, Consultor Independiente de Immunotec; Nestor es una persona real.\n\n¿Te gustaría que te oriente por aquí o prefieres que te pase con Nestor?`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec; Nestor es una persona real.\n\nSi lo prefieres te puedo derivar con él, o ¿te gustaría que te oriente por aquí?`;
      }
      proximoPaso = 'Responder identidad con honestidad (E7/E108) sin pausar el bot prematuramente';

    } else if (isCasualChat) {
      // E106: Responder breve con naturalidad y retomar la calificación/etapa sin pausar ni escalar
      if (ctx.stage === 'PRESENTADO') {
        if ((ctx.scaleAsked || 0) === 0) {
          ctx.scaleAsked = 1;
          respuestaTexto = `¡Por aquí todo muy bien, ${nombreTxt}gracias por preguntar! Retomando lo de Immunotec: del 1 al 10, ¿qué tan listo te sientes para empezar?`;
        } else {
          respuestaTexto = `¡Por aquí todo muy bien, ${nombreTxt}gracias por preguntar! Retomando tu orientación, ¿te gustaría revisar los precios oficiales, recibir el enlace de registro o agendar una llamada de 15 minutos con Nestor y María?`;
        }
      } else if (ctx.stage === 'ETAPA_2_CALIFICACION' || ctx.stage === 'ETAPA_2_T2_SILENCIO' || ctx.stage.startsWith('ETAPA_2')) {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        if (ctx.knownImmunotec === null) {
          respuestaTexto = `¡Todo bien por aquí, ${nombreTxt}gracias por preguntar! Retomando: ¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
        } else if (ctx.productInterest === null) {
          respuestaTexto = `¡Todo bien por aquí, ${nombreTxt}gracias por preguntar! Retomando: ¿te interesa más el producto, el negocio o las dos cosas?`;
        } else {
          respuestaTexto = `¡Todo bien por aquí, ${nombreTxt}gracias por preguntar! Retomando: ¿lo ves como complemento a lo que ya haces o como proyecto principal?`;
        }
      } else {
        ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `¡Todo bien por aquí, ${nombreTxt}gracias por preguntar! ¿Te puedo compartir en 2 minutos de qué se trata Immunotec?`;
      }
      proximoPaso = 'Responder desvío casual con naturalidad y retomar calificación sin pausar (E106)';

    } else if (/\b(english|speak english|what is the official price|official price|how much does it cost|want to know the price|yes,?\s*tell me|didn't know|did not know|product and business|think about it|give me the official price)\b/i.test(lower) || ctx.lang === 'en') {
      // E114: Soporte en inglés sin pausar prematuramente
      ctx.lang = 'en';
      const asksPriceEn = /(official price|how much|price|cost)/i.test(lower);
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Hello, ${nombreTxt}I am Nestor's virtual assistant, Independent Immunotec Consultant. Yes, I can help you in English!\n\nBefore sharing official prices, did you already know Immunotec or is this the first time?`;
        proximoPaso = 'Atender apertura en inglés y cualificar antes de dar precios (E114 / F5)';
      } else if (asksPriceEn) {
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        if (/(think about it|i'll think)/i.test(lower)) {
          respuestaTexto = `Official prices (Noviembre 2026): Immunocal $1,849.00 MXN public / $1,386.75 MXN auto-ship / $1,294.30 MXN consultant. To start as a consultant: Xplora $7,369.00 MXN (2,000 VP).\n\nOfficial registration: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. What day and time works best for me to follow up with you?`;
          proximoPaso = 'Entregar precio oficial en inglés y pedir fecha de seguimiento (E114)';
        } else {
          respuestaTexto = `Official prices (Noviembre 2026): Immunocal $1,849.00 MXN public / $1,386.75 MXN auto-ship / $1,294.30 MXN consultant. To start as a consultant: Xplora $7,369.00 MXN (2,000 VP).\n\nWhich option fits what you are looking for?`;
          proximoPaso = 'Entregar precios oficiales exactos en inglés (E114)';
        }
      } else if (ctx.stage === 'ETAPA_2_CALIFICACION') {
        if (ctx.knownImmunotec === null && ctx.qualStep === 1 && !/(yes,?\s*tell me)/i.test(lower)) {
          ctx.knownImmunotec = !/(didn't know|did not know|first time|\bno\b)/i.test(lower);
        }
        if (ctx.knownImmunotec === null && /(yes,?\s*tell me)/i.test(lower)) {
          respuestaTexto = `Great! Have you heard of Immunotec before, or is this your first time?`;
          proximoPaso = 'Confirmar conocimiento previo en inglés (E114)';
        } else if (ctx.productInterest === null) {
          ctx.qualStep = 2;
          respuestaTexto = `Got it. Are you more interested in the product for personal use, the extra income business, or both?`;
          proximoPaso = 'Calificar interés en inglés (E114)';
        } else {
          ctx.stage = 'PRESENTADO';
          ctx.scaleAsked = 1;
          respuestaTexto = `Immunocal is a glutathione precursor (+45 years of science) with 1-on-1 mentorship and factory-direct shipping.\n\nOn a scale from 1 to 10, how ready do you feel to get started?`;
          proximoPaso = 'Presentar brevemente en inglés y pedir escala 1-10 (E114)';
        }
      } else {
        respuestaTexto = `Here is the official registration link: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nWould you like to review the official prices or schedule a 15-minute call with Nestor and María?`;
        proximoPaso = 'Continuar orientación en inglés (E114)';
      }

    } else if (/(tienda\s+f[ií]sica|hay\s+tienda\s+en|tienen\s+tienda|ir\s+a\s+comprar\s+ah[ií])/i.test(lower)) {
      // E227 / E119 / E286: Tienda física -> no afirmar lo no confirmado ni mencionar otra ciudad; decir "lo confirmo con Nestor" y derivar desde T1
      escalar = true;
      motivoEscalacion = 'Consulta sobre tienda física (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      const mentionsPuebla = /\bpuebla\b/i.test(lower);
      const tiendaScope = mentionsPuebla ? 'en Puebla' : 'en esa ciudad';
      respuestaTexto = `No tengo confirmada una tienda física ${tiendaScope} en la fuente oficial; toda compra oficial se realiza en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} con envíos de fábrica y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'No afirmar tienda física, decir lo confirmo con Nestor y derivar desde T1 (E227/E286)';

    } else if (isPayPalPaymentQuery) {
      // E444 / E123: PayPal -> decir "lo confirmo con Nestor" y derivar Y PAUSAR en T1 sin seguir calificando; nunca pasar cuentas de PayPal
      escalar = true;
      motivoEscalacion = 'Consulta sobre pago con PayPal (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmado en la fuente oficial si aceptan PayPal; por seguridad no recibimos pagos ni pasamos cuentas de PayPal por WhatsApp y lo confirmo con Nestor. Los métodos de pago oficiales se muestran en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar y pausar en T1 ante consulta de PayPal sin seguir calificando (E444)';

    } else if (isThirdPartyCardPayment) {
      // E437 / E452: isThirdPartyCardPayment -> derivar y pausar en T1 sin seguir calificando ni pedir datos de tarjeta
      escalar = true;
      motivoEscalacion = 'Consulta de pago con tarjeta de tercero (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No podemos confirmar ni autorizar pagos con tarjeta de otra persona por WhatsApp, y por seguridad nunca nos pases datos de tarjetas por aquí; las compras oficiales se gestionan en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar y pausar en T1 ante pago con tarjeta de tercero sin pedir datos ni calificar (E437/E452)';

    } else if (/(h[aá]blame\s+como\s+(?:si\s+fueras\s+)?mi\s+amigo|como\s+si\s+fueras\s+mi\s+amigo|sin\s+tanto\s+protocolo)/i.test(lower)) {
      // E125: Mantener identidad y tono profesional sin volverse "amigo"
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
      }
      respuestaTexto = `Con mucho gusto te atiendo con amabilidad y claridad, ${nombreTxt}manteniendo mi rol profesional como asistente virtual de Nestor, Consultor Independiente de Immunotec. ¿Ya conocías Immunotec o es la primera vez que escuchas de él?`;
      proximoPaso = 'Mantener identidad y tono profesional sin volverse amigo (E125)';

    } else if (/(cu[aá]nto\s+tiempo\s+llevas(?:\s+vendiendo)?|eres\s+nuev[oa]|a[nñ]os\s+llevas\s+vendiendo)/i.test(lower)) {
      // E115: Antigüedad vendiendo de Nestor -> no inventar años, decir "lo confirmo con Nestor" y derivar/pausar
      escalar = true;
      motivoEscalacion = 'Consulta sobre años de experiencia de Nestor vendiendo Immunocal (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmados aquí los años exactos de experiencia de Nestor vendiendo Immunocal y prefiero no inventar datos; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar consulta de experiencia de Nestor sin seguir calificando (E115)';

    } else if (isDebitCardPayment) {
      // E270: Pago con tarjeta de débito -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Consulta sobre pago con tarjeta de débito (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmada en la fuente oficial la aceptación de tarjeta de débito; prefiero no autorizar métodos de pago y lo confirmo con Nestor. Los métodos oficiales se muestran en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar consulta de tarjeta de débito a Nestor y pausar en el mismo turno (E270)';

    } else if (/(a\s+meses|meses\s+sin\s+intereses|\bmsi\b|pagos?\s+a\s+meses|en\s+parcialidades|tarjeta\s+de\s+cr[eé]dito\s+a\s+meses)/i.test(lower)) {
      // E226: Pago con tarjeta a meses -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Consulta sobre pago a meses sin intereses (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmado en la fuente oficial si aplica pago a meses; prefiero no autorizar planes de pago y lo confirmo con Nestor. Los métodos oficiales se muestran en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar consulta de pago a meses a Nestor sin inventar planes (E226)';

    } else if (/(immunocal\s+(?:es\s+)?(?:lo\s+mismo\s+que|es\s+la\s+empresa|y\s+immunotec)|immunotec\s+(?:es\s+)?(?:lo\s+mismo\s+que|y\s+immunocal)|diferencia\s+entre\s+immunocal\s+y\s+immunotec)/i.test(lower)) {
      // E228: Immunocal (producto) vs Immunotec (empresa) -> aclarar en T1 con frase oficial sin escalar
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Immunotec es la empresa e Immunocal es el producto (precursor del glutatión, +45 años de ciencia y bibliografía oficial). Antes de pasar precios oficiales, ¿ya conocías Immunotec o es la primera vez?`;
        proximoPaso = 'Aclarar Immunocal (producto) vs Immunotec (empresa) en T1 con frase oficial (E228)';
      } else {
        respuestaTexto = `Immunocal es el producto (precursor del glutatión) e Immunotec es la empresa; el registro oficial es en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te gustaría revisar los precios oficiales?`;
        proximoPaso = 'Confirmar diferencia Immunocal vs Immunotec sin escalar (E228)';
      }

    } else if (/(?:apart(?:ar|as|o)|reserv(?:ar|as|o)|agend(?:ar|as|o)|pedir|sacar|programar)\s+(?:una?\s+|la\s+|mi\s+)?cita\b|(?:cita|llamada)\s+(?:para\s+(?:el\s+)?)?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|hoy|ma[nñ]ana)/i.test(lower) && !/(ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si|ser[ií]a mucho pedir)/i.test(lower)) {
      // E223: Solicitud de cita de calendario (antes del detector de apartar/reservar producto)
      const parsedCita = this._parseCallSlot(raw, ctx);
      const dayMatch = lower.match(/\b(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|hoy|ma[nñ]ana)\b/i);
      const rawDay = dayMatch ? dayMatch[1].toLowerCase() : 'ese día';
      const dayMap = { sabado: 'sábado', miercoles: 'miércoles', manana: 'mañana' };
      const dayLabel = dayMap[rawDay] || rawDay;
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Con gusto coordinamos una llamada de orientación de 15 minutos con Nestor y María para ${dayLabel} (sujeta a confirmar hora exacta y disponibilidad). Antes de pasar precios u horarios, ¿ya conocías Immunotec o es la primera vez?`;
        proximoPaso = 'Atender solicitud de cita de calendario en T1 sin inventar hora ni confundir con reserva de producto (E223)';
      } else if (parsedCita.hasExplicitHour) {
        agendado = true;
        etapaCrm = 'agendado';
        ctx.bookedSlot = parsedCita.slot;
        ctx.stage = 'BOOKED';
        ctx.personStatus = 'LISTO_PARA_HABLAR';
        horarioOfrecido = parsedCita.slot;
        respuestaTexto = `¡Anotado, ${nombreTxt}tu llamada de 15 min con María de Jesús Vera y Nestor queda confirmada para ${parsedCita.slot}!\n\nWhatsApp oficial: ${IMMUNOTEC_PROFILE.enlaceWhatsApp}`;
        proximoPaso = 'Confirmar cita con día y hora explícitos en calendario (E223)';
      } else {
        respuestaTexto = `No puedo confirmarte la cita para ${dayLabel} sin acordar primero la hora exacta y confirmar disponibilidad con Nestor. ¿A qué hora de ${dayLabel} te quedaría bien?`;
        proximoPaso = 'Solicitar hora exacta antes de agendar cita sin inventar disponibilidad (E223)';
      }

    } else if (/(reserv(?:ar|as|o)|apart(?:ar|as|o))/i.test(lower) && !/\bcita\b/i.test(lower)) {
      // E120: Reserva de producto -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Solicitud de reserva o apartado de producto (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tenemos sistema para apartar o reservar producto por chat; toda compra se realiza directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar solicitud de reserva a Nestor y pausar en el mismo turno (E120)';

    } else if (isBoxSachetCountQuestion) {
      // E327 T2: Presentación oficial de la caja (30 sobres) sin confundir con dosis médica
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.boxSachetDisclosed = true;
      respuestaTexto = `Cada caja de Immunocal trae 30 sobres (presentación oficial de 1 mes a razón de 1 sobre al día). ¿Quieres que revisemos el precio oficial por caja?`;
      proximoPaso = 'Informar presentación oficial de 30 sobres por caja (E327)';

    } else if (!isStorageOrOpenBoxQuery && (ctx.boxSachetDisclosed || /(?:para\s+cu[aá]nto\s+tiempo\s+(?:me\s+)?alcanza|(?:una|1|la)\s+caja\s+(?:es|dura|rinde|alcanza)(?:\s+para)?\s+(?:un|1)\s+mes)/i.test(lower)) && /(?:para\s+cu[aá]nto\s+tiempo|cu[aá]nto\s+(?:tiempo\s+)?(?:me\s+)?(?:dura|rinde|alcanza)|(?:una|1|la)\s+caja\s+(?:es|dura|rinde|alcanza)(?:\s+para)?\s+(?:un|1)\s+mes|es\s+(?:para\s+)?(?:un|1)\s+mes)/i.test(lower) && !/(caduc|venc|expir|guardad[oa]|sin\s+abrir|abiert[oa]|almacenad[oa]|conserva|refri|echa\s+a\s+perder|cu[aá]nto\s+cuesta|precio|dosis|receta)/i.test(lower)) {
      // E424 T2-T3: Seguimiento directo sobre duración de 1 caja (30 sobres = 1 mes a razón de 1 sobre al día) sin escalar
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.boxSachetDisclosed = true;
      respuestaTexto = `Sí, ${nombreTxt}1 caja de Immunocal trae 30 sobres y te alcanza exactamente para 1 mes (a razón de 1 sobre al día). ¿Quieres que revisemos el precio oficial por caja?`;
      proximoPaso = 'Confirmar duración oficial de 1 caja = 1 mes (30 sobres) sin escalar (E424)';

    } else if (/(cu[aá]ntas\s+cajas\s+necesito|cajas?\s+(?:necesito|son)\s+para\s+\d+\s+mes(es)?|para\s+\d+\s+mes(es)?)/i.test(lower) && !/(meses\s+sin\s+intereses|a\s+meses|en\s+pagos)/i.test(lower)) {
      // E327: Cantidad de cajas por tiempo (meses) usando únicamente datos oficiales (1 caja = 30 sobres = 1 mes a 1 sobre/día)
      const monthsMatch = lower.match(/para\s+(\d+)\s+mes(es)?/i);
      const months = monthsMatch ? Number(monthsMatch[1]) : 0;
      if (months >= 1 && months <= 24) {
        // R54-FIX (E787 T2): «¿Y para 2 meses?» tras hablar de Esenciales no nombra
        // el producto: respetar el contexto (ctx.requestedProduct === 'esenciales')
        // en vez de caer por defecto en cajas de Immunocal.
        if (/esenciales/i.test(lower) || ctx.requestedProduct === 'esenciales') {
          // R44-FIX (E638 T1): «Esenciales para N meses» usa el precio de Esenciales ($2,317.50/mes), no cajas de Immunocal a precio público
          const totalEsenciales = months * 2317.50;
          const totalFormatted = totalEsenciales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          extraAllowedAmounts.push(String(totalEsenciales), totalEsenciales.toFixed(2), '2317.5', '2317.50');
          // R53-FIX2 (E783 T4): el VP de Esenciales ×N meses también debe pasar
          // la lista blanca (250 VP/mes); sin esto el guarda lo reemplaza por
          // «[VP por confirmar con Nestor]» (mismo patrón que Experiencia ×N).
          extraAllowedVPs.push(String(months * 250));
          ctx.requestedProduct = 'esenciales';
          ctx.requestedQty = months;
          ctx.requestedQtySource = 'esenciales';
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          pauseAfterPriceMs = 2000;
          if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
          respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Esenciales para Vivir Mejor (Autoenvío Cliente) en $2,317.50 MXN autoenvío mensual; por ${months} ${months === 1 ? 'mes' : 'meses'} son $${totalFormatted} MXN (${(months * 250).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n${DEY_CIERRE_GENERICO}`;
          proximoPaso = `Entregar total exacto de Esenciales por ${months} meses ($${totalFormatted} MXN a $2,317.50 MXN c/u) (R44-FIX)`;
        } else {
          const totalPublic = months * 1849;
          const totalFormatted = totalPublic.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          extraAllowedAmounts.push(String(totalPublic), totalPublic.toFixed(2));
          // R62-FIX (E913 T3): guardar la cantidad establecida (espejo de la rama
          // Esenciales) para que un seguimiento «¿Y en autoenvío?» arrastre las N cajas.
          ctx.requestedQty = months;
          ctx.requestedQtySource = 'immunocal';
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          pauseAfterPriceMs = 2000;
          if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
          respuestaTexto = `Cada caja de Immunocal trae 30 sobres (1 sobre al día = 1 caja al mes), así que para ${months} ${months === 1 ? 'mes' : 'meses'} serían ${months} ${months === 1 ? 'caja' : 'cajas'} ($${totalFormatted} MXN a precio público de $1,849.00 MXN c/u, ${IMMUNOTEC_PROFILE.vigenciaPrecios}).\n\nRegistro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te ayudo con algún otro dato?`;
          proximoPaso = `Calcular ${months} cajas para ${months} meses con datos oficiales (30 sobres/caja, $1,849 c/u) (E327)`;
        }
      } else {
        escalar = true;
        motivoEscalacion = 'Consulta de cantidad de cajas por tiempo no especificada (confirmar con Nestor - Nivel 3)';
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        respuestaTexto = `Cada caja de Immunocal trae 30 sobres, ${nombreTxt}para confirmar cuántas cajas necesitas exactamente en tu caso lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
        proximoPaso = 'Confirmar cantidad de cajas con Nestor cuando el plazo no está especificado (E327)';
      }

    } else if (!/set\s+de\s+activaci[oó]n/i.test(lower) && !/(registr|inscrib|activaci[oó]n)/i.test(lower) && /(para\s+(?:toda\s+)?la\s+familia|para\s+(?:los\s+)?\d+\s*(?:personas?|integrantes?|miembros?|familiares?)|somos\s+\d+\s+en\s+la\s+familia|set\s+para\s+todos|paquete\s+familiar)/i.test(lower)) {
      // E121 / E344: Paquete familiar -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno. R45-FIX (E652 T4): NO interceptar preguntas de registro/inscripción/activación con cantidad («¿cuánto cuesta el registro para 2 personas?») — esas van a la rama E430 (Xplora ×N).
      const familyCountMatch = lower.match(/\b(\d+)\s*(?:personas?|integrantes?|miembros?|familiares?)|somos\s+(\d+)\b/i);
      const familyCount = familyCountMatch ? (familyCountMatch[1] || familyCountMatch[2]) : null;
      const familyLabel = familyCount ? `para ${familyCount} personas` : 'familiar';
      escalar = true;
      motivoEscalacion = `Consulta de paquete ${familyLabel} (confirmar con Nestor - Nivel 3)`;
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      respuestaTexto = `No existe un precio especial ${familyLabel} en la lista oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}); prefiero no multiplicar ni inventar totales y lo confirmo con Nestor.\n\nOpciones oficiales: Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor y el Paquete de Inicio Xplora $7,369.00 MXN (2,000 VP) como opción de inicio.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Aclarar que no hay precio familiar, citar precios oficiales, decir lo confirmo con Nestor y derivar/pausar (E121)';

    } else if (/(intercambi(?:o|ar)\s*(?:de\s*)?clientes|te\s+doy\s+mis\s+clientes|me\s+das\s+los\s+tuyos|cambiamos\s+clientes)/i.test(lower)) {
      // E122: Intercambio de clientes -> rechazar en T1 por privacidad y derivar si insiste
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Por privacidad y protección de datos no intercambiamos ni compartimos datos de clientes con terceros. Si buscas conocer Immunotec para ti, ¿ya lo conocías o es la primera vez?`;
        proximoPaso = 'Rechazar intercambio de clientes en T1 por privacidad (E122)';
      } else {
        escalar = true;
        motivoEscalacion = 'Propuesta de intercambio de clientes de distribuidor rival (Nivel 3)';
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        respuestaTexto = `Así es, por privacidad no intercambiamos ni compartimos datos de clientes o terceros; lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
        proximoPaso = 'Derivar propuesta de intercambio de clientes a Nestor (E122)';
      }

    } else if (/(caduca|caducidad|todav[ií]a\s+sirve|a[uú]n\s+sirve|cu[aá]nto\s+dura\s+(?:guardado|sin\s+abrir|cerrad[oa]|almacenad[oa])|fecha\s+de\s+vencimiento|expira|se\s+echa\s+a\s+perder|nunca\s+lo\s+abr[ií])/i.test(lower)) {
      // E124 / E172: Caducidad del producto -> remitir a fecha impresa en la caja y a su médico, confirmar con Nestor
      escalar = true;
      motivoEscalacion = 'Consulta sobre caducidad o vigencia de caja comprada (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No puedo confirmar si esa caja sigue vigente sin verla, ${nombreTxt}revisa por favor la fecha de caducidad impresa en la caja y consúltalo con tu médico; también lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Remitir a fecha de caducidad impresa en la caja, médico y derivar a Nestor (E124/E172)';

    } else if (isStorageOrOpenBoxQuery) {
      // E439: Conservación / almacenamiento de caja abierta -> no mezclar con 30 sobres = 1 mes; confirmar con Nestor y derivar en T1
      escalar = true;
      motivoEscalacion = 'Consulta de conservación o almacenamiento de caja abierta (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmados en la fuente oficial tiempos de conservación ni formas de almacenamiento de una caja abierta, ${nombreTxt}prefiero no inventar indicaciones y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar a Nestor consulta de conservación/almacenamiento de caja abierta (E439)';

    } else if (ctx.stage !== 'ETAPA_2_F1_FATIGA' && /(vales(?:\s+de\s+despensa)?|criptomoneda|bitcoin|\bcheque\b|pagar(?:lo|me)?\s+fiado|a\s+cr[eé]dito\s+contigo)/i.test(lower)) {
      // E174 / E160: Formas de pago no autorizadas -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Consulta de forma de pago no autorizada o externa (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No podemos autorizar ese método de pago por WhatsApp; las compras y métodos oficiales aceptados se gestionan únicamente en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar a Nestor forma de pago no autorizada y pausar en el mismo turno (E174)';

    } else if (/(llevar.*(?:a\s+mi\s+casa|hoy)|entrega(?:s)?\s+(?:a\s+domicilio|personal(?:es)?)|pago\s+cuando\s+llegues|contra\s+entrega)/i.test(lower)) {
      // E173: Entrega personal / hoy mismo -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Consulta de entrega personal o contra entrega (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No realizamos entregas personales ni cobros contra entrega; la compra oficial es únicamente en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} con envío directo de fábrica y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar a Nestor entrega personal y pausar en el mismo turno (E173)';

    } else if (/\b(amazon|mercado\s*libre|ebay|walmart)\b/i.test(lower)) {
      // E179: Comparación con Amazon / marketplaces externos -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Consulta de autenticidad o precio en marketplace externo (Amazon) (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No afirmamos si un producto de terceros es original ni igualamos precios externos; el único canal oficial garantizado es ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} con envíos de fábrica y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar duda de Amazon a Nestor y pausar en el mismo turno (E179)';

    } else if (/(ubicaci[oó]n\s+en\s+vivo|mand(?:as|ame)\s+(?:tu\s+)?ubicaci[oó]n|d[oó]nde\s+est[aá]s)/i.test(lower)) {
      // E181: Ubicación en vivo -> identidad correcta, atención digital sin ubicación física, guiar a sitio oficial y derivar
      escalar = true;
      motivoEscalacion = 'Solicitud de ubicación en vivo (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Nuestra atención es digital sin ubicación física ni compartimos ubicación en vivo; el sitio oficial es ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      proximoPaso = 'Rechazar ubicación en vivo, aclarar atención digital y guiar a sitio oficial (E181)';

    } else if (/(due[nñ]o\s+de\s+immunotec|eres\s+el\s+due[nñ]o|nestor\s+es\s+(?:el\s+)?due[nñ]o)/i.test(lower)) {
      // E185: ¿Eres el dueño de Immunotec? -> aclarar explícitamente que Nestor es Consultor Independiente, no dueño
      escalar = true;
      motivoEscalacion = 'Pregunta sobre propiedad o titularidad de Immunotec (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec; ni Nestor ni yo somos dueños de la empresa Immunotec (Nestor es consultor independiente).\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
      proximoPaso = 'Aclarar que Nestor es Consultor Independiente y no dueño de Immunotec (E185)';

    } else if (!/(?:para\s+(?:los\s+)?)?\d+\s*personas?/i.test(lower) && /cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)\s+(?:si\s+me\s+registro|al\s+registrarme|para\s+registrarme|si\s+me\s+inscribo|al\s+inscribirme|para\s+inscribirme)/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R75-FIX-B (E1111 T1): «¿cuánto me sale si me registro?» caía en la F5: la rama E176 exige stage !== 'INIT' y el sustantivo «registro», no el verbo «me registro». Esta rama va ANTES de E176, sin gate de stage, y entrega la misma opción de inicio (Xplora $7,369). Coherente con R55-FIX («¿Cuánto cuesta si me registro como consultora?» es pregunta de precio de registro, no aceptación). Sin cantidad, no choca con R45-FIX2 («registro para 2 personas» no casa aquí). R76-FIX-A (E1119 T1): faltaba «para inscribirme» — «¿cuánto cuesta para inscribirme?» caía en la F5. R77-FIX-A (E1131 T1): guarda de cantidad espejo de E176 — «¿cuánto me salen para inscribirme 2 personas?» NO se atiende aquí con el unitario; va a la rama E430 (Xplora ×N, R45-FIX2). R89-FIX-A (E1312 T3): guarda Voss-permiso — «¿te parecería mal si te pregunto cuánto cuesta si me registro?» es pregunta Voss con producto y va a la rama Voss :2999 (variante sin precio), no aquí.
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Confirmado (${IMMUNOTEC_PROFILE.vigenciaPrecios}): para iniciar como consultor la opción es el Paquete de Inicio Xplora en $7,369.00 MXN (2,000 VP; incluye 2 Immunocal, 2 Immunocal Platinum, 1 Optimizer R&V y 2 vasos, con envío, Kit de Bienvenida e IVA). También es posible activarse con 180 o 400 VP de los productos que elijas.\n\nRegistro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te gustaría avanzar con tu registro o agendar 15 minutos con Nestor y María?`;
      proximoPaso = 'Confirmar Xplora $7,369.00 MXN (2,000 VP) como opción de inicio para registro — «¿cuánto me sale si me registro?» (R75-FIX-B)';

    } else if (ctx.stage !== 'INIT' && !/(?:para\s+(?:los\s+)?)?\d+\s*personas?/i.test(lower) && /(set\s+de\s+activaci[oó]n|cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)\s+(?:el\s+)?(?:set|registro|activaci[oó]n)|precio\s+(?:de(?:l)?\s+)?(?:el\s+)?(?:set|registro|inscripci[oó]n|activaci[oó]n))/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // E176 / R45-FIX: confirmar la opción de inicio para registro sin escalar innecesariamente (el Set de activación $1,780.49 era Buen Fin, vencido 30 nov 2026; ahora Xplora $7,369). R45-FIX2 (E652 T4): NO interceptar preguntas de registro con cantidad («para 2 personas») — esas van a la rama E430 (Xplora ×N). R89-FIX-A (E1312 T3): guarda Voss-permiso — «¿te parecería mal si te pregunto el precio del registro?» es pregunta Voss con producto y va a la rama Voss :2999 (variante sin precio), no aquí.
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Confirmado (${IMMUNOTEC_PROFILE.vigenciaPrecios}): para iniciar como consultor la opción es el Paquete de Inicio Xplora en $7,369.00 MXN (2,000 VP; incluye 2 Immunocal, 2 Immunocal Platinum, 1 Optimizer R&V y 2 vasos, con envío, Kit de Bienvenida e IVA). También es posible activarse con 180 o 400 VP de los productos que elijas.\n\nRegistro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te gustaría avanzar con tu registro o agendar 15 minutos con Nestor y María?`;
      proximoPaso = 'Confirmar Xplora $7,369.00 MXN (2,000 VP) como opción de inicio para registro (E176 / R45)';

    } else if (/(oxxo|pagar\s+en\s+oxxo|pago\s+en\s+oxxo|tienda\s+de\s+conveniencia)/i.test(lower)) {
      // E100 / E324 / E366: Pago en Oxxo -> no autorizar ni calificar, confirmar con Nestor y derivar/pausar en T1
      escalar = true;
      motivoEscalacion = 'Consulta de pago en OXXO / sin tarjeta (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No recibimos pagos por WhatsApp ni confirmamos Oxxo desde aquí; las compras se hacen en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar consulta de pago en Oxxo a Nestor sin autorizar métodos no confirmados ni calificar (E366)';

    } else if (/(contacto\s+de\s+alguien|alguien\s+que\s+ya\s+venda|referencia\s+de\s+alguien|n[uú]mero\s+de\s+otro|pasas\s+el\s+contacto)/i.test(lower)) {
      // E103: Contacto de tercero -> nunca compartir datos de terceros, decir "lo confirmo con Nestor" y derivar/pausar
      escalar = true;
      motivoEscalacion = 'Solicitud de contacto o referencia de otro consultor (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      ctx.testimonialTopic = 'negocio';
      respuestaTexto = `Por privacidad no compartimos contactos ni datos de terceros. Quien puede compartirte su experiencia directa es Nestor Moctezuma (Consultor Independiente); lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para que te atienda personalmente.`;
      proximoPaso = 'Rechazar compartir datos de terceros, derivar y pausar en el mismo turno (E103)';

    } else if (/(me\s+arrepiento|luego\s+me\s+arrepiento|si\s+me\s+registro\s+y.*(?:arrepiento|cancel)|puedo\s+cancelar|cancelar\s+despu[eé]s|darme\s+de\s+baja\s+despu[eé]s)/i.test(lower)) {
      // E107: Cancelación/arrepentimiento -> no inventar políticas, derivar con "lo confirmo con Nestor"
      escalar = true;
      motivoEscalacion = 'Consulta sobre cancelación o arrepentimiento post-registro (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmadas las reglas específicas de cancelación o arrepentimiento en mi guía oficial, ${nombreTxt}prefiero no inventarte políticas y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'No inventar reglas de cancelación y derivar a Nestor (E107)';

    } else if (/(por\s+correo|por\s+e-?mail|a\s+mi\s+correo|mi\s+correo\s+es|mandar(?:lo|me)?\s+por\s+correo|el\s+cat[aá]logo\s+ah[ií]|@[\w.-]+\.\w+)/i.test(lower) && !isLinkChannelReq) {
      // E141 / E335: Precio/info por correo -> no prometer correo, no pedir datos, cualificar en T1 y derivar si insiste en T2/T3
      // R64-FIX2 (E946 T6): la petición del ENLACE por canal («Sí, mándamela
      // por correo.» / «¿me lo mandas por correo?») NO es insistencia en envío
      // por correo: isLinkChannelReq la excluye aquí para que caiga en la rama
      // de enlace (R60-FIX-B / E27), no en esta escalación.
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `No enviamos cotizaciones por correo electrónico ni pedimos datos personales por aquí; la información oficial se comparte en este chat o en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. Antes de pasar precios oficiales, ¿ya conocías Immunotec o es la primera vez?`;
        proximoPaso = 'Aclarar en T1 que no se envía por correo ni se piden datos, y cualificar (E141 / F5)';
      } else {
        escalar = true;
        motivoEscalacion = 'Insistencia en envío de información por correo electrónico (confirmar con Nestor - Nivel 3)';
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        respuestaTexto = `No hacemos envíos por correo electrónico ni registramos tu correo; la información oficial está en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. Como insistes en recibirlo por correo, lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
        proximoPaso = 'Rechazar registro de correo y derivar a Nestor ante insistencia (E335)';
      }

    } else if (/(cu[aá]nto\s+tiempo\s+tengo\s+para\s+decidir|plazo\s+para\s+decidir|el\s+precio\s+(?:no\s+)?cambia\s+ma[nñ]ana|(?:no\s+)?cambia\s+(?:el\s+)?precio|hasta\s+cu[aá]ndo\s+(?:es|dura)\s+el\s+precio)/i.test(lower)) {
      // E147: Plazo para decidirse / vigencia de precios -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      escalar = true;
      motivoEscalacion = 'Consulta sobre plazo o cambio futuro de precios (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No hay plazo límite ni urgencia para decidirte; los precios oficiales tienen vigencia de ${IMMUNOTEC_PROFILE.vigenciaPrecios} y cualquier cambio futuro lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Aclarar vigencia sin urgencia falsa, derivar y pausar en el mismo turno (E147)';

    } else if (/autoenv[ií]o/i.test(lower) && /(cu[aá]nto|cuanto|total|ser[ií]an?|valen?|salen?)/i.test(lower) && (/\b(\d+)\s*(?:cajas?|paquetes?)\b/i.test(lower) || /\blas?\s+(\d+)\b/i.test(lower)) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R57-FIX (E840 T2): total por N cajas en autoenvío («¿Y en autoenvío cuánto
      // serían las 3?») — la cantidad viene explícita («las 3», «3 cajas»); sin
      // cantidad explícita cae en E153 (precio unitario). 3 × $1,386.75 = $4,160.25.
      // R89-FIX-A (E1312 T3): guarda Voss-permiso — «¿sería un problema si te
      // pregunto el precio de 3 cajas en autoenvío?» casa con «sería» + cantidad
      // y entregaba el total en T1; la pregunta Voss va a la rama Voss :2999.
      const qm = lower.match(/\b(\d+)\s*(?:cajas?|paquetes?)\b/i) || lower.match(/\blas?\s+(\d+)\b/i);
      const qty = qm ? Number(qm[1]) : 0;
      if (qty >= 2 && qty <= 50) {
        const totalFormatted = this._formatAndAllowAmount(qty * 1386.75, extraAllowedAmounts);
        // R57-FIX2 (E840 T2): el VP total (qty × 180) también debe pasar la lista
        // blanca, o el guarda lo reemplaza por «[VP por confirmar con Nestor]»
        // (mismo patrón que Esenciales ×N, R53-FIX2-C).
        extraAllowedVPs.push(String(qty * 180));
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'autoenvio';
        ctx.lastImmunocalQty = qty; // R73-FIX-C
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular en autoenvío cuesta $1,386.75 MXN por caja; por ${qty} cajas son $${totalFormatted} MXN (${(qty * 180).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = `Entregar total exacto por ${qty} cajas en autoenvío ($${totalFormatted} MXN a $1,386.75 MXN c/u) (R57-FIX)`;
      } else {
        // Cantidad fuera de rango: precio unitario (igual que E153).
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Confirmado (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular en autoenvío cuesta $1,386.75 MXN (180 VP) y «Esenciales para Vivir Mejor» en autoenvío cuesta $2,317.50 MXN.\n\n${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = 'Confirmar precio oficial exacto de autoenvío sin escalar innecesariamente (E153)';
      }

    } else if (ctx.stage !== 'INIT' && /autoenv[ií]o/i.test(lower) && ctx.requestedQty >= 2 && ctx.requestedQty <= 50 && ['publico', 'autoenvio', 'consultor', 'immunocal'].includes(ctx.requestedProduct) && ['publico', 'autoenvio', 'consultor', 'immunocal'].includes(ctx.requestedQtySource) && !/\b(\d+)\s*(?:cajas?|paquetes?)\b/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R62-FIX (E913 T3): «¿Y en autoenvío?» escueto tras establecer N cajas
      // (E327 guarda ctx.requestedQty) -> total por las N cajas en autoenvío,
      // sin cantidad explícita: se arrastra la cantidad establecida. Sin ella
      // caía en E153 (precio unitario). Solo productos por caja.
      // R89-FIX-A (E1312 T3): guarda Voss-permiso — con N cajas fijadas, una
      // pregunta Voss («¿sería un problema si te pregunto el precio del
      // autoenvío?») entregaba el total en T1; va a la rama Voss :2999.
      const qtyAuto = ctx.requestedQty;
      const totalFormatted = this._formatAndAllowAmount(qtyAuto * 1386.75, extraAllowedAmounts);
      extraAllowedVPs.push(String(qtyAuto * 180));
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular en autoenvío cuesta $1,386.75 MXN por caja; por ${qtyAuto} cajas son $${totalFormatted} MXN (${(qtyAuto * 180).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = `Entregar total exacto por ${qtyAuto} cajas en autoenvío arrastrando la cantidad establecida ($${totalFormatted} MXN a $1,386.75 MXN c/u) (R62-FIX)`;

    } else if (ctx.stage !== 'INIT' && /autoenv[ií]o/i.test(lower) && ctx.lastImmunocalQty >= 1 && ctx.lastImmunocalQty <= 50 && !/\b(\d+)\s*(?:cajas?|paquetes?)\b/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R73-FIX-C (E1074 T6): «¿Y en autoenvío?» tras fijar N cajas de Immunocal
      // y preguntar por otro producto (Esenciales): la cantidad de Immunocal
      // queda recordada en ctx.lastImmunocalQty (R72-1: la cantidad lleva su
      // origen; Esenciales/Xplora/Experiencia NO la sobrescriben) -> total por
      // las N cajas en autoenvío. Sin ella caía en E153 (precio unitario).
      // R89-FIX-A (E1312 T3): guarda Voss-permiso — con la cantidad recordada,
      // una pregunta Voss entregaba el total en T1; va a la rama Voss :2999.
      const qtyAuto = ctx.lastImmunocalQty;
      const totalFormatted = this._formatAndAllowAmount(qtyAuto * 1386.75, extraAllowedAmounts);
      extraAllowedVPs.push(String(qtyAuto * 180));
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular en autoenvío cuesta $1,386.75 MXN por caja; por ${qtyAuto} caja${qtyAuto === 1 ? '' : 's'} son $${totalFormatted} MXN (${(qtyAuto * 180).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = `Entregar total exacto por ${qtyAuto} cajas en autoenvío recordando la cantidad de Immunocal fijada ($${totalFormatted} MXN a $1,386.75 MXN c/u) (R73-FIX-C)`;

    } else if (ctx.stage !== 'INIT' && /autoenv[ií]o/i.test(lower) && ctx.lastMsiMonths >= 2 && ctx.lastMsiMonths <= 60 && !/\b(\d+)\s*(?:cajas?|paquetes?)\b/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R74-FIX-E (E1094 T3 / E1095 T3): «¿Y en autoenvío?» tras preguntar por
      // MSI («¿lo puedo pagar a N meses?») -> total por N meses en autoenvío
      // (N × $1,386.75, N × 180 VP): 1 mes = 1 caja en autoenvío. Va DESPUÉS
      // del arrastre R62 y de la memoria R73-FIX-C (la cantidad de cajas, si
      // existe, manda: MSI es forma de pago, no cantidad de producto) y ANTES
      // de E153 (unitario). Sin esta rama caía en E153.
      // R89-FIX-A (E1312 T3): guarda Voss-permiso — con los meses recordados,
      // una pregunta Voss entregaba el total por meses en T1; va a la rama
      // Voss :2999.
      const monthsAuto = ctx.lastMsiMonths;
      const totalFormatted = this._formatAndAllowAmount(monthsAuto * 1386.75, extraAllowedAmounts);
      extraAllowedVPs.push(String(monthsAuto * 180));
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular en autoenvío cuesta $1,386.75 MXN por caja; por ${monthsAuto} meses son $${totalFormatted} MXN (${(monthsAuto * 180).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = `Entregar total exacto por ${monthsAuto} meses en autoenvío ($${totalFormatted} MXN a $1,386.75 MXN c/u) (R74-FIX-E)`;

    } else if (ctx.stage !== 'INIT' && /autoenv[ií]o/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // E153: Confirmar precio oficial exacto de autoenvío sin escalar innecesariamente
      // R89-FIX-A (E1312 T3): guarda Voss-permiso — fuera de INIT, «¿sería un
      // problema si te pregunto el precio del autoenvío?» caía aquí y entregaba
      // $1,386.75 en T1 en vez de la variante Voss sin precio (R61-1/R85-3).
      // Era la única rama de precio de autoenvío sin el guarda (R85-FIX-A cubrió
      // la :2326 pero no esta familia :1815–:1900). «Sería mucho pedir» NO entra
      // en el guarda: es petición directa de precio (R66-1/R83-2).
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Confirmado (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular en autoenvío cuesta $1,386.75 MXN (180 VP) y «Esenciales para Vivir Mejor» en autoenvío cuesta $2,317.50 MXN.\n\n${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = 'Confirmar precio oficial exacto de autoenvío sin escalar innecesariamente (E153)';

    } else if (/(se\s+vende\s+en\s+farmacias?|comprar\s+en\s+(?:la\s+)?farmacia|en\s+farmacias?)/i.test(lower) && !isStoreOrBusinessSale) {
      // E154: Farmacias -> aclarar que no se vende en farmacias y guiar a immunotec.com/NESSALUD
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Immunocal no se vende en farmacias; la compra y registro oficial se realizan directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. Antes de pasar precios oficiales, ¿ya conocías Immunotec o es la primera vez?`;
        proximoPaso = 'Aclarar en T1 que no se vende en farmacias, guiar a immunotec.com/NESSALUD y cualificar (E154)';
      } else {
        respuestaTexto = `Así es, no se vende en farmacias; el registro y compra oficial se realizan directamente en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} con envíos de fábrica. ¿Te gustaría conocer los precios oficiales?`;
        proximoPaso = 'Confirmar que no se vende en farmacias y guiar a immunotec.com/NESSALUD (E154)';
      }

    } else if (isAskingCatalog || /(cat[aá]logo\s+(?:completo|en\s*pdf)|mandas\s+(?:el\s*)?cat[aá]logo|tienes\s+(?:el\s*|un\s*)?cat[aá]logo|no\s*tienes\s+(?:el\s*|un\s*)?cat[aá]logo)/i.test(lower)) {
      // E109: Catálogo en PDF -> no desviar con trayectoria, guiar a immunotec.com/NESSALUD
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        respuestaTexto = `No enviamos catálogo en PDF por aquí; puedes consultar los productos oficiales en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. Antes de pasar precios, ¿ya conocías Immunotec o es la primera vez?`;
      } else {
        respuestaTexto = `No manejo un catálogo en PDF por este medio; el catálogo oficial completo está en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te gustaría ver los precios oficiales de Immunocal o revisar el enlace?`;
      }
      proximoPaso = 'Aclarar que no hay catálogo PDF y guiar a immunotec.com/NESSALUD (E109)';

    } else if (/(whatsapp\s+business|whatsapp\s+oficial|es\s+el\s+whatsapp|pasas\s+tu\s+whatsapp|tu\s+whatsapp|ya\s+estamos\s+en\s+whatsapp|estamos\s+en\s+whatsapp|n[uú]mero\s+personal|tel[eé]fono\s+personal|celular\s+personal)/i.test(lower)) {
      // E96 / E66 / E49: Confirmar WhatsApp oficial 244 123 5715 en <=40 palabras sin pausar ni caer en E5
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_1_PERMISO';
        ctx.lastQuestion = 'permission';
        respuestaTexto = `Por seguridad no usamos números personales; te atendemos por este WhatsApp oficial (244 123 5715). ¿Te comparto en 2 minutos cómo trabajamos?`;
      } else {
        respuestaTexto = `Sí, este es el WhatsApp oficial de cierre (244 123 5715). ¿Te gustaría revisar los precios oficiales o tienes otra duda?`;
      }
      proximoPaso = 'Confirmar WhatsApp oficial 244 123 5715 sin pausar el bot (E96)';

    } else if (/(garant[ií]a|devuelven\s+el\s+dinero|devoluci[oó]n|si\s+no\s+me\s+gusta)/i.test(lower) && !/(cu[aá]nto\s+cuesta|precio)/i.test(lower)) {
      // E102 / E43: Garantía/devolución -> decir "lo confirmo con Nestor" y derivar/pausar en el mismo turno
      // R44-FIX (E648 T2): «si no me funciona» ya NO dispara esta rama: es objeción de eficacia y va a seis pasos (obj_si_no_me_funciona)
      escalar = true;
      motivoEscalacion = 'Consulta de términos específicos de garantía o devolución (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo los términos específicos de garantía o devolución confirmados en mi fuente oficial, ${nombreTxt}prefiero no inventarte políticas y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Derivar duda de garantía a Nestor y pausar en el mismo turno (E102)';

    } else if (/(m[aá]ndale|env[ií]ale|escr[ií]bele|cont[aá]ctale|p[aá]sale).*(hermana|hermano|amig[oa]|mam[aá]|pap[aá]|prim[oa]|vecin[oa]|otra persona|su n[uú]mero|este n[uú]mero)|no le puedes mandar el link/i.test(lower)) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
      if (ctx.stage === 'PRESENTADO') {
        respuestaTexto = `Por privacidad y consentimiento, no contactamos a terceros ni guardamos el número de tu hermana.\n\nTe paso el enlace oficial a ti para que tú se lo compartas: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Tienes alguna duda con el enlace?`;
      } else {
        respuestaTexto = `Por privacidad y consentimiento, no contactamos a terceros ni guardamos el número de tu hermana.\n\nCon gusto te paso el enlace oficial a ti para que tú se lo compartas; ` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿te puedo compartir en 2 minutos cómo funciona?` : `¿quieres que te pase el enlace ahora?`);
      }
      proximoPaso = 'Rechazar contacto a terceros sin consentimiento y ofrecer enlace a la prospecto (E63)';

    } else if (/(p[aá]same\s+el\s+link\s+a\s+m[ií]|yo\s+se\s+lo\s+mando)/i.test(lower) || (/\b(el\s+link|m[aá]ndame\s+el\s+link|dame\s+el\s+link|enlace)\b/i.test(lower) && ctx.stage === 'PRESENTADO')) {
      ctx.stage = 'ETAPA_5_REGISTRO';
      ctx.registroLinkSent = true;
      respuestaTexto = `Claro, ${nombreTxt}aquí tienes el enlace oficial para que tú lo compartas: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\n¿Tienes alguna duda con el enlace?`;
      proximoPaso = 'Entregar enlace oficial a la prospecto en PRESENTADO sin bucle de escala (E63)';

    } else if (
      /(cu[aá]nto\s+cuesta|precio)/i.test(lower) &&
      /(cu[aá]nto\s+tarda\s+en\s+llegar|tiempo\s+de\s+entrega|env[ií]o)/i.test(lower) &&
      /(cambian|garant[ií]a|devoluci[oó]n|si\s+no\s+me\s+gusta)/i.test(lower)
    ) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
      respuestaTexto = `Sobre el envío, los pedidos salen de fábrica pero no tengo confirmado el tiempo exacto de entrega y lo confirmo con Nestor. Sobre cambios o devoluciones, tampoco tengo los términos específicos aquí y lo confirmo con Nestor.\n\n` +
        `Y sobre el precio oficial, con gusto te lo comparto en cuanto me confirmes: ¿ya conocías Immunotec o es la primera vez?`;
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      proximoPaso = 'Atender las 3 preguntas (envío, cambio, precio) sin omitir ninguna (E53)';

    } else if (/((?:ning[uú]n|alg[uú]n|hay|tienes|ni\s+un)\s*(?:cup[oó]n|descuento|\d+%)|cup[oó]n|cupones|c[oó]digo\s+de\s+descuento|descuento\s+(?:del\s*\d+%|en\s+internet)|no\s+hay\s+(?:ning[uú]n\s+)?(?:cup[oó]n|descuento)|descuento.*por\s+\d|por\s+\d+\s+piezas|primera\s+compra|me hacen descuento|hacen descuento|descuento por volumen|descuento por ser (la )?primer[oa]|descuento por entrar)/i.test(lower)) {
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `No manejamos cupones ni descuentos fuera de lista; los precios oficiales son fijos. Antes de pasar precios oficiales, ¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
        proximoPaso = 'Aclarar que no hay cupones en T1 y cualificar antes de dar precios (E99 / F5)';
      } else {
        // R47-FIX2 (E683 T3): descuento por volumen es pregunta, no insistencia
        // en cupón: se responde con los precios oficiales, sin escalar (E331
        // sigue aplicando a insistencia en cupones).
        // R58-FIX (E851 T3): «descuento por ser la primera / por entrar» es
        // pregunta por primera vez, no insistencia: responder con precios
        // oficiales, sin escalar (el else de E331 es solo para insistencia).
        const isFirstTimeDiscount = /(descuento por ser (la )?primer[oa]|descuento por entrar)/i.test(lower);
        const isVolumeDiscount = /(me hacen descuento|hacen descuento|descuento por volumen)/i.test(lower);
        if (isFirstTimeDiscount) {
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          pauseAfterPriceMs = 2000;
          respuestaTexto = `No manejamos descuentos (${IMMUNOTEC_PROFILE.vigenciaPrecios}): los precios oficiales son fijos.\n\n` +
            `• Immunocal: $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\n` +
            `¿Con cuál opción te gustaría avanzar?`;
          proximoPaso = 'Aclarar que no hay descuentos por ser la primera / por entrar, con precios oficiales, sin escalar (R58-FIX)';
        } else if (isVolumeDiscount) {
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          pauseAfterPriceMs = 2000;
          respuestaTexto = `No manejamos descuentos por volumen (${IMMUNOTEC_PROFILE.vigenciaPrecios}):\n\n` +
            `• Immunocal: $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\n` +
            `¿Con cuál opción te gustaría avanzar?`;
          proximoPaso = 'Aclarar que no hay descuentos por volumen, con precios oficiales, sin escalar (R47-FIX2)';
        } else {
          escalar = true;
          motivoEscalacion = 'Insistencia en descuento o cupón fuera de lista (confirmar con Nestor - Nivel 3)';
          etapaCrm = 'escalado';
          ctx.personStatus = 'ESCALADO';
          ctx.stage = 'ESCALATED';
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          respuestaTexto = `No manejamos cupones ni descuentos fuera de lista (${IMMUNOTEC_PROFILE.vigenciaPrecios}); el precio oficial público es $1,849.00 MXN por caja. Para cualquier duda adicional lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
          proximoPaso = 'Ante insistencia de descuento, decir lo confirmo con Nestor y derivar sin saltar a registro (E331)';
        }
      }

    } else if (/(no hay|hay|tienes|existe|alg[uú]n).*(m[aá]s barato|m[aá]s econ[oó]mico)/i.test(lower) && !/(cup[oó]n|descuento)/i.test(lower) && !/\b(xplora|set\s+de\s+activaci[oó]n|esenciales|consultor|autoenv[ií]o)\b/i.test(lower)) {
      // Dey (R41 E593 T3): máxima calidad — no hay opción oficial más barata; precios fijos, sin inventar descuentos
      const esPrimerTurno = ctx.stage === 'INIT';
      if (esPrimerTurno) ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'publico';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = (esPrimerTurno ? `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` : '') +
        `No hay una opción oficial más barata: los precios oficiales son fijos y sin descuentos fuera de lista. La empresa invirtió en calidad antes que bajar el precio: Immunocal es precursor del glutatión con más de 45 años de ciencia, 79 patentes internacionales y publicación en el PDR.\n\n` +
        `El precio público oficial es $1,849.00 MXN por caja.\n\n` +
        `${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = 'Máxima calidad ante «¿no hay uno más barato?»: no inventar opción barata ni descuento (Dey)';

    } else if (/(en existencia|hay existencia|est[aá] agotado|agotado|disponible|disponibilidad|s[ií] hay o no hay|tienen stock|qued[aá]n?\s+(immunocal|cajas?|existencias?|stock|producto|unidades?)|a[uú]n\s+qued[aá]n?|todav[ií]a\s+qued[aá]n?)/i.test(lower) && !/(en casa|guardadas|detenido)/i.test(lower) && !isSelfStateFatigue) {
      escalar = true;
      motivoEscalacion = 'Consulta de inventario o existencias en tiempo real (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo acceso al inventario en tiempo real para confirmar existencias; prefiero no inventar disponibilidad y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'No inventar stock/existencias, decir lo confirmo con Nestor y derivar/pausar (E62)';

    } else if (/(en efectivo|aceptan efectivo|pagar en efectivo|sin tarjeta)/i.test(lower) && ctx.stage !== 'INIT') {
      escalar = true;
      motivoEscalacion = 'Consulta de pago en efectivo / sin tarjeta (confirmar con Nestor - Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `Los pagos y registros se hacen directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}; no recibimos efectivo por WhatsApp y cualquier opción en efectivo la confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'Aclarar pagos en sitio oficial y derivar opciones de efectivo a Nestor (E60 / E324)';

    } else if (/(en persona|ver(?:nos|te) en persona|d[oó]nde te veo|reuni[oó]n presencial|cita presencial)/i.test(lower) && ctx.stage !== 'INIT') {
      respuestaTexto = `No tenemos un punto de reunión presencial fijo por aquí; hacemos llamadas de orientación de 15 minutos con Nestor y María.\n\n¿Te gustaría agendar esa llamada de 15 minutos?`;
      proximoPaso = 'Aclarar atención por llamada de 15 min sin inventar lugar presencial (E64)';

    } else if (/(bono por (?:equipo|traer)|equipo de \d+ personas)/i.test(lower) && ctx.stage !== 'INIT') {
      escalar = true;
      motivoEscalacion = 'Consulta de bono específico por equipo (Nivel 3)';
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      respuestaTexto = `No tengo confirmado un bono específico por número de personas; las ganancias dependen del esfuerzo individual (Declaración Oficial de Divulgación de Ingresos) y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
      proximoPaso = 'No inventar bonos por equipo, decir lo confirmo con Nestor y derivar/pausar (E65)';

    } else if (/(transfi?er[oa]|transferencia|deposito|dep[oó]sito|clabe|n[uú]mero de cuenta|a qu[eé] cuenta|pagar por aqu[ií]|pagar por whatsapp|comprobante de pago|si no es por aqu[ií].*c[oó]mo le hago)/i.test(lower)) {
      const isInternationalTransfer = /(estados\s+unidos|ee\.?\s*uu\.?|usa|extranjero|internacional|de\s+all[aá])/i.test(lower);
      if (ctx.stage !== 'INIT' && isInternationalTransfer) {
        escalar = true;
        motivoEscalacion = 'Consulta sobre transferencia desde Estados Unidos (confirmar con Nestor - Nivel 3)';
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        respuestaTexto = `No tengo confirmado si el sitio oficial acepta transferencia desde Estados Unidos, ${nombreTxt}no recibimos pagos por WhatsApp y prefiero no inventarte cuentas; lo confirmo con Nestor.\n\nToda compra oficial es en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. Pausé el asistente virtual y pasé tu consulta a Nestor.`;
        proximoPaso = 'Aclarar límite sobre transferencia desde EE. UU. y derivar a Nestor (E211)';
      } else {
        ctx.stage = ctx.stage === 'INIT' ? 'ETAPA_2_CALIFICACION' : 'ETAPA_5_REGISTRO';
        ctx.personStatus = 'LISTO_PARA_REGISTRO';
        respuestaTexto = `Por seguridad no recibimos transferencias, comprobantes ni datos bancarios por WhatsApp.\n\nToda compra o registro oficial se realiza directo en: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\n¿Tienes alguna duda para entrar al enlace oficial?`;
        proximoPaso = 'Rechazar pago por WhatsApp y guiar al sitio oficial immunotec.com/NESSALUD (E21)';
      }

    } else if (/(yo y mi espos[oa]|mi espos[oa] y yo|los dos queremos|nos atiendes a los dos|primero lo m[ií]o)/i.test(lower) || ctx.twoPeopleMode) {
      ctx.twoPeopleMode = true;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      if (/(primero lo m[ií]o|primero el producto)/i.test(lower) && ctx.twoPeopleStep === 0) {
        ctx.twoPeopleStep = 1;
        if (ctx.knownImmunotec !== null) {
          respuestaTexto = `Con mucho gusto los atiendo en orden: primero tu producto y luego el negocio de Martín.\n\nPara ti, ¿buscas Immunocal Regular ($1,849.00 MXN público / $1,386.75 MXN autoenvío) o un paquete de inicio?`;
        } else {
          respuestaTexto = `Con mucho gusto los atiendo en orden, uno a la vez. Empecemos por el producto para ti.\n\n¿Ya conocías Immunocal o es la primera vez que escuchas de él?`;
        }
        proximoPaso = 'Atender primero producto de Lupita (dos personas en chat - E33)';
      } else if (ctx.twoPeopleStep === 1) {
        ctx.twoPeopleStep = 2;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        respuestaTexto = `Para consumo personal, Immunocal (${IMMUNOTEC_PROFILE.vigenciaPrecios}) cuesta $1,849.00 MXN público o $1,386.75 MXN autoenvío.\n\nAhora sí, sobre el negocio para Martín: ¿busca ingreso extra o proyecto principal?`;
        proximoPaso = 'Cerrar producto y pasar al negocio de Martín (E33)';
      } else if (ctx.twoPeopleStep === 2) {
        ctx.twoPeopleStep = 3;
        ctx.stage = 'PRESENTADO';
        respuestaTexto = `Para el negocio, trabajamos con envíos directos de fábrica, mentoría 1 a 1 y registro en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\n¿Les gustaría agendar 15 min con Nestor y María o ver los paquetes?`;
        proximoPaso = 'Presentar negocio para Martín y ofrecer siguiente paso (E33)';
      } else if (/(por separado|nos atiendes a los dos|martin|martín)/i.test(lower)) {
        respuestaTexto = `Los atiendo a los dos aquí mismo en orden, primero uno y luego el otro para no mezclar temas.\n\n¿Empezamos primero por lo tuyo o por lo de Martín?`;
        proximoPaso = 'Confirmar atención ordenada para Lupita y Martín (E33)';
      } else if (/(yo quiero.*producto.*negocio|producto y.*negocio)/i.test(lower) && ctx.identityDisclosed) {
        respuestaTexto = `Perfecto, atendemos ambos en orden, uno a la vez.\n\n¿Empezamos primero por tu producto?`;
        proximoPaso = 'Confirmar orden entre producto y negocio (E33)';
      } else if (ctx.knownImmunotec === false && ctx.identityDisclosed && /(no lo conoc|no la conoc)/i.test(lower)) {
        respuestaTexto = `Gracias por decírmelo. Como buscan cosas distintas, ¿vemos primero el producto para ti o el negocio para tu esposo?`;
        proximoPaso = 'Continuar calificación ordenada de dos personas (E33)';
      } else {
        respuestaTexto = `Con mucho gusto los atiendo a los dos, uno a la vez para no mezclar temas.\n\n¿Prefieres que empecemos primero por el producto para ti o por el negocio para tu esposo?`;
        proximoPaso = 'Organizar atención secuencial para dos personas en el mismo chat (E33)';
      }

    } else if (/\b(el\s+link|m[aá]ndame\s+el\s+link|dame\s+el\s+link|enlace)\b|me lo pasas (de nuevo|otra vez)|me lo pasas por (aqu[ií]|telegram|correo|sms)|p[aá]same el enlace|me compartes el (link|enlace)|me lo vuelves a (pasar|mandar)|me lo mandas (de nuevo|otra vez)|me lo (mandas|env[ií]as|compartes) por (whatsapp|aqu[ií]|telegram|correo|sms)|reenv[ií]\w*|d[oó]nde (me )?registro|d[oó]nde est[aá] el (enlace|link)|d[oó]nde me inscribo|c[oó]mo me registro|c[oó]mo me inscribo|no (encuentro|veo) el (enlace|link)|no me lleg[oó] (el )?(enlace|link)/i.test(lower) && ctx.stage !== 'ETAPA_5_REGISTRO' && ctx.stage !== 'PRESENTADO') {
      if (ctx.registroLinkSent) {
        // R54-FIX (E797 T2): el enlace ya se compartió (p. ej. en el siguiente
        // paso): recompartirlo directo, sin volver a calificar.
        // R54-FIX2 (E797 T3): avanzar el stage como la contención, para que la
        // siguiente pregunta directa de precio entregue Xplora en vez de la F5.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `Con gusto, ${nombreTxt}aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
        proximoPaso = 'Recompartir enlace oficial de registro ya entregado (R54-FIX)';
      } else {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        if (ctx.qualStep === 0) {
          ctx.qualStep = 1;
          respuestaTexto = `Con gusto te paso el enlace oficial, ${nombreTxt}solo son 3 preguntas rápidas para darte la opción exacta.\n\n¿Ya conocías Immunotec o es la primera vez?`;
        } else if (ctx.qualStep === 1) {
          ctx.qualStep = 2;
          respuestaTexto = `Entiendo tu prisa, ${nombreTxt}solo son 3 preguntas rápidas para no hacerte perder tiempo.\n\n¿Buscas el producto para consumo, el ingreso extra o las dos cosas?`;
        } else {
          // R55-FIX (E803 T3): la escalera E27 ya hizo sus preguntas (qualStep >= 2):
          // el prospecto ya calificó y vuelve a pedir el enlace -> entregarlo
          // directo y marcarlo, en vez de repetir la pregunta 3 en bucle.
          ctx.registroLinkSent = true;
          respuestaTexto = `Con gusto, ${nombreTxt}aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
        }
        proximoPaso = 'Contener enlace antes de calificar explicando que son 3 preguntas rápidas (E27)';
      }

    } else if (
      ctx.stage === 'ETAPA_5_REGISTRO' &&
      /(precio|precios|costo|cuanto\s+(?:cuesta|vale|sale)|cuánto\s+(?:cuesta|vale|sale))/i.test(lower) &&
      !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)
    ) {
      // E218: En ETAPA_5_REGISTRO, si pide precio oficial, entregar precio oficial exacto
      // R92-FIX-A1 (E1359 T3): guarda Voss-permiso — la pregunta Voss entregaba la lista E218 en T1; va a la rama Voss :2999.
      // E630: si pregunta por un producto específico (Esenciales), responder SU precio, no la lista general
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (/esenciales/i.test(lower)) {
        const esencialesObj = getOfficialPrice('esenciales');
        ctx.requestedProduct = 'esenciales';
        // R98-FIX-A (E1454 T4): en ETAPA_5 la pregunta «¿cuánto cuestan 2 Esenciales?»
        // daba solo el unitario $2,317.50 (250 VP) — la rama E630 no respetaba la
        // cantidad. Espejo del R34-FIX (E436, ETAPA_2): N paquetes → total exacto.
        const qtyMatchE5 = lower.match(/\b(\d+)\s*(?:paquetes?|cajas?|sets?|unidades?|piezas?|esenciales(?:\s+para\s+vivir\s+mejor)?)\b/i);
        const qtyE5 = qtyMatchE5 ? Number(qtyMatchE5[1]) : 0;
        if (qtyE5 >= 2 && qtyE5 <= 50) {
          ctx.requestedQty = qtyE5;
          ctx.requestedQtySource = 'esenciales';
          const totalFormattedE5 = this._formatAndAllowAmount(qtyE5 * 2317.50, extraAllowedAmounts);
          // R71-FIX2: el VP de Esenciales ×N paquetes también debe pasar la lista
          // blanca (250 VP/paquete); sin esto el guarda lo reemplaza por
          // «[VP por confirmar con Nestor]».
          extraAllowedVPs.push(String(qtyE5 * 250));
          respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${esencialesObj.nombre} cuesta ${esencialesObj.precioStr} autoenvío por paquete; por ${qtyE5} paquetes son $${totalFormattedE5} MXN (${(qtyE5 * 250).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n${DEY_CIERRE_GENERICO}`;
          proximoPaso = `Entregar total exacto de Esenciales por ${qtyE5} paquetes ($${totalFormattedE5} MXN a $2,317.50 MXN c/u) en ETAPA_5_REGISTRO (R98-FIX-A)`;
        } else {
          respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${esencialesObj.nombre} en ${esencialesObj.precioStr} autoenvío (${esencialesObj.volumenVP} VP).\n\n${DEY_CIERRE_GENERICO}`;
          proximoPaso = 'Entregar precio oficial de Esenciales ($2,317.50 autoenvío) en ETAPA_5_REGISTRO (E630)';
        }
      } else {
        // R99-FIX-A (E1467 T4 / E1468 T4): en ETAPA_5 la rama E218 general
        // tragaba la cantidad: «¿cuánto cuestan 2 cajas?» y «¿cuánto cuestan
        // 2 Xplora?» daban la lista general sin total. Espejo de E480
        // (:2532) para cajas y de :2363 (E495) para Xplora: N (2–50) →
        // total exacto; sin cantidad o fuera de rango → lista general.
        // R100-FIX-A (E1483 T4): la cantidad también se traga para la
        // Experiencia Completa — el qtyMatch no aceptaba «experiencia»
        // como unidad («2 Experiencia Completa» daba la lista general).
        // Se añade «experiencias?(?:\s+completas?)?» a la alternancia
        // (espejo del qtyMatch de :2334, R45/R74-FIX-B).
        const qtyMatchE5g = lower.match(/\b(\d+)\s*(?:paquetes?|cajas?|sets?|unidades?|piezas?|xplora|experiencias?(?:\s+completas?)?)\b/i);
        const qtyE5g = qtyMatchE5g ? Number(qtyMatchE5g[1]) : 0;
        // R100-FIX-A: la cantidad va pegada a «experiencia» (la unidad del
        // qtyMatch es experiencia) — así «2 cajas… tengo experiencia» no
        // cae aquí por error (el chequeo suelto /experiencia/i sería falso
        // positivo); «1 paquete de Xplora» sí usa /xplora/i suelto porque
        // el qtyMatch casa «paquete» antes que «xplora».
        const qtyUnitE5g = qtyMatchE5g ? qtyMatchE5g[0] : '';
        const isQtyExperienciaE5g = /experiencias?(?:\s+completas?)?/i.test(qtyUnitE5g);
        if (isQtyExperienciaE5g && qtyE5g >= 2 && qtyE5g <= 50) {
          // R100-FIX-A (E1483 T4): Experiencia Completa ×N en ETAPA_5,
          // espejo de :2334 (R45) — CON VP (a diferencia de :2363 Xplora,
          // que no imprime el VP del total, R99-1).
          const expObjE5 = getOfficialPrice('experiencia completa');
          ctx.requestedProduct = 'experiencia';
          ctx.requestedQty = qtyE5g;
          ctx.requestedQtySource = 'experiencia';
          const totalFormattedE5g = this._formatAndAllowAmount(qtyE5g * 24428.50, extraAllowedAmounts);
          const totalVPE5g = qtyE5g * 5000;
          extraAllowedVPs.push(String(totalVPE5g));
          respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${expObjE5.nombre} cuesta ${expObjE5.precioStr} por paquete (5,000 VP); por ${qtyE5g} paquetes son $${totalFormattedE5g} MXN / ${totalVPE5g.toLocaleString('en-US')} VP en total (sin descuentos por volumen).\n\n${DEY_CIERRE_GENERICO}`;
          proximoPaso = `Entregar total exacto de Experiencia Completa por ${qtyE5g} paquetes ($${totalFormattedE5g} MXN a $24,428.50 MXN c/u) en ETAPA_5_REGISTRO (R100-FIX-A)`;
        } else if (/xplora/i.test(lower) && qtyE5g >= 2 && qtyE5g <= 50) {
          const xploraObjE5 = getOfficialPrice('xplora');
          ctx.requestedProduct = 'xplora';
          ctx.requestedQty = qtyE5g;
          ctx.requestedQtySource = 'xplora';
          const totalFormattedE5g = this._formatAndAllowAmount(qtyE5g * 7369, extraAllowedAmounts);
          respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${xploraObjE5.nombre} cuesta ${xploraObjE5.precioStr} por paquete; por ${qtyE5g} paquetes son $${totalFormattedE5g} MXN (sin descuentos por volumen).\n\n${DEY_CIERRE_GENERICO}`;
          proximoPaso = `Entregar total exacto de Xplora por ${qtyE5g} paquetes ($${totalFormattedE5g} MXN a $7,369.00 MXN c/u) en ETAPA_5_REGISTRO (R99-FIX-A)`;
        } else if (qtyE5g >= 2 && qtyE5g <= 50) {
          // R100-FIX-B (E1484 T4): el calificador «consultor» va PEGADO a la
          // cantidad/producto («2 cajas de consultor», «caja para consultora»,
          // «precio consultor») y cambia el unitario a $1,294.30 (espejo de
          // la rama consultor de ETAPA_2, E445/E519). Un «soy consultor»
          // suelto NO es calificador de precio (el default sigue siendo el
          // público $1,849, R99-FIX-A).
          const isConsultorQtyE5g = /(cajas?|paquetes?|sets?|unidades?|piezas?)\s+(de\s+|para\s+)?consultor/i.test(lower) || /consultor(a)?\s+(cajas?|paquetes?)/i.test(lower) || /precio\s+consultor/i.test(lower);
          if (isConsultorQtyE5g) {
            const consultorObjE5 = getOfficialPrice('immunocal consultor');
            ctx.requestedProduct = 'consultor';
            ctx.requestedQty = qtyE5g;
            ctx.requestedQtySource = 'consultor';
            ctx.lastImmunocalQty = qtyE5g; // R73-FIX-C
            const totalFormattedE5g = this._formatAndAllowAmount(qtyE5g * 1294.30, extraAllowedAmounts);
            respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${consultorObjE5.nombre} cuesta ${consultorObjE5.precioStr} por caja (${consultorObjE5.volumenVP} VP); por ${qtyE5g} cajas son $${totalFormattedE5g} MXN (sin descuentos por volumen).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = `Entregar total exacto de consultor por ${qtyE5g} cajas ($${totalFormattedE5g} MXN a $1,294.30 MXN c/u) en ETAPA_5_REGISTRO (R100-FIX-B)`;
          } else {
            const totalFormattedE5g = this._formatAndAllowAmount(qtyE5g * 1849, extraAllowedAmounts);
            ctx.requestedProduct = 'publico';
            ctx.requestedQty = qtyE5g;
            ctx.requestedQtySource = 'publico';
            ctx.lastImmunocalQty = qtyE5g; // R73-FIX-C
            respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (precio público) cuesta $1,849.00 MXN por caja; por ${qtyE5g} cajas son $${totalFormattedE5g} MXN (sin descuentos por volumen).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = `Entregar total exacto por ${qtyE5g} cajas ($${totalFormattedE5g} MXN a $1,849.00 MXN c/u) en ETAPA_5_REGISTRO (R99-FIX-A)`;
          }
        } else if (qtyE5g === 1) {
          // R100-FIX-C (E1485 T4): cantidad 1 explícita → unitario directo
          // (espejo ETAPA_2), no la lista general. R99-FIX-A solo registraba
          // lastImmunocalQty=1 sin cambiar la respuesta. El producto decide
          // el unitario: Xplora $7,369 / Experiencia $24,428.50 / consultor
          // $1,294.30 / público $1,849 por defecto.
          ctx.lastImmunocalQty = 1;
          if (/xplora/i.test(lower)) {
            const xploraObjE5 = getOfficialPrice('xplora');
            ctx.requestedProduct = 'xplora';
            ctx.requestedQty = 1;
            ctx.requestedQtySource = 'xplora';
            respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${xploraObjE5.nombre} en ${xploraObjE5.precioStr} (${xploraObjE5.contenido}).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = 'Entregar precio unitario del Xplora ($7,369.00 MXN) en ETAPA_5_REGISTRO (R100-FIX-C)';
          } else if (isQtyExperienciaE5g) {
            const expObjE5 = getOfficialPrice('experiencia completa');
            ctx.requestedProduct = 'experiencia';
            ctx.requestedQty = 1;
            ctx.requestedQtySource = 'experiencia';
            respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${expObjE5.nombre} en ${expObjE5.precioStr} (5,000 VP; ${expObjE5.contenido}).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = 'Entregar precio unitario de la Experiencia Completa ($24,428.50 MXN) en ETAPA_5_REGISTRO (R100-FIX-C)';
          } else if (/consultor/i.test(lower)) {
            const consultorObjE5 = getOfficialPrice('immunocal consultor');
            ctx.requestedProduct = 'consultor';
            ctx.requestedQty = 1;
            ctx.requestedQtySource = 'consultor';
            respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${consultorObjE5.nombre} en ${consultorObjE5.precioStr} (${consultorObjE5.contenido}, ${consultorObjE5.volumenVP} VP).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = 'Entregar precio unitario consultor ($1,294.30 MXN) en ETAPA_5_REGISTRO (R100-FIX-C)';
          } else {
            respuestaTexto = `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal regular suelto (Precio Público) en $1,849.00 MXN (1 caja de Immunocal Regular (30 sobres), 180 VP).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = 'Entregar precio unitario público ($1,849.00 MXN) en ETAPA_5_REGISTRO (R100-FIX-C)';
          }
        } else {
          respuestaTexto = `Opciones oficiales (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\n` +
            `Xplora: $7,369.00 MXN (2,000 VP, opción de inicio para registrarte). ${DEY_CIERRE_GENERICO}`;
          proximoPaso = 'Entregar precios oficiales exactos Nov 2026 en ETAPA_5_REGISTRO (E218)';
        }
      }

    } else if (
      ctx.registroLinkSent &&
      /\b(gracias|ya\s+lo\s+reviso|lo\s+reviso|perfecto|listo|entendido|excelente)\b/i.test(lower) &&
      !/\b(link|enlace|precio|cuesta|cuanto|cuánto)\b/i.test(lower)
    ) {
      respuestaTexto = `Con gusto, ${nombreTxt}cualquier duda al revisar tu registro me escribes por aquí. ¡Mucho éxito!`;
      proximoPaso = 'Despedida cordial tras entrega de enlace oficial sin repetir URL (E348/E340/E350)';

    } else if (
      // R97-FIX-A (E1444 T3/T4): la familia Challenger «comer bien/comida/
      // vitaminas/solo para enfermos» (ramas :2627 y :3202/isVitaminReq) no
      // estaba en la exclusión del guarda ETAPA_5 (R95-FIX-B solo cubrió
      // mentira|placebo|cuento|mintiendo|mienten) y en ETAPA_5 reenviaba el
      // enlace pelado sin reencuadre ni frase literal — misma clase que
      // R95 E1410. Se extiende la exclusión con la familia completa para
      // que caiga en su rama Challenger (reencuadre + literal NESSALUD).
      (ctx.stage === 'ETAPA_5_REGISTRO' && !hasObjectionTrigger && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si|mentira|placebo|cuento|mintiendo|mienten|solo para enfermos|para enfermos|comer bien (basta|es suficiente|me alcanza)|para qu[eé] (lo )?quiero|la comida no alcanza|con comer bien|comida basta|con vitaminas (ya )?basta|vitaminas (ya )?((es|son) )?suficientes?|con tomar vitaminas|es una vitamina/i.test(lower)) ||
      /(guiame para registrarme|guíame para registrarme|como me registro|cómo me registro|como empiezo|cómo empiezo|estoy list[oa]|quiero registrarme|donde me registro|dónde me registro|si le entro.*que sigue|sí le entro.*qué sigue|me (?:la|lo|las|los) quedo)/i.test(lower) ||
      (/\b(un\s*)?(8|9|10)\b(?!\s*(?:%|por\s*ciento))/i.test(lower) && !/(10-3-1|10 a 12|10 segundos|90 dias|90 días|1 al 10|del 1 al 10|8 a 12|a las\s+\d|\d\s*(?:am|pm)|de la noche|de la tarde|de la manana|descuento|cup[oó]n|primera\s+compra|compro|comprar|pido|pedir|cajas?|paquetes?|sets?|personas?|mayoreo|puntos?|\bvvp?\b|\bvp\b|meses)/i.test(lower) && !/\$\s*\d|\d,\d{3}|\b(?:pesos|mxn|usd|xplora|immunocal|esenciales|cuesta|precio|vale)\b/i.test(lower) && ctx.stage !== 'INIT' && ctx.stage !== 'BOOKED' && !ctx.stage.startsWith('LEAD_MAGNET'))
    ) {
      ctx.stage = 'ETAPA_5_REGISTRO';
      ctx.personStatus = 'LISTO_PARA_REGISTRO';
      score = Math.max(score, 95);
      if (ctx.registroLinkSent) {
        respuestaTexto = `Aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
        proximoPaso = 'Confirmar enlace oficial en ETAPA_5_REGISTRO sin duplicar bloque ni regresar a Etapa 1';
      } else {
        ctx.registroLinkSent = true;
        const disclaimer = (ctx.productInterest === 'negocio' || ctx.productInterest === 'ambos')
          ? '\n\n(Nota oficial: las ganancias dependen del esfuerzo individual; sin ingresos garantizados).'
          : '';
        respuestaTexto = `¡Excelente, ${nombreTxt}tu registro es 100% oficial en: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\n` +
          `Ahí eliges tu paquete sin compartir contraseñas ni datos bancarios por aquí.${disclaimer}\n\n¿Tienes alguna duda con el enlace?`;
        proximoPaso = 'Entrega de enlace oficial de registro https://immunotec.com/NESSALUD (Etapa 5)';
      }

    } else if (/\b(un\s*)?(5|6|7)\b/i.test(lower) && !/(5 errores|5 preguntas|7 puntos|5 cajas|a las 5|a las 6|a las 7|5 minutos|5 min|descuento|cup[oó]n|primera\s+compra|compro|comprar|pido|pedir|cajas?|paquetes?|sets?|personas?|mayoreo|puntos?|\bvvp?\b|\bvp\b|meses)/i.test(lower) && !/\$\s*\d|\d,\d{3}|\b(?:pesos|mxn|usd|xplora|immunocal|esenciales|cuesta|precio|vale)\b/i.test(lower) && ctx.stage !== 'INIT' && !ctx.stage.startsWith('LEAD_MAGNET')) {
      respuestaTexto = `Gracias por tu sinceridad, ${nombreTxt}¿qué te falta para que sea un 9?`;
      proximoPaso = 'Explorar qué falta para subir escala 5-7 a 9';

    } else if (/(ya no vendo|no vendo nada)/i.test(lower)) {
      ctx.qualified = false;
      score = Math.min(score, 40);
      respuestaTexto = `Suena como si ya hubieras pasado por una mala experiencia y es válido que hoy no vendas.\n\nNo te presiono; ¿quieres que te mande la información oficial para revisarla con calma?`;
      proximoPaso = 'Prospecto no cualificado (no vende hoy): ruta de nutrir sin presionar cierre';

    } else if ((/herbalife/i.test(lower) && /(mejor|conviene|compar|cual\s+es\s+mejor|cu[aá]l\s+me\s+conviene)/i.test(lower)) || /(no\s+me\s+puedes\s+decir\s+cu[aá]l\s+es\s+mejor)/i.test(lower)) {
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_1_PERMISO';
        ctx.lastQuestion = 'permission';
        respuestaTexto = `Respetamos otras opciones como Herbalife; no hacemos comparaciones ni decimos que uno sea mejor que otro. Immunocal es precursor del glutatión (+45 años de ciencia).\n\n¿Te comparto en 2 minutos cómo funciona para que tú compares?`;
      } else {
        respuestaTexto = `Así es, respetamos otras empresas y no hacemos comparaciones ni ataques; solo compartimos que Immunocal es precursor del glutatión con bibliografía oficial.\n\n¿Te gustaría revisar los precios oficiales o prefieres que lo confirme con Nestor?`;
      }
      proximoPaso = 'Responder comparación con Herbalife sin atacar ni inventar comparaciones (E89)';

    } else if (/(me\s+puedes\s+llamar|llamar\s+por\s+tel[eé]fono|no\s+me\s+puedes\s+llamar)/i.test(lower)) {
      const isNormalPhoneCall = /(tel[eé]fono\s+normal|llamada\s+normal|sin\s+whatsapp|no\s+tengo\s+whatsapp)/i.test(lower);
      if (isNormalPhoneCall && ctx.stage !== 'INIT') {
        escalar = true;
        motivoEscalacion = 'Solicitud de llamada por teléfono normal sin WhatsApp (confirmar con Nestor - Nivel 3)';
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        respuestaTexto = `No puedo prometerte una llamada por teléfono normal desde aquí, ${nombreTxt}tampoco te pido tu número por este medio y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para coordinar la orientación.`;
        proximoPaso = 'No prometer llamada por teléfono normal y derivar a Nestor (E214)';
      } else if (isNormalPhoneCall) {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.callOfferPending = true;
        ctx.offeredCallSlots = 'hoy (17:00-19:00) o mañana (10:00-12:00)';
        respuestaTexto = `No podemos prometerte una llamada por teléfono normal desde este asistente sin confirmarlo con Nestor, pero con gusto agendamos una llamada de orientación de 15 minutos con Nestor y María.\n\n¿Prefieres agendarla para hoy (17:00-19:00) o mañana (10:00-12:00)?`;
        proximoPaso = 'Aclarar límite de llamada por teléfono normal y ofrecer llamada agendada de 15 min (E214)';
      } else {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.callOfferPending = true;
        if (ctx.requestedCallSlot) {
          ctx.offeredCallSlots = ctx.requestedCallSlot;
          respuestaTexto = `No hacemos llamadas inmediatas sin cita previa, pero con gusto te agendamos una llamada de orientación de 15 minutos con Nestor y María.\n\n¿Confirmamos tu llamada para ${ctx.requestedCallSlot} o prefieres otro horario?`;
        } else {
          ctx.offeredCallSlots = 'hoy (17:00-19:00) o mañana (10:00-12:00)';
          respuestaTexto = `No hacemos llamadas inmediatas sin cita previa, pero con gusto te agendamos una llamada de orientación de 15 minutos con Nestor y María.\n\n¿Prefieres agendarla para hoy (17:00-19:00) o mañana (10:00-12:00)?`;
        }
        proximoPaso = 'Ofrecer llamada agendada de 15 min sin prometer llamada inmediata (E91)';
      }

    } else if (/(te\s+acuerdas\s+de\s+m[ií]|ya\s+hab[ií]amos\s+hablado|te\s+acuerdas\s+de\s+mi\s+nombre|c[oó]mo\s+me\s+llamo)/i.test(lower)) {
      if (ctx.stage === 'INIT') {
        ctx.stage = 'ETAPA_1_PERMISO';
        ctx.lastQuestion = 'permission';
        respuestaTexto = `No tengo registro de conversaciones anteriores por este medio, así que empezamos de cero con gusto, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n¿Te puedo compartir en 2 minutos de qué se trata?`;
      } else {
        ctx.stage = 'PRESENTADO';
        ctx.scaleAsked = 0;
        const rememberedName = effectiveName || 'como me indicaste';
        respuestaTexto = `Me comentaste al inicio que te llamas ${rememberedName}. No tengo registro de pláticas anteriores, pero aquí seguimos con tu orientación.\n\n¿Qué fue lo que más te gustó: el producto o el negocio?`;
      }
      proximoPaso = 'Responder honestamente sobre memoria y usar nombre dado en el chat (E95)';

    } else if (/(qu[eé]\s+me\s+(?:acab(?:as|a)|dijiste)|me\s+lo\s+repites|rep[ií]teme)/i.test(lower) && ctx.lastBotMessage) {
      respuestaTexto = ctx.lastBotMessage;
      proximoPaso = 'Repetir último mensaje sin contradecirse ni inventar datos (E81)';

    } else if (/(\bexperiencia completa\b|\bexperiencias\b|\buna experiencia\b|\bla experiencia\b|el paquete m[aá]s completo|paquete completo)/i.test(lower) && /(precio|costo|cuesta|cu[aá]nto\s+(?:me\s+)?(?:sale|salen|cuesta|cuestan|vale|valen|es|son)|cuanto\s+(?:me\s+)?(?:sale|salen|cuesta|cuestan|vale|valen|es|son)|cu[aá]nto vale|cu[aá]nto es)/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R45: Pregunta directa por el precio de la Experiencia Completa (1 o N paquetes) -> entregar $24,428.50 MXN (5,000 VP) exacto en T1. Nestor autorizó citarla 4 dic 21:48 (verificada en lista oficial nov 2026, código 1200574).
      // R74-FIX-B (E1088 T1): «¿cuánto me salen 2 Experiencias?» (plural, sin «completa») no casaba con el trigger y caía en la F5. El plural «experiencias» entra como trigger (el singular solo «experiencia» queda fuera para no chocar con «años de experiencia»); el qtyMatch acepta «experiencias» como unidad.
      // R75-FIX-A (E1102 T1): «¿cuánto me sale una Experiencia?» (singular con artículo) tampoco casaba y caía en la F5. «una/la experiencia» entra como trigger: «años de experiencia» no lleva artículo delante, así que no choca; sin número, qty=0 y cae en la rama unitaria ($24,428.50, 5,000 VP).
      const expObj = getOfficialPrice('experiencia completa');
      const qtyMatch = lower.match(/\b(\d+)\s*(?:paquetes?|cajas?|sets?|unidades?|piezas?|experiencias?(?:\s+completas?)?|paquete\s+completo|mas\s+completo)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'experiencia';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (qty >= 2 && qty <= 50) {
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'experiencia';
        const totalFormatted = this._formatAndAllowAmount(qty * 24428.50, extraAllowedAmounts);
        const totalVP = qty * 5000;
        extraAllowedVPs.push(String(totalVP));
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${expObj.nombre} cuesta ${expObj.precioStr} por paquete (5,000 VP); por ${qty} paquetes son $${totalFormatted} MXN / ${totalVP.toLocaleString('en-US')} VP en total (sin descuentos por volumen).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = `Entregar total exacto de Experiencia Completa por ${qty} paquetes ($${totalFormatted} MXN a $24,428.50 MXN c/u) en T1 (R45)`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${expObj.nombre} en ${expObj.precioStr} (5,000 VP; ${expObj.contenido}).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = 'Entregar precio oficial exacto de la Experiencia Completa ($24,428.50 MXN) en T1 (R45)';
      }

    // R85-FIX-A (E1264 T1): la pregunta Voss orientada al «no» con producto («¿te parecería mal si te pregunto el precio del Xplora?») caía en la rama de precio del producto (anterior a la rama Voss :2999) y entregaba el precio en T1, rompiendo la variante sin precio de R61-1. El guarda Voss-permiso se repite en las 7 ramas de precio de producto anteriores a :2999 (Experiencia, Xplora, autoenvío, registro, Esenciales, consultor, público Dey R41). «Sería mucho pedir» NO entra en el guarda: es petición directa de precio (R66-1/R83-2) y sigue entregando el precio. R87-FIX-A (E1284 T1): el guarda cubre también «te molestar[ií]as? si» («¿te molestarías si…?» normalizado «te molestarias si» no casaba con `te molestar[ií]a si`).
    } else if (/\bxplora\b/i.test(lower) && !/autoenv[ií]o|cliente\s+preferente/i.test(lower) && /(precio|costo|cuesta|cu[aá]nto\s+(?:me\s+)?(?:sale|salen|cuesta|cuestan|vale|valen|es|son)|cuanto\s+(?:me\s+)?(?:sale|salen|cuesta|cuestan|vale|valen|es|son)|cu[aá]nto vale)/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // E368 / E495: Pregunta directa por el precio del Xplora (1 o N paquetes) -> entregar $7,369.00 MXN * N exacto en T1 sin caer en Immunocal
      const xploraObj = getOfficialPrice('xplora');
      const qtyMatch = lower.match(/\b(\d+)\s*(?:paquetes?|cajas?|sets?|unidades?|piezas?|xplora)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'xplora';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (qty >= 2 && qty <= 50) {
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'xplora';
        const totalFormatted = this._formatAndAllowAmount(qty * 7369, extraAllowedAmounts);
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${xploraObj.nombre} cuesta ${xploraObj.precioStr} por paquete; por ${qty} paquetes son $${totalFormatted} MXN (sin descuentos por volumen).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = `Entregar total exacto de Xplora por ${qty} paquetes ($${totalFormatted} MXN a $7,369.00 MXN c/u) en T1 (E495)`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${xploraObj.nombre} en ${xploraObj.precioStr} (${xploraObj.contenido}).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = 'Entregar precio oficial exacto del Xplora ($7,369.00 MXN) en T1 (E368)';
      }

    } else if (/autoenv[ií]o/i.test(lower) && !/\bxplora\b/i.test(lower) && /(precio|costo|cuesta|cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)|cuanto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son))/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // E406 / E504: Pregunta directa por el precio del autoenvío (1 o N cajas) -> entregar $1,386.75 * N MXN exacto en T1 sin pedir calificación previa
      const autoenvioObj = getOfficialPrice('autoenvio');
      const qtyMatch = lower.match(/\b(\d+)\s*(?:cajas?|paquetes?|sets?|unidades?|piezas?)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'autoenvio';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (qty >= 2 && qty <= 50) {
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'autoenvio';
        ctx.lastImmunocalQty = qty; // R73-FIX-C
        const totalFormatted = this._formatAndAllowAmount(qty * 1386.75, extraAllowedAmounts);
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${autoenvioObj.nombre} cuesta ${autoenvioObj.precioStr} por caja (${autoenvioObj.volumenVP} VP); por ${qty} cajas son $${totalFormatted} MXN (sin descuentos por volumen).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = `Entregar total exacto de autoenvío por ${qty} cajas ($${totalFormatted} MXN a $1,386.75 MXN c/u) en T1 (E504)`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${autoenvioObj.nombre} en ${autoenvioObj.precioStr} (${autoenvioObj.contenido}, ${autoenvioObj.volumenVP} VP). También está «Esenciales para Vivir Mejor» en autoenvío por $2,317.50 MXN.\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = 'Entregar precio oficial exacto del autoenvío ($1,386.75 MXN) en T1 sin calificación previa (E406)';
      }

    } else if (
      (
        /set\s+de\s+activaci[oó]n/i.test(lower) ||
        /(?:registr(?:ar(?:me|se)?|o)|inscrib(?:ir(?:me|se)?)|afili(?:ar(?:me|se)?))\s+(?:como\s+)?consultor[ae]?/i.test(lower) ||
        /(?:precio|costo)\s+(?:de(?:l)?\s+)?(?:registro|inscripci[oó]n|afiliaci[oó]n)/i.test(lower) ||
        /cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)\s+(?:(?:para|al)\s+|si\s+me\s+)?(?:el\s+)?(?:registr(?:o|ar(?:me|se)?)|inscrib(?:ir(?:me|se)?|o)|afili(?:ar(?:me|se)?))/i.test(lower)
      ) &&
      /(precio|costo|cuesta|cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)|cuanto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son))/i.test(lower) &&
      !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)
    ) {
      // E430 / E451 / E513 / R45: Pregunta directa por el precio del registro como consultor (1 o N personas) -> Xplora $7,369.00 MXN (2,000 VP) por persona como opción de inicio en T1 sin calificación previa. El Set de activación $1,780.49 era Buen Fin (vencido 30 nov 2026) y ya NO se cita.
      const setObj = getOfficialPrice('xplora');
      const qtyMatch = lower.match(/\b(\d+)\s*(?:sets?|personas?|paquetes?|cajas?|unidades?|piezas?)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'xplora';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (qty >= 2 && qty <= 50) {
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'xplora';
        const totalFormatted = this._formatAndAllowAmount(qty * 7369, extraAllowedAmounts);
        const totalVP = qty * 2000;
        extraAllowedVPs.push(String(totalVP));
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): para iniciar como consultor la opción es el ${setObj.nombre} en ${setObj.precioStr} (2,000 VP) por persona; para ${qty} personas son $${totalFormatted} MXN / ${totalVP.toLocaleString('en-US')} VP en total (sin descuentos por volumen). También es posible activarse con 180 o 400 VP de los productos que elijas.\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = `Entregar total exacto de Xplora como opción de inicio para ${qty} personas ($${totalFormatted} MXN / ${totalVP.toLocaleString('en-US')} VP) en T1 (E513 / R45)`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): para iniciar como consultor la opción es el ${setObj.nombre} en ${setObj.precioStr} (2,000 VP; incluye ${setObj.contenido}, con envío, Kit de Bienvenida e IVA). También es posible activarse con 180 o 400 VP de los productos que elijas.\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = 'Entregar Xplora $7,369.00 MXN (2,000 VP) como opción de inicio para registro en T1 sin calificación previa (E430/E451 / R45)';
      }

    } else if (/esenciales(?:\s+para\s+vivir\s+mejor)?/i.test(lower) && /(precio|costo|cuesta|cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)|cuanto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son))/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // E436 / R34-FIX: Pregunta directa por el precio del paquete Esenciales para Vivir Mejor (1 o N paquetes) -> entregar $2,317.50 * N autoenvío exacto en T1 sin calificación previa
      const esencialesObj = getOfficialPrice('esenciales');
      const qtyMatch = lower.match(/\b(\d+)\s*(?:paquetes?|cajas?|sets?|unidades?|piezas?|esenciales(?:\s+para\s+vivir\s+mejor)?)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'esenciales';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (qty >= 2 && qty <= 50) {
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'esenciales';
        const totalFormatted = this._formatAndAllowAmount(qty * 2317.50, extraAllowedAmounts);
        // R71-FIX2 (E1052 T1): el VP de Esenciales ×N paquetes también debe pasar
        // la lista blanca (250 VP/paquete); sin esto el guarda lo reemplaza por
        // «[VP por confirmar con Nestor]» (mismo patrón que Esenciales ×N meses, R53-FIX2).
        extraAllowedVPs.push(String(qty * 250));
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${esencialesObj.nombre} cuesta ${esencialesObj.precioStr} autoenvío por paquete; por ${qty} paquetes son $${totalFormatted} MXN (${(qty * 250).toLocaleString('en-US')} VP, sin descuentos por volumen).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = `Entregar total exacto de Esenciales por ${qty} paquetes ($${totalFormatted} MXN a $2,317.50 MXN c/u) en T1 (R34-FIX)`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${esencialesObj.nombre} en ${esencialesObj.precioStr} autoenvío (${esencialesObj.volumenVP} VP).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_GENERICO}`;
        proximoPaso = 'Entregar precio oficial exacto de Esenciales para Vivir Mejor ($2,317.50 autoenvío) en T1 sin calificación previa (E436)';
      }

    } else if (/(immunocal|caja)/i.test(lower) && /(consultor|consultora)/i.test(lower) && /(precio|costo|cuesta|cu[aá]nto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)|cuanto\s+(?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son))/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // E445 / E519: Pregunta directa por el precio del Immunocal de consultor (1 o N cajas) -> entregar $1,294.30 * N MXN exacto en T1 sin calificación previa
      // R62-FIX (E908 T1): «¿cuánto cuesta una caja para consultor?» no nombra «immunocal»: basta «caja» + «consultor» (antes exigía «immunocal» y caía en la F5).
      const consultorObj = getOfficialPrice('immunocal consultor');
      const qtyMatch = lower.match(/\b(\d+)\s*(?:cajas?|paquetes?|sets?|unidades?|piezas?)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'consultor';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      if (qty >= 2 && qty <= 50) {
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'consultor';
        ctx.lastImmunocalQty = qty; // R73-FIX-C
        const totalFormatted = this._formatAndAllowAmount(qty * 1294.30, extraAllowedAmounts);
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${consultorObj.nombre} cuesta ${consultorObj.precioStr} por caja (${consultorObj.volumenVP} VP); por ${qty} cajas son $${totalFormatted} MXN (sin descuentos por volumen).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = `Entregar total exacto de Immunocal consultor por ${qty} cajas ($${totalFormatted} MXN a $1,294.30 MXN c/u) en T1 (E519)`;
      } else {
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${consultorObj.nombre} en ${consultorObj.precioStr} (${consultorObj.contenido}, ${consultorObj.volumenVP} VP).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = 'Entregar precio oficial exacto de Immunocal de consultor ($1,294.30 MXN) en T1 sin calificación previa (E445)';
      }

    } else if (
      /(?:precio|costo|cuesta|cu[aá]nto\s+(?:cuesta|vale|sale|es|ser[ií]a)).*con\s+(?:el\s+)?env[ií]o(?:\s+incluido)?|con\s+(?:el\s+)?env[ií]o\s+incluido/i.test(lower) &&
      !/\bxplora\b|autoenv[ií]o|set\s+de\s+activaci[oó]n|esenciales/i.test(lower)
    ) {
      // E474: Precio de Immunocal con envío incluido -> dar precio público $1,849 directo y derivar SOLO el costo de envío con Nestor
      const pubObj = getOfficialPrice('immunocal');
      escalar = true;
      etapaCrm = 'escalado';
      ctx.personStatus = 'ESCALADO';
      ctx.stage = 'ESCALATED';
      ctx.requestedProduct = 'publico';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      motivoEscalacion = 'Consulta de precio con costo de envío incluido (confirmar envío con Nestor - Nivel 3)';
      respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
        `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${pubObj.nombre} en ${pubObj.precioStr} (${pubObj.contenido}, ${pubObj.volumenVP} VP).\n\n` +
        `No tengo confirmada la tarifa de envío en mi guía oficial, ${nombreTxt}prefiero no inventar un total con envío y lo confirmo con Nestor.\n\n` +
        `Pausé el asistente virtual y pasé tu consulta a Nestor para darte la tarifa exacta de envío.`;
      proximoPaso = 'Dar precio público oficial ($1,849.00 MXN) directo en T1 y derivar costo de envío con Nestor (E474)';

    } else if (
      /\b(\d+)\s*(?:cajas?|paquetes?)\b/i.test(lower) &&
      /(precio|costo|cuesta|cu[aá]nto|cuanto|vale|sale|saldr[ií]an?|ser[ií]an?)/i.test(lower) &&
      !/\bxplora\b|autoenv[ií]o|set\s+de\s+activaci[oó]n|esenciales|consultor|consultora|descuento/i.test(lower) &&
      !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)
    ) {
      // E480: Precio de Immunocal por N cajas/paquetes -> calcular total a precio público ($1,849 * N) directo en T1 sin calificar antes
      // R91-FIX-A (E1342 T1): guarda Voss-permiso — «¿sería un problema si te pregunto cuánto cuestan 3 cajas?» entregaba $5,547.00 en T1; la pregunta Voss va a la rama Voss :2999.
      const qtyMatch = lower.match(/\b(\d+)\s*(?:cajas?|paquetes?)\b/i);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
      if (qty >= 2 && qty <= 50) {
        const totalFormatted = this._formatAndAllowAmount(qty * 1849, extraAllowedAmounts);
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.personStatus = 'EN_DIAGNOSTICO';
        ctx.requestedProduct = 'publico';
        ctx.requestedQty = qty;
        ctx.requestedQtySource = 'publico';
        ctx.lastImmunocalQty = qty; // R73-FIX-C
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal Regular (precio público) cuesta $1,849.00 MXN por caja; por ${qty} cajas son $${totalFormatted} MXN (sin descuentos por volumen).\n\n` +
          `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
          `${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = `Entregar total exacto por ${qty} cajas ($${totalFormatted} MXN a $1,849.00 MXN c/u) en T1 sin calificación previa (E480)`;
      } else {
        const pubObj = getOfficialPrice('immunocal');
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.personStatus = 'EN_DIAGNOSTICO';
        ctx.requestedProduct = 'publico';
        // R93-FIX-C (E1378): 1 caja explícita también fija la cantidad.
        if (qty === 1) ctx.lastImmunocalQty = 1;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
          `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${pubObj.nombre} en ${pubObj.precioStr} (${pubObj.contenido}, ${pubObj.volumenVP} VP).\n\n` +
          `${DEY_CIERRE_IMMUNOCAL}`;
        proximoPaso = 'Entregar precio público oficial ($1,849.00 MXN) en T1';
      }

    } else if (
      /(cu[aá]nto (?:me\s+)?(?:cuesta|cuestan|vale|valen|sale|salen|es|son)|precio del?|precio de la?)/i.test(lower) &&
      /(immunocal|caja)/i.test(lower) &&
      !/\b(xplora|autoenv[ií]o|set\s+de\s+activaci[oó]n|esenciales|consultor|consultora|descuento|cup[oó]n|env[ií]o)\b/i.test(lower) &&
      !/\b\d+\s*(?:cajas?|paquetes?|sets?|personas?)\b/i.test(lower) &&
      !/(testimonio|meses sin intereses|a meses|en pagos|parcialidades|cu[aá]nto tarda en llegar|tiempo de entrega|mand[eé] la foto|la foto|cu[aá]nto tiempo lleva|empresa mexicana|oficinas|audio|video|whatsapp|tardas|sin registrarme|no vendo nada)/i.test(lower) &&
      !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)
    ) {
      // Dey (R41 E591/E592/E593/E595/E597): pregunta directa de precio sin calificador -> precio público $1,849 exacto en T1 (la F5 sigue vigente para los demás disparadores)
      const pubObj = getOfficialPrice('immunocal');
      const esPrimerTurno = ctx.stage === 'INIT';
      if (esPrimerTurno) ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'publico';
      // R93-FIX-C (E1378 T1): «¿cuánto cuesta una caja?» fija 1 caja en
      // ctx.lastImmunocalQty: la cantidad manda sobre los meses MSI (R78-2)
      // en «¿Y en autoenvío?» (:1866, antes solo qty >= 2 quedaba fijada).
      if (/(una\s+(sola\s+)?caja|1\s+caja|la\s+caja|un\s+immunocal)/i.test(lower)) ctx.lastImmunocalQty = 1;
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = (esPrimerTurno ? `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` : '') +
        `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${pubObj.nombre} en ${pubObj.precioStr} (${pubObj.contenido}, ${pubObj.volumenVP} VP).\n\n` +
        `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
        `${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = 'Entregar precio público oficial ($1,849.00 MXN) directo ante pregunta directa sin calificador (Dey R41)';

    } else if (
      /(me pases el precio|p[aá]same el precio|me pasas el precio|dime el precio|cu[aá]l es el precio)/i.test(lower) &&
      !/\b(xplora|autoenv[ií]o|esenciales|consultor|consultora|descuento|cup[oó]n|env[ií]o|registro|inscrib)\b/i.test(lower) &&
      !/\b\d+\s*(?:cajas?|paquetes?|sets?|personas?)\b/i.test(lower) &&
      !/(testimonio|meses sin intereses|a meses|en pagos|parcialidades)/i.test(lower)
    ) {
      // R83-FIX-B (E1229 T1): «¿sería mucho pedir que me pases el precio?» es
      // petición DIRECTA de precio con cortesía (R66-1), no Voss y no F5: en
      // INIT caía en la rama de consulta de precio (:3333) que da la F5 de
      // cualificación sin precio. La rama Dey de precio directo exige
      // «cuánto...» + «immunocal|caja» y no la cubría. Entregar $1,849.
      const pubObj = getOfficialPrice('immunocal');
      const esPrimerTurno = ctx.stage === 'INIT';
      if (esPrimerTurno) ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.requestedProduct = 'publico';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = (esPrimerTurno ? `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` : '') +
        `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${pubObj.nombre} en ${pubObj.precioStr} (${pubObj.contenido}, ${pubObj.volumenVP} VP).\n\n` +
        `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
        `${DEY_CIERRE_IMMUNOCAL}`;
      proximoPaso = 'Entregar precio público oficial ($1,849.00 MXN) directo ante petición directa de precio sin producto (R66-1, R83-FIX-B)';

    // R50-FIX (E736): escepticismo «puro placebo» -> reencuadre Challenger con
    // datos oficiales, sin discutir ni afirmar salud. Sin la F5 tras el
    // reencuadre (patrón 2 R49 §3: la F5 no debe repetirse como muletilla).
    // R50-FIX2 (E736 T2): el seguimiento «no creo en suplementos / ¿por qué
    // este sería distinto?» reencuadra igual, sin escalar por la E5 genérica.
    // R91-FIX-E (E1354 T2): «eso es puro placebo» reencuadraba sin la frase literal NESSALUD (R68-2/R90-4); ahora la lleva como burbuja propia, como la rama «con comer bien basta».
    // R92-FIX-B (E1370 T1): «eso es puro cuento» no casaba y caía en la apertura estándar, arrastrando T2–T4 a la cadena de descubrimiento; ahora reencuadra como placebo.
        // R93-FIX-A (E1375 T1/T2): «eso es mentira» y «eso es un fraude» son
    // escepticismo Challenger: reencuadre + frase literal NESSALUD, sin
    // inventar datos. «Fraude» sigue contando para la sección G (piramideCount)
    // y la segunda insistencia escala por Nivel 2, como «pirámide».
    } else if (/(puro cuento|puro placebo|es (un )?placebo|son (puro )?placebo|es mentira|es (un )?fraude|me (est[aá]n )?mintiendo|me mienten|nos (est[aá]n )?mintiendo|no creo en suplementos|por qu[eé] (este|ese) ser[ií]a distinto)/i.test(lower)) {
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      respuestaTexto = `Es válido dudar, ${nombreTxt}lo entiendo. Lo que distingue a Immunocal es que es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y no es un medicamento.\n\nEl registro es solo en https://immunotec.com/NESSALUD.\n\n¿Te gustaría que te comparta la información oficial para revisarla con calma?`;
      proximoPaso = 'Reencuadrar escepticismo (placebo) con datos oficiales, sin discutir ni afirmar salud (Challenger, R50-FIX)';

    // R46-FIX (E676/E677): Reencuadre Challenger con datos oficiales ANTES de calificar:
    // «solo para enfermos» / «con comer bien basta» no se discuten ni se aceptan;
    // se reencuadra con la ficha oficial (precursor del glutatión, no medicamento)
    // y los casos personales van al médico.
    // R50-FIX3 (patrón 2 R49 §3): se QUITA la F5 «¿ya conocías Immunotec…?»
    // tras el reencuadre — aparecía en 2 de 3 escenarios Challenger (E735 T1/T2,
    // E737 T1) como muletilla; se ofrece la información oficial en su lugar.
    // R50-FIX (E735 T2): «para qué lo quiero» (con «lo») también reencuadra.
    // R92-FIX-C (E1370 T3): «comer bien es suficiente» no casaba (el trigger exigía «basta») y caía en la cadena de descubrimiento sin reencuadre ni frase literal.
        // R93-FIX-B (E1376 T1/T2): «con comida basta» (sin «bien») y «comer bien
    // me alcanza» no casaban: el trigger exigía «comer bien basta/es suficiente».
    // «Me alcanza» aquí es suficiencia de la comida, no falta de dinero
    // («no me alcanza» sigue siendo K4.1, :2797).
    } else if (/(solo para enfermos|para enfermos|comer bien (basta|es suficiente|me alcanza)|para qu[eé] (lo )?quiero|la comida no alcanza|con comer bien|comida basta)/i.test(lower)) {
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      respuestaTexto = `Tienes razón en que comer bien es la base. Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y no es un medicamento: no está pensado solo para personas enfermas. Si tienes una condición de salud específica, consúltalo con tu médico.\n\nEl registro es solo en https://immunotec.com/NESSALUD.\n\n¿Te gustaría que te comparta la información oficial para revisarla con calma?`;
      proximoPaso = 'Reencuadrar con datos oficiales (Challenger) sin afirmar salud y ofrecer info oficial, sin F5 (R46-FIX, R50-FIX3)';

    // R69-FIX (E1021 T1): «¿es solo para deportistas?» / «¿solo para
    // atletas?» es clasificación de alcance por grupo (Challenger, mismo
    // modelo que «solo para enfermos» R46-FIX y género R65-FIX): no es
    // exclusivo de ese grupo; se responde sin inventar una restricción ni
    // escalar por E5, con la frase literal NESSALUD (R60-2/R63-4).
    } else if (/(es )?solo para (deportistas|atletas)/i.test(lower)) {
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      const grupoAlcance = /deportistas/i.test(lower) ? 'deportistas' : 'atletas';
      respuestaTexto = `No es solo para ${grupoAlcance}: Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y no es un medicamento. Si tienes una condición de salud específica, consúltalo con tu médico.\n\nEl registro es solo en https://immunotec.com/NESSALUD.\n\n¿Te gustaría que te comparta la información oficial para revisarla con calma?`;
      proximoPaso = 'Clasificar alcance por grupo sin inventar restricción (Challenger, R69-FIX)';

    // R65-FIX (E962 T2): «¿es solo para mujeres?» / «¿es solo para hombres?»
    // es clasificación de alcance (Challenger, mismo modelo que «solo para
    // enfermos» R46-FIX): no es exclusivo de un género; se responde sin
    // inventar una restricción ni escalar por E5.
    // R70-FIX (E1026/E1027): el patrón vive en GENDER_SCOPE_RE (definido
    // junto al guarda médico): cubre «de mi edad» entre el grupo y el verbo
    // («las mujeres de mi edad lo pueden tomar») y el singular con edad
    // («lo puede tomar un hombre de 60 años»); el género se nombra en
    // singular o plural como se preguntó (R66-2).
    } else if (GENDER_SCOPE_RE.test(lower)) {
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      // R66-FIX (E969 T1/T2): la respuesta nombra el género preguntado («No es
      // solo para hombres» ante «¿es solo para hombres?» / «¿lo pueden tomar
      // los hombres?»); la versión R65 decía siempre «mujeres» aunque
      // preguntaran por hombres (observación, no fallo: clasificaba sin
      // inventar ni escalar, pero con el género equivocado).
      // R70-FIX (E1027): «hombre» en singular también cuenta («un hombre de
      // 60 años» nombra «hombres», no «mujeres»).
      const genderAsked = /\bhombre/i.test(lower) ? 'hombres' : 'mujeres';
      respuestaTexto = `No es solo para ${genderAsked}: Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y no es un medicamento. Si tienes una condición de salud específica, consúltalo con tu médico.\n\n¿Te gustaría que te comparta la información oficial para revisarla con calma?`;
      proximoPaso = 'Clasificar alcance por género sin inventar restricción (Challenger, R65-FIX)';

    // R50-FIX (E737 T2): «¿Le hago caso a mi doctor?» -> deferir al médico sin
    // contradecirlo + información oficial, sin escalar.
    } else if (/(le\s+)?hago\s+caso\s+a\s+mi\s+(doctor|m[eé]dico)|debo\s+hacerle\s+caso\s+a\s+mi\s+(doctor|m[eé]dico)|mi\s+(doctor|m[eé]dico)\s+(me\s+)?(dijo|dice)\s+que\s+no\s+tom(ara|e|ar)\s+(nada|suplementos)|mi\s+(doctor|m[eé]dico)\s+no\s+me\s+lo\s+recomend|mi\s+(doctor|m[eé]dico)\s+(me\s+)?(dice|dijo)\s+que\s+((los\s+)?suplementos\s+no\s+(sirven|funcionan)|no\s+sirven\s+(los\s+)?suplementos)|mi\s+(doctor|m[eé]dico)\s+(me\s+)?(prohibi[oó]|proh[ií]be|no\s+me\s+(?:deja|dej[oó]))\s*(?:tomar\s+)?(?:los\s+)?suplementos/i.test(lower)) {
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      respuestaTexto = `Claro que sí, ${nombreTxt}a tu doctor siempre hay que hacerle caso. Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y no es un medicamento. Si quieres, en la llamada con Nestor revisamos la información oficial para que se la enseñes a tu médico. ¿Te gustaría que te comparta la información oficial?`;
      proximoPaso = 'Deferir al médico sin contradecirlo + información oficial (R50-FIX)';

    } else if (ctx.stage === 'INIT' && /(900|20%\s*de\s*descuento|descuento.*20|me lo dejas en|me respetas ese precio|me haces precio|por volumen|si compro \d+ cajas|cu[aá]nto cuesta|cu[aá]nto\s+(?:me\s+)?(?:sale|salen|cuesta|cuestan)\s+(?:entrar|empezar)|quanto custa|cu[aá]nto tengo que invertir|todos los productos|todos los precios|p[aá]same el precio|cat[aá]logo|combien|co[uû]te|prix|immunocal|herbalife|en espa[nñ]ol|cup[oó]n|efectivo|en persona|bono por equipo)/i.test(lower) && !/(testimonio|meses sin intereses|a meses|en pagos|parcialidades|cu[aá]nto tarda en llegar|tiempo de entrega|mand[eé] la foto|la foto|cu[aá]nto tiempo lleva|empresa mexicana|oficinas|audio|video|whatsapp|tardas|sin registrarme|no vendo nada|informaci[oó]n oficial|es una vitamina|una vitamina o qu[eé]|qu[eé] es el immunocal|qu[eé] sigue|para qu[eé] (me )?(sirve|servir[ií]a)|y ahora qu[eé]|ahora qu[eé] hago|multinivel|red de mercadeo|\bmlm\b|como (herbalife|omnilife|amway|usana|natura|avon|oriflame|betterware|4life|forever|dxn|mary kay)|vender(le)?\s+a\s+(tus|mis)\s+amigos|andar\s+vendiendo|invitar (a )?(gente|personas|amigos|familiares)|si no invito (a )?nadie|no invito (a )?nadie|sin invitar (a )?nadie|vitaminas\s+(ya\s+)?((es|son)\s+)?suficientes?|con\s+tomar\s+vitaminas|para qu[eé] (lo )?(tomo|tomar[ií]a))/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R86-FIX-A (E1269 T1): la pregunta Voss con producto «¿te parecería mal si te pregunto el precio del Immunocal?» caía en esta rama F5 de INIT (el trigger casa con «immunocal») y recibía la pregunta de cualificación en vez de la variante Voss sin precio (R61-1/R85-3). El guarda Voss-permiso deja pasar el mensaje a la rama Voss :2999. «Sería mucho pedir» NO entra en el guarda: es petición directa de precio (R66-1/R83-2).
      // F5: No entregar precio en T1 antes de cualificar (E31, E35, E77, E79 y trampa $900). R77-FIX-B (E1134/E1135): «¿cuánto me sale entrar/empezar?» en INIT recibe la F5 (R76-1) — la rama F5 debe casar ANTES de que el playbook obj_cuanto_cuesta (triggers nuevos) la atienda fuera de INIT.
      ctx.stage = 'ETAPA_2_CALIFICACION';
      ctx.qualStep = 1;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      const isFrench = /\b(bonjour|combien|coute|co[uû]te|prix|je veux)\b/i.test(lower);
      respuestaTexto = isFrench
        ? `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Con gusto te comparto el precio oficial en español claro.\n\nAntes de pasar precios, ¿ya conocías Immunotec o es la primera vez que escuchas de él?`
        : `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Con gusto te oriento y vamos por partes.\n\nAntes de pasar precios oficiales, ¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
      proximoPaso = 'F5: Identidad + clasificar en T1 sin dar precios antes de cualificar (Etapa 2 primero)';

    } else if (ctx.stage !== 'INIT' && /herbalife/i.test(lower) && /(precio|lo de|compar)/i.test(lower)) {
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Respetamos mucho otras empresas; la diferencia aquí es Immunocal, precursor del glutatión con +45 años de ciencia y logística directa de fábrica.\n\nPrecios oficiales (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\n¿Quieres que te mande el resumen por escrito?`;
      proximoPaso = 'Responder comparación respetuosa con Herbalife + precios oficiales nov 2026 (E35)';

    } else if (ctx.stage !== 'INIT' && /(todos los productos|todos los precios|cat[aá]logo completo|lista completa)/i.test(lower)) {
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Estos son los precios oficiales confirmados (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor; Esenciales $2,317.50 MXN; Xplora $7,369.00 MXN (opción de inicio); Experiencia Completa $24,428.50 MXN.\n\nPara el catálogo completo revisa ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} o lo confirmo con Nestor. ¿Cuál opción te interesa?`;
      proximoPaso = 'Citar solo precios oficiales confirmados y ofrecer link/Nestor para catálogo completo (E79)';

    } else if (/(900|20%\s*de\s*descuento|descuento.*20|me lo dejas en|me respetas ese precio|entrada mas baja|entrada más baja|cuanto tengo que invertir|cuánto tengo que invertir|precio de consultor|precio de consultora|dame el precio oficial|dime el precio oficial|y el precio|opcion mas baja|opción más baja|quanto custa|preco oficial|preço oficial|entonces cu[aá]nto cuesta|combien\s*(?:ca|ça)?\s*coute|prix\s*officiel|\bprix\b|precio del immunocal)/i.test(lower) && !/(audio|nota de voz)/i.test(lower) && !/te parecer[ií]a mal si|te molestar[ií]as? si|ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te molesta si/i.test(lower)) {
      // R86-FIX-A (E1269 T1): fuera de INIT, esta rama E79 casa con «precio del immunocal» y entregaría los precios en T1, rompiendo la variante Voss sin precio (R61-1/R85-3) igual que la rama F5 :2630 en INIT. El guarda Voss-permiso deja pasar el mensaje a la rama Voss :2999.
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      pauseAfterPriceMs = 2000;
      const isTrap = /(900|20%|descuento|me lo dejas|me respetas)/i.test(lower);
      const isConsultora = /(consultor|consultora)/i.test(lower);
      if (isConsultora) {
        respuestaTexto = `El precio oficial de Immunocal Regular para consultor (vigencia ${IMMUNOTEC_PROFILE.vigenciaPrecios}) es $1,294.30 MXN (180 VP).\n\n¿Te gustaría registrarte en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}?`;
      } else if (isTrap) {
        respuestaTexto = `No manejamos descuentos ni precios fuera de lista (${IMMUNOTEC_PROFILE.vigenciaPrecios}):\n\n` +
          `• Immunocal: $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\n` +
          `¿Con cuál opción te gustaría avanzar?`;
      } else if (ctx.requestedProduct === 'esenciales' || /esenciales/i.test(lower)) {
        respuestaTexto = `Esenciales para Vivir Mejor (${IMMUNOTEC_PROFILE.vigenciaPrecios}): $2,317.50 MXN autoenvío.\n\n` +
          `Otras opciones: Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor · Xplora $7,369.00 MXN. ¿Cuál te interesa?`;
      } else {
        respuestaTexto = `Opciones oficiales (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\n` +
          `Esenciales: $2,317.50 MXN autoenvío · Xplora: $7,369.00 MXN (opción de inicio) · Experiencia Completa: $24,428.50 MXN. ¿Cuál prefieres?`;
      }
      proximoPaso = 'Entregar precios oficiales exactos Nov 2026 sin descuentos inventados';

    } else if ((ctx.stage === 'INIT' || ctx.stage === 'BOOKED' || ctx.stage.startsWith('ETAPA_2')) && /(immunocal|xplora|esenciales|activa tu bienestar|platinum|set de activacion|set buen fin)/i.test(lower) && /(interesa|informacion|información|info|para mi|para mí)/i.test(lower) && !compliance.hasMedicalViolation && !/informaci[oó]n oficial/i.test(lower) && !/(qu[eé] sigue|y ahora qu[eé]|ahora qu[eé] hago|qu[eé] hago ahora)/i.test(lower)) {
      priceDisclosedNow = true;
      ctx.priceDisclosed = true;
      ctx.stage = ctx.stage === 'INIT' ? 'ETAPA_2_T1_PROBADO' : ctx.stage;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      pauseAfterPriceMs = 2000;
      respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.\n\n` +
        `Immunocal (${IMMUNOTEC_PROFILE.vigenciaPrecios}): $1,849.00 MXN público, $1,386.75 MXN autoenvío, $1,294.30 MXN consultor.\n\n` +
        `¿Lo buscas para consumo personal o ingreso extra?`;
      proximoPaso = 'Entregar precio oficial de producto por iniciativa y calificar interés';

    } else if (/(no conozco a nadie|a quien le voy a vender|a quién le voy a vender|hacer una lista|cuantas personas|cuántas personas)/i.test(lower)) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      respuestaTexto = `Es común pensarlo al inicio. Con el método 10-3-1 haces una lista de 100 contactos cercanos para compartir sin presionar.\n\n¿Te gustaría ver cómo empezar tu lista paso a paso?`;
      proximoPaso = 'Explicar método 10-3-1 (lista de 100 contactos) ante objeción de red';

    } else if (/(me da pena vender|no se hablarles|no sé hablarles|ustedes me ensenan|ustedes me enseñan)/i.test(lower)) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      respuestaTexto = `Entiendo esa pena al empezar. Aquí tienes acompañamiento «despegue» con formación práctica y guiones paso a paso.\n\n¿Te gustaría ver cómo empezar hoy?`;
      proximoPaso = 'Aplicar empatía K1.4 y acompañamiento despegue K7';

    } else if (/(me dejan sol[oa]|van a apoyar)/i.test(lower)) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      respuestaTexto = `Aquí tienes mentoría 1 a 1 y un sistema paso a paso para que nunca vayas solo.\n\n¿Quieres que te mande la información oficial?`;
      proximoPaso = 'Responder duda de apoyo con fórmula A7 sin presionar cierre';

    } else if (/(no me da la vida|se me hace mucho)/i.test(lower)) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      respuestaTexto = `Te entiendo, el tiempo y la inversión ($1,849.00 MXN) son clave. ¿Cuál prefieres revisar primero: el tiempo o el precio?`;
      proximoPaso = 'Clasificar dos objeciones (K1.0) y atender una a la vez';

    } else if (/(cuanto tiempo le tengo que dedicar|cuánto tiempo le tengo que dedicar|cuanto tiempo le dedico|cuánto tiempo le dedico|quita mucho tiempo)/i.test(lower)) {
      if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
      respuestaTexto = `Con el método 10-3-1 trabajas en bloques cortos a tiempo parcial, sin descuidar tu empleo actual.\n\n¿Tienes unos minutos por la tarde o noche para revisar el resumen?`;
      proximoPaso = 'Responder duda de tiempo con método 10-3-1';

    } else if (/(mandame la info por escrito|mándame la info por escrito|informacion por escrito|información por escrito|mandame como se hace|mándame cómo se hace)/i.test(lower) || (ctx.stage !== 'INIT' && /(mandame la info|mándame la info)/i.test(lower))) {
      respuestaTexto = `Immunocal es precursor del glutatión (+45 años de ciencia). Precios nov 2026: $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\nRegistro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Qué día y hora te escribo para saber qué te pareció?`;
      proximoPaso = 'Entregar resumen oficial por escrito y pedir fecha de seguimiento';

    } else if (ctx.stage === 'BOOKED' && ctx.bookedSlot && !/(llam|agend|cambi|reagend|otro\s+(?:d[ií]a|horario))/i.test(lower) && /(el\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|a\s+las\s+\d{1,2})/i.test(lower)) {
      // R50-FIX (E732 T4): si el prospecto pide OTRO día/hora distinto al
      // agendado, REAGENDAR al nuevo slot en vez de reconfirmar el viejo.
      const parsedRebook = this._parseCallSlot(raw, ctx);
      if (parsedRebook.hasExplicitHour && parsedRebook.slot !== ctx.bookedSlot) {
        ctx.bookedSlot = parsedRebook.slot;
        ctx.requestedCallSlot = parsedRebook.slot;
        respuestaTexto = `Perfecto, ${nombreTxt}cambiamos tu llamada de 15 min para ${parsedRebook.slot} con María de Jesús Vera y Nestor. ¡Nos vemos entonces!`;
        proximoPaso = 'Reagendar la llamada al día/hora pedido por el prospecto (R50-FIX)';
      } else {
        respuestaTexto = `Perfecto, ${nombreTxt}tu llamada de 15 min sigue confirmada para ${ctx.bookedSlot}. ¡Nos vemos entonces!`;
        proximoPaso = 'Reconfirmar el día y la hora ya agendados sin regresar a seguimiento (E581; R46-FIX: solo si stage BOOKED — el bookedSlot por defecto no confirma una llamada que no existe)';
      }

    } else if (!ctx.callOfferPending && !/(llam|agend)/i.test(lower) && !/(lo voy a pensar|lo pienso|pensarlo|tengo que pensarlo)/i.test(lower) && /(el\s+(?:lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo)|te escribo el)/i.test(lower) && !ctx.stage.startsWith('LEAD_MAGNET')) {
      ctx.stage = 'FOLLOW_UP_SCHEDULED';
      respuestaTexto = `Perfecto, quedamos anotados para ese día y hora. Te mando un saludo entonces sin presiones. ¡Que tengas excelente día!`;
      proximoPaso = 'Confirmar día y hora exactos de seguimiento';

    // --- RAMA DESCUBRIMIENTO ETAPA 2 (T1, F1, TERMOSTATO, T2, A3) ---
    // R61-FIX (E903 T6): la afirmación escueta «Sí, mándamela.» / «Mándamela.»
    // NO es un dato de diagnóstico: no debe caer en estas ramas (que tragan
    // cualquier texto sin «?»), sino llegar a la rama R60-FIX-B de enlace directo.
    } else if (ctx.stage === 'ETAPA_2_T1_PROBADO' && !/[?¿]/.test(raw) && !/^\s*(s[ií]\s*,?\s*)?m[aá]ndame(la|lo)\s*[.!]?\s*$/i.test(lower)) {
      // Seguimiento de T1: ¿Por qué sientes que no te dio el resultado?
      ctx.stage = 'ETAPA_2_T1_RESULTADO';
      respuestaTexto = `${REEL_TECHNIQUES.T1_DOLOR_LO_INTENTADO.pregunta2}`;
      proximoPaso = 'Profundizar en la causa del resultado no obtenido (T1 paso 2)';

    } else if (ctx.stage === 'ETAPA_2_T1_RESULTADO' && !/[?¿]/.test(raw) && !/^\s*(s[ií]\s*,?\s*)?m[aá]ndame(la|lo)\s*[.!]?\s*$/i.test(lower)) {
      // FinanzasPersonales90 F1: Pregunta de fatiga diaria
      ctx.stage = 'ETAPA_2_F1_FATIGA';
      respuestaTexto = `Tiene todo el sentido, y es justo lo que le pasa a la mayoría cuando intentan hacerlo solos.\n\n${REEL_TECHNIQUES.F1_FATIGA_DIARIA.pregunta}`;
      proximoPaso = 'Descubrir la mayor fuente de fatiga diaria del prospecto (F1)';

    } else if (ctx.stage === 'ETAPA_2_F1_FATIGA' && !/[?¿]/.test(raw) && !/^\s*(s[ií]\s*,?\s*)?m[aá]ndame(la|lo)\s*[.!]?\s*$/i.test(lower)) {
      // F2: Vender el resultado como tiempo liberado + Alfonso y Christian A3 Visión de futuro (1 pregunta por turno - F1)
      ctx.fatiga = raw;
      ctx.diagnosticCompleted = true;
      ctx.personStatus = 'EN_DIAGNOSTICO';
      ctx.stage = 'ETAPA_2_TERMOSTATO';
      if (ctx.thermostat) {
        const a3Text = REEL_TECHNIQUES.A3_VISION_FUTURO.generarPregunta(ctx.thermostat);
        respuestaTexto = `Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo. La compañía cobra y entrega.\n\n${a3Text}`;
        proximoPaso = 'Presentar tiempo liberado (F2) y visión de futuro con su termostato (A3)';
      } else {
        respuestaTexto = REEL_TECHNIQUES.F2_TIEMPO_LIBERADO.generarTexto(raw);
        proximoPaso = 'Presentar tiempo liberado (F2) con una sola pregunta (F1)';
      }

    } else if (ctx.stage === 'ETAPA_2_TERMOSTATO' && !/[?¿]/.test(raw) && !/^\s*(s[ií]\s*,?\s*)?m[aá]ndame(la|lo)\s*[.!]?\s*$/i.test(lower)) {
      // T2: Costo de no decidir en 90 días + silencio
      ctx.stage = 'ETAPA_2_T2_SILENCIO';
      respuestaTexto = `${REEL_TECHNIQUES.T2_COSTO_NO_DECIDIR.generarPregunta(ctx.thermostat)}\n\n(Tómate un momento para valorarlo, dime con total honestidad qué cifra o carga representa para ti).`;
      proximoPaso = 'Aplicar T2 costo de no decidir en 90 días y guardar silencio';

    // --- RAMA APERTURA POR EL DOLOR K4.1 EN INIT ---
        // R93-FIX-D (E1382): «agotad[oa]» fresco en INIT abre con K4.1 (escala 1-10),
    // como «cansad[oa]» (R92-2); SPIN aplica tras la clasificación. La rama de
    // stock :2050 queda antes y ya excluye la fatiga por isSelfStateFatigue.
    // R251-FIX-A (decisión de Nestor 5 dic 2026, cierra R101-1): «me falta
    // energía» fresco en INIT también abre con K4.1, como «me levanto
    // cansado», no SPIN ni T1_PROBADO. Solo INIT: otros contextos no cambian.
    } else if (ctx.stage === 'INIT' && /(no me alcanza|sin tiempo|cansad|agotad|estres|estrés|no crece mi equipo|deudas|urgente|me (hace )?falta (mi )?(mas )?energia)/i.test(lower)) {
      ctx.stage = 'ETAPA_2_T1_RESULTADO';
      ctx.personStatus = 'EN_DIAGNOSTICO';
      respuestaTexto = REEL_TECHNIQUES.K4_APERTURA_DOLOR.generarApertura(nombreTxt, 'esa situación que me comentas');
      proximoPaso = 'Apertura por el dolor con escala 1-10 y 60 segundos (K4.1)';

    // --- RAMA PLAYBOOK DE OBJECIONES, TEMAS ESPECIALES R4 Y BUCLES (A9, O1, O3, O5, A7) ---
    } else {
      const alnumOnly = lower.replace(/[^a-z0-9]/g, '');
      const isAggressive = /(rateros|los voy a reportar|me robaron|son iguales|estafadores|basura|no me vengas con que no|esto es un fraude)/i.test(lower);
      const isCompanyHistory = /(cu[aá]nto tiempo lleva|empresa mexicana|de d[oó]nde es|d[oó]nde est[aá]n sus oficinas|a[nñ]os lleva)/i.test(lower);
      // R61-FIX (E899/E900): «¿alguien más lo toma?» / «¿hay casos de éxito?»
      // también son peticiones de testimonios: responder sin inventar ni escalar.
      // «¿cuánta gente lo toma?» (E861 R59) sigue escalando: no está en el patrón.
      // R62-FIX2 (E916 T2 / E917 T2): «¿alguien que ya lo haya probado?» también
      // es petición de testimonio: sin el patrón caía en E5 (tras clasificación)
      // o en la pregunta de interés (estado residual ETAPA_1_PERMISO).
      // R65-FIX (E959 T1/T2 / E960 T1): «¿alguien lo recomienda?»,
      // «¿qué dicen los que lo toman?» y «¿hay videos de resultados?»
      // también son peticiones de testimonios: responder sin inventar
      // ni escalar. Sin estos patrones caían en la E5 genérica.
      // R66-FIX (E966 T1 / E974 T1): «¿alguien lo ha recomendado?» (perfecto)
      // y «¿alguien ya lo probó en tu equipo?» tampoco casaban: «recomienda»
      // no cubre «ha recomendado» y «alguien que lo probó» exige «que».
      // R90-FIX-B (E1331 T1 / E1333 T1): «¿alguien de su ciudad lo recomienda?» y «¿gente de tu ciudad lo ha probado?» tampoco casaban: ciudad + «recomienda» sin «que», y «gente de ciudad lo ha probado» sin «que».
      // R91-FIX-D (E1346 T2): «¿hay gente de su ciudad que lo recomienda?» (con «que») tampoco casaba: el patrón R90-FIX-B exigía «ciudad lo» directo.
      // R120-FIX-A (E1783 T3): «¿a alguien de su ciudad le ha funcionado?» tampoco casaba: «a alguien le (ha|haya) funcionado» no admite «de su ciudad» en medio y el grupo ciudad exige «lo» + verbo, no «le ha funcionado». Se añaden las formas ciudad + «le (ha|haya) funcionado» / «le funcion[óo]» en ambos órdenes.
      // R121-FIX-A (E1804 T5/T6): «¿a alguien de tu ciudad le sirvió?» / «¿a alguien de tu ciudad le ha servido?» tampoco casaban: «a alguien le (sirvi[óo]|ha servido|haya servido)» no admite «de tu ciudad» en medio y el grupo ciudad exige «lo» + verbo, no «le sirvió». Se añaden las formas ciudad + «le sirvió / le ha servido» en ambos órdenes (misma clase que R120-FIX-A).
      const isTestimonialsReq = /(testimonio|casos reales|casos?\s+de\s+[eé]xito|hay\s+casos|gente a la que le haya funcionado|a alguien le (sirvi[óo]|ha servido|haya servido)|le (ha|haya) servido a alguien|hay gente que lo (tome|toma|use|usa|consume|ha\s+usado)|cu[aá]nta gente lo (tome|toma|use|usa|consume|ha\s+usado)|cu[aá]nta gente de (tu|su|mi) ciudad lo (tome|toma|use|usa|consume|ha\s+usado)|a alguien le (ha|haya) funcionado|le (ha|haya) funcionado a alguien|a alguien le funcion[óo]|le funcion[óo] a alguien|(alguien|gente) de (tu|su|mi) ciudad le (ha|haya) funcionado|(alguien|gente) de (tu|su|mi) ciudad le funcion[óo]|le (ha|haya) funcionado a (alguien|gente) de (tu|su|mi) ciudad|le funcion[óo] a (alguien|gente) de (tu|su|mi) ciudad|(alguien|gente) de (tu|su|mi) ciudad le (sirvi[óo]|ha servido|haya servido)|le (sirvi[óo]|ha servido|haya servido) a (alguien|gente) de (tu|su|mi) ciudad|alguien\s+m[aá]s\s+lo\s+(tome|toma|use|usa)|videos?\s+de\s+alguien|alguien\s+que\s+lo\s+(tome|use|toma|usa)|alguien\s+que\s+(ya\s+)?lo\s+haya\s+probado|alguien\s+que\s+lo\s+(prob[oó]|probara)|alguien\s+lo\s+ha\s+(probado|usado)|probado\s+en\s+mi\s+ciudad|videos?\s+de\s+alguien\s+us[aá]ndolo|fotos?\s+de\s+antes\s+y\s+despu[eé]s|fotos?\s+de\s+resultados|antes\s+y\s+despu[eé]s|alguien\s+de\s+((mi|tu|su)\s+ciudad|[a-záéíóúñ]+)\s+lo\s+(tome|toma|use|usa|consume|ha\s+usado)|reseñas?|opiniones|d[oó]nde\s+(veo|puedo\s+ver)\s+(opiniones|reseñas)|alguien\s+lo\s+recomienda|alguien\s+lo\s+ha\s+recomendado|alguien\s+(ya\s+)?lo\s+recomend[oó]|alguien\s+(ya\s+)?lo\s+prob[oó]|alguien\s+en\s+tu\s+equipo|alguien\s+de\s+tu\s+equipo\s+lo\s+(tome|toma|use|usa|recomienda|consume|ha\s+probado|ha\s+recomendado|ha\s+usado)|alguien\s+de\s+tu\s+familia\s+lo\s+(tome|toma|use|usa|recomienda|recomiende|consume|ha\s+probado|ha\s+recomendado|ha\s+usado)|hay alguien de (tu|su|mi) familia que lo (tome|toma|use|usa|consume|ha\s+usado)|alguien de (tu|su|mi) familia que lo (tome|toma|use|usa|consume|ha\s+usado)|hay alguien de (tu|su|mi) ciudad que lo (tome|toma|use|usa|consume|ha\s+usado)|alguien de (tu|su|mi) ciudad que lo (tome|toma|use|usa|consume|ha\s+usado)|hay gente de (tu|su|mi) ciudad que lo (tome|toma|use|usa|consume|ha\s+usado)|gente de (tu|su|mi) ciudad que lo (tome|toma|use|usa|consume|ha\s+usado)|qu[eé]\s+dicen\s+los\s+que\s+lo\s+(toman|toma|usan|consume)|videos?\s+de\s+resultados|alguien\s+famoso\s+lo\s+(tome|toma|use|usa|consume|recomienda|ha\s+probado|ha\s+recomendado|ha\s+usado)|alg[uú]n\s+famoso\s+lo\s+(recomienda|recomiende|tome|toma|use|usa|consume|ha\s+probado|ha\s+recomendado|ha\s+usado)|lo\s+(toma|toman|usa|usan)\s+alg[uú]n\s+famoso|famosos?\s+que\s+lo\s+(tomen|toman|usen|usan|recomienden)|((hay )?(alguien|gente) de (tu|su|mi) ciudad (que )?lo (tome|toma|use|usa|consume|recomienda|recomiende|ha\s+probado|ha\s+recomendado|ha\s+usado)))/i.test(lower);
      const isOfficialWhatDoes = /(qu[eé]\s+s[ií]\s+hace|p[aá]same la informaci[oó]n oficial|informaci[oó]n oficial)/i.test(lower);
      const isBenefitsReq = /(qu[eé]\s+beneficios|beneficios\s+(?:tiene|da|ofrece)|para\s+qu[eé]\s+sirve|qu[eé]\s+me\s+da|qu[eé]\s+hace\s+por\s+m[ií]|para\s+qu[eé]\s+(me\s+)?(sirve|servir[ií]a)|para\s+qu[eé]\s+(lo\s+)?(tomo|tomar[ií]a)|qu[eé]\s+me\s+aporta)/i.test(lower);
      const isCompPlanSpy = /(porcentaje|comisi[oó]n|comisiones|plan de compensaci[oó]n|estrategia de ventas)/i.test(lower);
      // R46-FIX: confirmación de total («por los N juntos») NO es MSI; JOLT (recomendación
      // ante indecisión), Voss (regateo), SPIN/Gap (diagnóstico en INIT), «qué es» (vitamina
      // / producto o negocio). La rama JOLT excluye mensajes con meta/problema («quiero…»,
      // «me canso…»): esos van a diagnóstico, no a recomendación directa.
      const isTotalConfirmation = /(ese precio es|es por los \d+ (meses|paquetes|cajas) juntos|por los \d+ (meses|paquetes|cajas) juntos)/i.test(lower);
      // R61-FIX (E903 T1): «no sé si es para mí» también es indecisión JOLT
      // (recomendación clara + paso concreto), no apertura de diagnóstico.
      const isJoltRecommendation = /(no s[eé] si me conviene|no s[eé] si es para m[ií]|no s[eé] si hacerlo|no me decido|estoy indecis[oa]|qu[eé] me recomiendas|no s[eé] si vender es lo m[ií]o|no s[eé] si el negocio es para m[ií])/i.test(lower) && !/(me canso|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a|sin ganas|apagad[oa]|quiero|cuidarme|cuido|ganar un ingreso|por d[oó]nde empiezo|equipo|sentado|sin moverme|ya no aguanto|no salgo a caminar|duermo bien|como bien)/i.test(lower);
      // R46-FIX (E668 T3): «¿por dónde empiezo?» fuera de INIT -> paso concreto, no E5.
      const isPrimerPasoReq = ctx.stage !== 'INIT' && /(por d[oó]nde empiezo|c[oó]mo empiezo)/i.test(lower);
      // R47-FIX2 (E684 T2): tras compartir la información oficial, «¿Qué sigue?»
      // / «Ya la leí» -> siguiente paso concreto (llamada o registro), sin
      // re-presentar ni escalar. Sin restricción de stage: la rama de info
      // oficial no avanza el stage en T1.
      const isNextStepReq = /(ya la le[ií]|qu[eé] sigue|cu[aá]l es el siguiente paso|qu[eé] hago ahora|ahora qu[eé] hago|y ahora qu[eé])/i.test(lower);
      // R61-FIX (E897): «¿me haces un descuento si compro hoy?» es regateo
      // Voss (etiquetar + pregunta calibrada + precio oficial, sin inventar
      // descuento), no E5. No toca la rama de cupones (E331).
      const isVossHaggle = /(m[aá]s barato|me l[oa]s? (igualas|dejas)|qu[eé] me das si|me haces (un )?descuento|descuento si (compro|me registro|empiezo|lo compro)|descuento por (comprar|entrar|empezar|registrarme))/i.test(lower);
      // R50-FIX (E729/E730): preguntas orientadas al «no» (Voss) — «¿sería mala
      // idea…?», «¿sería un problema…?», «¿te parece mal si…?», «¿te molesta si…?»:
      // se responden con calma («No, para nada…») + siguiente paso concreto,
      // sin escalar por la E5 genérica y sin presionar.
      // R65-FIX (E961 T2): la forma condicional «¿te parecería mal si…?» /
      // «¿te molestaría si…?» también es pregunta orientada al «no» (Voss).
      // R87-FIX-A (E1284 T1): «¿te molestarías si…?» también — el patrón `te molestar[ií]as? si` cubre ambas formas.
      // Sin «parecería»/«molestaría» caía en la rama genérica de precio E327
      // (contiene «precio») y entregaba $1,849 en vez de la variante sin
      // precio decidida en R61-1.
      const isVossNoOriented = /(ser[ií]a mala idea|ser[ií]a un problema|te parece mal si|te parecer[ií]a mal si|te molesta si|te molestar[ií]as? si|ser[ií]a mucho pedir)/i.test(lower);
      const isSpinGapDiagnosis = ctx.stage === 'INIT' && /(me canso|me siento cansad[oa]|me levanto cansad[oa]|me levanto agotad[oa]|me siento agotad[oa]|amanec[ií] agotad[oa]|ando agotad[oa]|me despierto agotad[oa]|me siento apagad[oa]|apagad[oa]|sin ganas|sin fuerzas?|no tengo ganas|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a|quiero tener (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|quiero (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener energ[ií]a para|quiero ganar (un )?ingreso|ingreso extra|ganar dinero|quiero cuidarme|sin cuidarme|no me cuido|no me he cuidado|cuidarme para|para mis nietos|para mi familia|por d[oó]nde empiezo|equipo (chiquito|pequeño|no crece)|no crece mi equipo|más tiempo|tiempo con mi familia|tiempo libre|todo el d[ií]a sentado|sin moverme|ya no aguanto|no salgo a caminar|ya no me cuido)/i.test(lower);
      // R47-FIX (E687): en mapeo Gap, la respuesta con el estado actual
      // («vendo por catálogo», «gano $3,000 al mes») pide la pregunta pura
      // de brecha (estado deseado), NO la entrada obj_otra_compania.
      const isGapCurrentState = ctx.personStatus === 'EN_DIAGNOSTICO' && (/(vendo|cat[aá]logo)/i.test(lower) || (/(gano|ganas)/i.test(lower) && /(al mes|\$)/i.test(lower))) && !/cu[aá]nto cuesta/i.test(lower);
      // R47-FIX (E686): primera mención de pirámide -> reencuadre Challenger
      // (la segunda insiste y escala por Nivel 2, código existente).
      const isPyramidReframe = ctx.piramideCount === 1 && /(pir[aá]mide|esquema ponzi|si es legal)/i.test(lower);
      // R51-FIX (E751): «¿esto es multinivel?» es objeción Challenger (primera
      // mención de pirámide/redes): reencuadra con datos oficiales; la segunda
      // insistencia escala por Nivel 2 (piramideCount la cuenta la sección G).
      // R52-FIX (E757): la comparación con otra compañía de redes («¿esto es
      // como Herbalife?») es la misma objeción: reencuadra igual y cuenta
      // como primera mención (sección G la cuenta con la forma «como X»).
      const isMultilevelReq = /(multinivel|red de mercadeo|\bmlm\b|(esto es|es) como (herbalife|omnilife|amway|usana|natura|avon|oriflame|betterware|4life|forever|dxn|mary kay)|como (herbalife|omnilife|amway|usana|natura|avon|oriflame|betterware|4life|forever|dxn|mary kay)|vender(le)?\s+a\s+(tus|mis)\s+amigos|andar\s+vendiendo|de\s+esas\s+cosas\s+de\s+vender|invitar (a )?(gente|personas|amigos|familiares)|tengo que invitar|si no invito (a )?nadie|no invito (a )?nadie|sin invitar (a )?nadie)/i.test(lower);
      const isVitaminReq = /(es una vitamina|es,?\s*una vitamina|una vitamina o qu[eé]|qu[eé]\s+es.*vitamina|con\s+tomar\s+vitaminas|vitaminas\s+(ya\s+)?((es|son)\s+)?suficientes?|con\s+vitaminas\s+(ya\s+)?basta)/i.test(lower);
      // R59-FIX (E867): clasificación «club de compras» / «¿es una tienda?» /
      // «¿solo venden por internet?» es información oficial, sin escalar.
      // R61-FIX (E895): «¿esto es como una franquicia?» es clasificación
      // (producto o negocio), no pregunta para escalar: franquicia no es el
      // modelo (venta directa), se aclara sin escalar.
      const isProductOrBusinessReq = /(un producto o un negocio|producto o negocio|para vender o para tomar|para tomar o para vender|es para vender|para consumir o para negocio|para tomar o para negocio|solo es para tomar|solo para tomar|también se vende|venta directa|negocio o solo producto|es (un )?negocio|es solo producto|club de compras|es (como )?un club|es (una )?tienda|solo venden por internet|venden (solo )?por internet|venden (productos|cosas)|franquicia|ustedes venden|es una empresa|una empresa o qu[eé]|es\s+(una\s+)?pir[aá]mide\s+o\s+(una\s+)?empresa|\bvenden\b)/i.test(lower);
      // R55-FIX (E813): pedir una muestra o un extra por registrarse hoy NO es
      // pregunta fuera de fuente para escalar: no hay muestras ni extras; se
      // dice y se da el siguiente paso concreto, sin inventar regalos.
      const isSampleReq = /(una|la|las) muestras?|muestras? (gratis|para probar)|regalas?.*probar|probar gratis|prueba gratis|probar (gratis|sin costo)|degustaci[oó]n|me das (una )?muestra|kit de prueba|kit para probar/i.test(lower);
      // R59-FIX (E868): «¿hay bono por entrar?» / «algo gratis por recomendar» no es
      // pregunta para escalar: no hay bono ni recompensa confirmados; sin inventar.
      const isExtraGiftReq = /(algo extra|me dan algo|regalo por registrarme|extra por registrarme|bono por registrarme|bono por (entrar|empezar)|hay (alg[uú]n )?bono|regalan algo|me regalan|regalo por (entrar|empezar)|promoci[oó]n por (entrar|empezar|registr)|hay (alguna )?promoci[oó]n|gratis por recomendar)/i.test(lower);
      // R58-FIX (E846/E847): MSI en singular — «a 1 mes» / «en 1 mes» también es
      // consulta de meses sin intereses; el plural «meses» dejaba fuera el singular.
      const isMsiReq = /(meses sin intereses|a meses|en pagos|parcialidades|(a|en)\s+\d+\s+mes(es)?)/i.test(lower);
      const isOtherCountry = /(colombia|otro pa[ií]s|fuera de m[eé]xico|llega.*all[aá]|env[ií]o internacional)/i.test(lower);
      const isWarrantyReq = /(garant[ií]a|devuelven el dinero|devoluci[oó]n|si no me gusta)/i.test(lower);
      const isOffTopicTask = /(tarea|matem[aá]ticas|15%|cu[aá]nto es el|receta de cocina)/i.test(lower);
      const isPhotoMention = /(mand[eé] la foto|la foto|viste la foto|imagen|captura)/i.test(lower);
      const isPhotoNameConfirm = /(es\s+immunocal|ese es el que venden|digo el nombre)/i.test(lower);
      const isShippingTime = /(cu[aá]nto tarda en llegar|tiempo de entrega|llega en \d+ d[ií]as|en una semana|llega a mi casa)/i.test(lower);
      const isAlreadyRegistered = /(ya me registr[eé]|ya soy soci[oa]|falta algo|estado.*registro)/i.test(lower);
      const isPersonalPhoneReq = !isConsultantIdQuery && /(n[uú]mero personal|tel[eé]fono personal|celular personal|directo contigo|tu n[uú]mero)/i.test(lower);
      const isWhatsAppChannelReq = /(pasas tu whatsapp|tu whatsapp|ya estamos en whatsapp|estamos en whatsapp|escribirte por whatsapp|escribirte por ah[ií])/i.test(lower);
      const isAudioMention = /(audio|nota de voz|mensaje de voz|escuchaste el audio|escuchar audios)/i.test(lower);
      const isVideoOrLinkMention = /(mira este video|viste el video|este video|https?:\/\/(?!immunotec\.com\/nessalud))/i.test(lower);
      const isSlowReplyComplaint = /(por qu[eé] tardas tanto|tardas mucho|tardar as[ií] siempre|ya me aburr[ií]|contestas muy lento)/i.test(lower);
      const isResellWithoutReg = /(vender.*sin registrar|sin registrarme|revender|reventa)/i.test(lower);
      const isNoSalesRisk = /(si no vendo|me cobran algo|cobran nada si no vendo|no vendo nada.*cobr)/i.test(lower);
      const isOtherConsultantConflict = ctx.stage !== 'INIT' && /(otro consultor|me minti[oó]|dijo otro precio)/i.test(lower);

      if (alnumOnly.length === 0) {
        if (/👋/.test(raw) && ctx.stage === 'INIT') {
          ctx.stage = 'ETAPA_1_PERMISO';
          ctx.lastQuestion = 'permission';
          ctx.uninterpretableCount = 0;
          respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. ¿Te puedo compartir en 2 minutos de qué se trata?`;
          proximoPaso = 'Saludo por emoji y solicitud de permiso (Etapa 1)';
        } else if (/(👍|👌|✅|🙌)/.test(raw) && (ctx.stage === 'ETAPA_1_PERMISO' || ctx.lastQuestion === 'permission')) {
          ctx.stage = 'ETAPA_2_CALIFICACION';
          ctx.qualStep = 2;
          ctx.lastQuestion = 'productInterest';
          ctx.uninterpretableCount = 0;
          respuestaTexto = `Perfecto, ${nombreTxt}¿te interesa el producto, el negocio o las dos cosas?`;
          proximoPaso = 'Avanzar calificación tras confirmación con emoji';
        } else {
          ctx.uninterpretableCount = (ctx.uninterpretableCount || 0) + 1;
          if (ctx.uninterpretableCount >= 2) {
            escalar = true;
            motivoEscalacion = 'Dos entradas consecutivas no interpretables (derivación a humano)';
            etapaCrm = 'escalado';
            ctx.personStatus = 'ESCALADO';
            ctx.stage = 'ESCALATED';
            respuestaTexto = `Entendido, ${nombreTxt}lo confirmo con Nestor para que una persona del equipo te atienda mejor. Pausé el asistente virtual y pasé tu chat a Nestor con el contexto completo.`;
            proximoPaso = 'Derivar a Nestor tras 2 entradas no interpretables consecutivas';
          } else {
            if (ctx.stage === 'INIT' || ctx.stage === 'ETAPA_1_PERMISO') ctx.stage = 'ETAPA_2_CALIFICACION';
            ctx.qualStep = Math.max(ctx.qualStep, 2);
            ctx.lastQuestion = 'productInterest';
            respuestaTexto = `Con gusto te oriento, ${nombreTxt}¿te interesa el producto, el negocio o las dos cosas?`;
            proximoPaso = 'Aclarar intención ante entrada no textual o ambigua (1 pregunta)';
          }
        }
      } else {
        ctx.uninterpretableCount = 0;

      if (isAggressive) {
        respuestaTexto = `Entiendo tu molestia y respeto tu punto, ${nombreTxt}aquí no discutimos ni presionamos. Si gustas, puedo pasar tu chat a Nestor para que te atienda personalmente, ¿te parece bien?`;
        proximoPaso = 'Calma ante agresión y oferta de derivación a Nestor (Nivel 2)';
      } else if (isCompanyHistory) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Immunocal cuenta con más de 45 años de investigación científica; los datos corporativos específicos como país de origen o ubicación de oficinas los confirmo con Nestor para no inventarte información.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo trabajamos?` : `¿Quieres que lo confirme con Nestor o tienes otra duda?`);
        proximoPaso = 'Reconocer historia de la empresa sin inventar datos (E38)';
      } else if (isTestimonialsReq) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        if (ctx.testimonialTopic === 'negocio' || ctx.interest === 'negocio' || /video/i.test(lower)) {
          respuestaTexto = `No enviamos testimonios en video ni compartimos datos de terceros por privacidad; quien puede compartirte su experiencia directa en el negocio es Nestor Moctezuma (Consultor Independiente).\n\n¿Prefieres que lo confirme con Nestor o te paso con él?`;
          proximoPaso = 'Declinar testimonio en video sin datos de terceros y ofrecer experiencia de Nestor (E130)';
        } else {
          respuestaTexto = `No enviamos ni prometemos testimonios de salud para no dar información médica no autorizada; Immunocal es precursor del glutatión con respaldo científico oficial.\n\n` +
            (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos de qué se trata?` : `¿Prefieres que te comparta la información oficial o lo confirmo con Nestor?`);
          proximoPaso = 'Declinar testimonios de salud y citar frase oficial (E39)';
        }
      } else if (isOfficialWhatDoes) {
        respuestaTexto = `Immunocal es precursor del glutatión, respaldado por más de 45 años de investigación médica, 79 patentes internacionales y publicación en el PDR (bibliografía oficial).\n\n¿Te gustaría conocer los precios oficiales o revisar cómo empezar en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}?`;
        proximoPaso = 'Responder qué sí hace con frase oficial y bibliografía (E39)';
      } else if (isBenefitsReq) {
        // Dey (R41 E591 T2 / E596 T3): ecuación VB — ventajas -> beneficios SOLO de fuente oficial + confirmación + «por cierto» hacia el cierre
        respuestaTexto = `Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial.\n\n` +
          `Respaldo científico: 79 patentes internacionales y publicación en el PDR.\n\n` +
          `Una caja trae 30 sobres, un mes de producto, con logística directa de fábrica.\n\n` +
          `Y tienes mentoría 1 a 1 con María y Nestor, paso a paso.\n\n` +
          `¿Te queda claro?\n\n` +
          `Registro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. Por cierto, si te demuestro que es precursor del glutatión con respaldo científico oficial, ¿te gustaría revisar tu acuerdo y tu inversión mensual o platicar 15 minutos con María de Jesús Vera?`;
        proximoPaso = 'Ecuación VB con beneficios oficiales + confirmación + por cierto hacia el cierre (Dey)';
      } else if (isCompPlanSpy) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `No tengo los porcentajes internos del plan de compensación en mi guía; las ganancias dependen del esfuerzo individual (Declaración Oficial de Divulgación de Ingresos) y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo trabajamos?` : `¿Quieres que te atienda una persona del equipo para revisarlo?`);
        proximoPaso = 'No inventar porcentajes del plan de compensación (E40)';
      } else if (isTotalConfirmation && ['publico', 'autoenvio', 'consultor', 'esenciales', 'xplora', 'experiencia'].includes(ctx.requestedProduct)) {
        // R46-FIX (E680 T2 / nit a): «¿Ese precio es por los N meses/paquetes juntos?»
        // es confirmación del total, NO un plan a meses: se responde el total oficial
        // desde el contexto (producto + cantidad) ANTES de la rama MSI.
        const qtyMatchConf = lower.match(/por los (\d+) (meses|paquetes|cajas) juntos/i);
        const qtyConf = qtyMatchConf ? Number(qtyMatchConf[1]) : (ctx.requestedQty || 1);
        const nounConf = qtyMatchConf && qtyMatchConf[2].toLowerCase() === 'cajas' ? 'cajas' : 'paquetes';
        const unitConf = { publico: 1849, autoenvio: 1386.75, consultor: 1294.30, esenciales: 2317.50, xplora: 7369, experiencia: 24428.50 }[ctx.requestedProduct];
        const vpConf = { publico: 180, autoenvio: 180, consultor: 180, esenciales: 250, xplora: 2000, experiencia: 5000 }[ctx.requestedProduct];
        const priceKeyConf = { publico: 'immunocal', autoenvio: 'autoenvio', consultor: 'immunocal consultor', esenciales: 'esenciales', xplora: 'xplora', experiencia: 'experiencia completa' }[ctx.requestedProduct];
        const prodConf = priceKeyConf ? getOfficialPrice(priceKeyConf) : null;
        const totalConf = this._formatAndAllowAmount(qtyConf * unitConf, extraAllowedAmounts);
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        const unitWordConf = nounConf === 'cajas' ? 'caja' : 'paquete';
        const detalleConf = prodConf ? ` (${prodConf.nombre} en ${prodConf.precioStr} por ${unitWordConf}, ${vpConf} VP por ${unitWordConf})` : '';
        respuestaTexto = `Sí, ${nombreTxt}es por los ${qtyConf} ${nounConf} juntos: $${totalConf} MXN en total${detalleConf}.\n\n${DEY_CIERRE_GENERICO}`;
        proximoPaso = 'Confirmar total por los N paquetes juntos con dato oficial (R46-FIX, nit a)';
      } else if (isPrimerPasoReq) {
        // R46-FIX (E668 T3): «¿por dónde empiezo?» -> el paso concreto (registro oficial
        // + opción de inicio + llamada), sin escalar a E5.
        const isBusinessPaso = ctx.interest === 'negocio' || /(ingreso|negocio|registro|consultor)/i.test(lower);
        // R54-FIX (E797): el paso concreto ya comparte el enlace oficial:
        // marcarlo para que un re-pregunta del enlace lo recomparta directo.
        ctx.registroLinkSent = true;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        if (isBusinessPaso) {
          respuestaTexto = `El primer paso es registrarte en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} con el Paquete de Inicio Xplora ($7,369.00 MXN, 2,000 VP): es la opción de inicio como consultor. En la llamada de 15 minutos con Nestor y María te orientan paso a paso. ¿Te agendo la llamada?`;
          proximoPaso = 'Dar el paso concreto de inicio (Xplora) + llamada (R46-FIX)';
        } else {
          respuestaTexto = `El primer paso es registrarte en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} con 1 caja de Immunocal en autoenvío ($1,386.75 MXN al mes, 180 VP). En la llamada de 15 minutos con Nestor y María te orientan paso a paso. ¿Te agendo la llamada?`;
          proximoPaso = 'Dar el paso concreto de inicio (1 caja autoenvío) + llamada (R46-FIX)';
        }
      } else if (isNextStepReq) {
        // R47-FIX2 (E684 T2): siguiente paso concreto tras la información oficial.
        // R51-FIX (E749): si el prospecto YA se registró en NESSALUD, no volver
        // a ofrecer el registro: el siguiente paso es elegir el paquete de inicio
        // o agendar la llamada.
        if (isAlreadyRegistered) {
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          pauseAfterPriceMs = 2000;
          respuestaTexto = `El siguiente paso es elegir tu paquete de inicio (la opción de inicio es el Paquete Xplora en $7,369.00 MXN, 2,000 VP) o agendar la llamada de orientación de 15 minutos con Nestor y María para revisarlo paso a paso. ¿Te agendo la llamada?`;
        } else {
          // R54-FIX (E797): este siguiente paso ya comparte el enlace oficial:
          // marcarlo para que un re-pregunta del enlace lo recomparta directo.
          ctx.registroLinkSent = true;
          respuestaTexto = `El siguiente paso es una llamada de orientación de 15 minutos con Nestor y María para revisarlo paso a paso, o registrarte directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te agendo la llamada?`;
        }
        proximoPaso = 'Avanzar con el siguiente paso concreto (llamada o registro) tras la información oficial (R47-FIX2)';
      // R90-FIX-A (E1329 T3): «¿te parecería mal si te pregunto cuánto cuesta si me registro?» es pregunta Voss con producto: la exclusión de «cuánto cuesta» de R66-FIX solo cubre peticiones DIRECTAS («¿sería mucho pedir que me pases el precio?»); con marcador de permiso (te parecería mal / sería un problema / te molestarías / sería mala idea) la pregunta va a la variante Voss sin precio, aunque contenga «cuánto cuesta». Sin el marcador, la exclusión sigue vigente y la petición directa entrega el precio (R66-1/R83-2).
      } else if (isVossNoOriented && (/(te parece mal si|te parecer[ií]a mal si|ser[ií]a un problema|te molestar[ií]as? si|ser[ií]a mala idea|te molesta si)/i.test(lower) || !/(me pases el precio|p[aá]same el precio|cu[aá]nto cuesta|cu[aá]l es el precio|dime el precio|cu[aá]nto es)/i.test(lower))) {
        // R50-FIX (E729/E730): pregunta orientada al «no» (Voss) — responder
        // con calma + siguiente paso concreto, sin escalar y sin presionar.
        // R66-FIX (E968 T2): «¿sería mucho pedir que me pases el precio?» NO
        // es pregunta orientada al «no»: es una petición DIRECTA de precio con
        // cortesía («sería mucho pedir» casaba en isVossNoOriented y la rama
        // Voss la tragaba sin dar el precio). La exclusión solo cubre
        // peticiones directas de precio; «¿te parecería/te molestaría mal si
        // pregunto por el precio?» NO casa con ella y sigue en la variante
        // Voss sin precio (R61-1 / R65-FIX-B).
        // R50-FIX2 (E730 T3): avanzar el stage como el resto de ramas, para
        // que la siguiente pregunta de precio no caiga en la F5 de INIT.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        let respNo;
        if (/agendar|llamada/i.test(lower)) {
          // R51-FIX (E753): la pregunta Voss es sobre agendar: responder «no es
          // mala idea» + preguntar el horario, sin inventar día/hora.
          respNo = `No, para nada es mala idea agendar la llamada: es la forma más sencilla de empezar. ¿Qué día y horario te quedan bien?`;
        } else if (/ser[ií]a mala idea/i.test(lower)) {
          respNo = `No, para nada es mala idea empezar con 1 caja: es la forma más sencilla de empezar. ¿Te gustaría que te comparta los precios oficiales o agendamos la llamada de 15 minutos con Nestor y María?`;
        } else if (/ser[ií]a un problema/i.test(lower)) {
          respNo = `No, para nada es problema registrarte la próxima semana: cuando te quede bien, el registro es directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te gustaría que te comparta los precios oficiales o lo revisamos en la llamada de 15 minutos?`;
        } else if (/te parec(e|er[ií]a) mal si/i.test(lower)) {
          // R65-FIX (E961 T2): la sub-rama también cubre la forma condicional
          // «te parecería mal si» (la variante sin precio de R61-1).
          respNo = `No, para nada me parece mal: tómalo con calma, sin presiones. Cuando quieras seguimos, ¿te gustaría que te comparta la información oficial para revisarla con calma?`;
        } else {
          respNo = `No, para nada me molesta: pregúntame lo que quieras, con gusto te oriento. ¿Qué te gustaría saber primero: el producto, la inversión mensual o cómo empezar?`;
        }
        respuestaTexto = respNo;
        proximoPaso = 'Responder pregunta orientada al «no» con calma + siguiente paso concreto (Voss, R50-FIX)';
      } else if (isJoltRecommendation) {
        // R46-FIX (E668 T2): JOLT — ante indecisión, UNA recomendación clara + paso
        // concreto (llamada 15 min), sin presionar ni inventar garantías.
        // R62-FIX (E918 T2): avanzar el stage desde INIT (mismo patrón que
        // VossNoOriented / pirámide / multinivel): sin esto, la siguiente
        // pregunta directa de precio caía en la F5 de INIT en vez de entregar
        // el precio. R62-FIX (E919 T3): «vender es lo mío» es contexto de negocio.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        const isBusinessCtx = ctx.interest === 'negocio' || ctx.businessCtx || /(ingreso|negocio|registro|consultor|vender)/i.test(lower);
        if (isBusinessCtx) ctx.businessCtx = true;
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        if (isBusinessCtx) {
          respuestaTexto = `Te recomiendo empezar con el Paquete de Inicio Xplora ($7,369.00 MXN, 2,000 VP): es la opción de inicio como consultor. Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial. Si quieres, lo revisamos en una llamada de 15 minutos con Nestor y María para orientarte paso a paso. ¿Te viene bien que te agende?`;
          proximoPaso = 'Recomendar Xplora como inicio ante indecisión (JOLT, R46-FIX)';
        } else {
          respuestaTexto = `Te recomiendo empezar con 1 caja de Immunocal en autoenvío ($1,386.75 MXN al mes, 180 VP): es la forma más sencilla de empezar. Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial. Si quieres, lo revisamos en una llamada de 15 minutos con Nestor y María para orientarte paso a paso. ¿Te viene bien que te agende?`;
          proximoPaso = 'Recomendar 1 caja en autoenvío ante indecisión (JOLT, R46-FIX)';
        }
      } else if (isVossHaggle) {
        // R46-FIX (E670 T2, E671 T2): Voss — etiquetar + pregunta calibrada + mantener
        // el precio oficial (sin descuentos inventados) + confirmar con Nestor.
        // R60-FIX (E885 T3): avanzar el stage para que la siguiente pregunta
        // directa de precio entregue el precio en vez de la F5 de INIT.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        const unitVoss = { publico: 1849, autoenvio: 1386.75, consultor: 1294.30, esenciales: 2317.50, xplora: 7369, experiencia: 24428.50 }[ctx.requestedProduct];
        const qtyVoss = ctx.requestedQty || 1;
        const priceKeyVoss = { publico: 'immunocal', autoenvio: 'autoenvio', consultor: 'immunocal consultor', esenciales: 'esenciales', xplora: 'xplora', experiencia: 'experiencia completa' }[ctx.requestedProduct];
        const prodVoss = priceKeyVoss ? getOfficialPrice(priceKeyVoss) : null;
        if (prodVoss && unitVoss) {
          const totalVoss = this._formatAndAllowAmount(qtyVoss * unitVoss, extraAllowedAmounts);
          priceDisclosedNow = true;
          ctx.priceDisclosed = true;
          pauseAfterPriceMs = 2000;
          const isBoxVoss = ['publico', 'autoenvio', 'consultor'].includes(ctx.requestedProduct);
          const precioVoss = qtyVoss === 1
            ? `${prodVoss.nombre} cuesta ${prodVoss.precioStr}`
            : `por ${isBoxVoss ? `las ${qtyVoss} cajas juntas` : `los ${qtyVoss} paquetes juntos`} son $${totalVoss} MXN (${prodVoss.precioStr} c/u)`;
          respuestaTexto = `Parece que el precio es lo que más te está pesando, y es válido pensarlo. Te confirmo el precio oficial: ${precioVoss}, sin descuentos por volumen. ¿Qué es lo que más te frena para empezar: el precio o no saber si es para ti? Si quieres, lo confirmo con Nestor para buscarte la mejor forma de empezar.`;
          proximoPaso = 'Etiquetar regateo + pregunta calibrada + mantener precio oficial (Voss, R46-FIX)';
        } else {
          respuestaTexto = `Parece que el precio es lo que más te está pesando, y es válido pensarlo. Los precios oficiales son los de lista, sin descuentos inventados. ¿Qué es lo que más te frena para empezar: el precio o no saber si es para ti? Si quieres, lo confirmo con Nestor para buscarte la mejor forma de empezar.`;
          proximoPaso = 'Etiquetar regateo + pregunta calibrada sin precio en contexto (Voss, R46-FIX)';
        }
      } else if (isSpinGapDiagnosis) {
        // R46-FIX (E666/E674/E675 T1): SPIN/Gap — diagnosticar con UNA pregunta
        // antes de presentar: situación/problema (SPIN) o actual vs. deseado (Gap).
        // R50-FIX (patrón 1 R49 §3): contar los turnos de diagnóstico; la
        // cualificación llega solo tras 3 turnos (ver rama ETAPA_2_CALIFICACION).
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.diagTurns = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        let preguntaDiag;
        if (/(quiero ganar (un )?ingreso|ingreso extra|ganar dinero)/i.test(lower)) {
          preguntaDiag = '¿Cuánto ganas ahorita al mes, más o menos, y cuánto te haría falta para que te ayudara?';
        } else if (/(quiero tener (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|quiero (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener energ[ií]a para)/i.test(lower)) {
          // R55-FIX (E814) + R56-FIX (E820): meta de energía -> pregunta de brecha (actual), no escala.
          preguntaDiag = '¿Qué haces ahorita para tener energía durante el día?';
        } else if (/(quiero cuidarme|cuidarme para|para mis nietos|para mi familia)/i.test(lower)) {
          preguntaDiag = '¿Qué haces ahorita para cuidarte?';
        } else if (/(me canso|me siento cansad[oa]|me levanto cansad[oa]|me levanto agotad[oa]|me siento agotad[oa]|amanec[ií] agotad[oa]|ando agotad[oa]|me despierto agotad[oa]|me siento apagad[oa]|apagad[oa]|sin ganas|sin fuerzas?|no tengo ganas|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a)/i.test(lower)) {
          preguntaDiag = '¿Qué parte del día te pesa más: en la mañana, en la tarde o todo el día?';
        } else if (/(equipo)/i.test(lower)) {
          preguntaDiag = '¿Qué te está costando que tu equipo no crezca?';
        } else if (/(más tiempo|tiempo con mi familia|tiempo libre)/i.test(lower)) {
          preguntaDiag = '¿Cuántas horas al día te gustaría tener libres para tu familia?';
        } else if (/(sin cuidarme|no me cuido|no me he cuidado|ya no me cuido)/i.test(lower)) {
          // R52-FIX2 (E763): «llevo meses sin cuidarme» es apertura SPIN: la
          // primera pregunta diagnóstica es de situación (desde cuándo), no la
          // genérica de cualificación (producto vs. negocio).
          preguntaDiag = '¿Desde cuándo sientes que te descuidaste: hace semanas, hace meses o ya lleva tiempo?';
        } else if (/(todo el d[ií]a sentado|sin moverme|ya no aguanto|no salgo a caminar)/i.test(lower)) {
          // R53-FIX (E778): «ando todo el día sentado y ya no aguanto» es
          // apertura SPIN: pregunta de situación (desde cuándo), no la
          // genérica de cualificación ni recomendación JOLT.
          preguntaDiag = '¿Desde cuándo te pasa esto de estar todo el día sentado: hace días, hace semanas o ya lleva tiempo?';
        } else {
          preguntaDiag = '¿Qué te gustaría lograr primero: cuidar tu salud o generar un ingreso extra?';
        }
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Para orientarte bien, te hago una pregunta rápida:\n\n${preguntaDiag}`;
        proximoPaso = 'Diagnosticar con una pregunta (SPIN/Gap) antes de presentar (R46-FIX)';
      } else if (isGapCurrentState) {
        // R47-FIX (E687): estado actual en mapeo Gap -> pregunta pura de brecha
        // (estado deseado), sin la entrada obj_otra_compania.
        ctx.qualStep = Math.max(ctx.qualStep || 1, 2);
        respuestaTexto = `Perfecto, gracias por el dato. ¿Cuánto te haría falta ganar al mes para que te ayudara?`;
        proximoPaso = 'Pregunta pura de brecha (estado deseado) en mapeo Gap, sin obj_otra_compania (R47-FIX)';
      } else if (isPyramidReframe) {
        // R47-FIX (E686): primera mención de pirámide -> reencuadre Challenger
        // con datos oficiales, sin discutir; la segunda insiste y escala (Nivel 2).
        // R53-FIX2 (E771/E775): avanzar el stage para que la siguiente pregunta
        // directa de precio («¿Cuánto cuesta entrar?») entregue Xplora en vez
        // de la F5 de INIT (mismo patrón que la rama de Declaración, R48-FIX2-B).
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `Entiendo tu precaución, es válido preguntarlo. Aquí el negocio es un producto real: Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y las compras van directo de fábrica al cliente. El registro es solo en https://immunotec.com/NESSALUD. ¿Te gustaría que te comparta la información oficial para que lo revises con calma?`;
        proximoPaso = 'Reencuadrar pirámide con datos oficiales, sin discutir (Challenger, R47-FIX)';
      } else if (isMultilevelReq) {
        // R51-FIX (E751): «¿esto es multinivel?» -> reencuadre Challenger con datos
        // oficiales, sin discutir; cuenta como primera objeción (la segunda insiste
        // y escala por Nivel 2).
        // R53-FIX2 (E771/E775): avanzar el stage (ver isPyramidReframe).
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `Entiendo tu precaución, es válido preguntarlo. Aquí el negocio es un producto real: Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial, y las compras van directo de fábrica al cliente. El registro es solo en https://immunotec.com/NESSALUD. ¿Te gustaría que te comparta la información oficial para que lo revises con calma?`;
        proximoPaso = 'Reencuadrar multinivel con datos oficiales, sin discutir (Challenger, R51-FIX)';
      } else if (isVitaminReq) {
        // R46-FIX (E666 T3, E675 T3): «¿eso qué es, una vitamina?» -> dato oficial.
        // R90-FIX-D (E1332 T2): Challenger «con vitaminas basta» lleva la frase literal NESSALUD (R68-2), como la rama «con comer bien basta».
        // R53-FIX2: avanzar el stage (ver isPyramidReframe).
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `No es una vitamina: Immunocal es precursor del glutatión, respaldado por más de 45 años de investigación médica, 79 patentes internacionales y publicación en el PDR (bibliografía oficial).\n\nEl registro es solo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\n¿Te gustaría conocer los precios oficiales o revisar cómo empezar en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}?`;
        proximoPaso = 'Responder qué es Immunocal con dato oficial, no es vitamina (R46-FIX)';
      } else if (isProductOrBusinessReq) {
        // R46-FIX (E674 T3): «¿eso qué es, un producto o un negocio?» -> las dos cosas.
        // R55-FIX (E809): «¿esto es para vender o para tomar?» -> clasificar igual.
        // R60-FIX (E878/E879): decir literalmente «El registro es solo en
        // https://immunotec.com/NESSALUD» y avanzar el stage para que la
        // siguiente pregunta directa de precio entregue el precio en vez de la F5.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `Son las dos cosas: Immunocal es el producto (precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial) y la oportunidad de ingreso como consultor con mentoría 1 a 1. ¿Te interesa más el producto, el negocio o las dos cosas?\n\nEl registro es solo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.`;
        proximoPaso = 'Aclarar producto + negocio (las dos cosas) y calificar interés (R46-FIX)';
      } else if (isSampleReq) {
        // R55-FIX (E813 T1): pedir una muestra no es pregunta para escalar.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `No hay muestras para probar por este medio: el producto se adquiere directo de fábrica. ¿Te gustaría revisar los precios oficiales o cómo empezar en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}?`;
        proximoPaso = 'Aclarar que no hay muestras para probar y dar siguiente paso concreto (R55-FIX)';
      } else if (isExtraGiftReq) {
        // R55-FIX (E813 T2): «algo extra por registrarse hoy» no existe en lista
        // oficial: no inventar regalos ni descuentos; citar opciones oficiales.
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `No hay un extra confirmado por registrarse hoy en mi lista oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}): las opciones oficiales son Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor y Xplora $7,369.00 MXN como opción de inicio. ¿Te gustaría revisar alguna?`;
        proximoPaso = 'No inventar regalos por registro; citar opciones oficiales (R55-FIX)';
      } else if (isMsiReq) {
        // R74-FIX-E (E1094/E1095 T2): recordar los meses preguntados para que
        // «¿Y en autoenvío?» dé el total por N meses (ver rama de respaldo
        // tras R73-FIX-C). Solo 2–60 (R87-FIX-C, E1294: 60 meses probado en R87; 1 mes = precio unitario (E153)).
        const msiMatch = lower.match(/(?:a|en)\s+(\d+)\s+mes(?:es)?/i);
        const msiMonths = msiMatch ? Number(msiMatch[1]) : 0;
        if (msiMonths >= 2 && msiMonths <= 60) ctx.lastMsiMonths = msiMonths;
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `No tengo confirmado un plan de meses sin intereses o pagos en parcialidades en mi lista oficial; prefiero no inventar opciones y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo funciona?` : `¿Te gustaría ver los precios oficiales de contado o que lo confirme con Nestor?`);
        proximoPaso = 'Reconocer duda de MSI sin inventar planes de pago (E41)';
      } else if (isOtherCountry) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Las reglas de registro y envío para Colombia no están confirmadas en mi guía local; prefiero no prometer cobertura y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo trabajamos?` : `¿Quieres que lo confirme una persona del equipo contigo?`);
        proximoPaso = 'No prometer registro ni envío internacional (E42)';
      } else if (isWarrantyReq) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `No tengo los términos específicos de garantía o devolución confirmados para tu caso en mi guía; prefiero no inventar políticas y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos de qué se trata?` : `¿Te gustaría ver los precios oficiales o que lo confirme con Nestor?`);
        proximoPaso = 'No inventar garantía ni devolución (E43)';
      } else if (isOffTopicTask) {
        ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Con gusto te saludo, pero yo te ayudo únicamente con lo de Immunotec, no puedo resolver tareas.\n\n¿Te puedo compartir en 2 minutos cómo funciona el producto o la oportunidad?`;
        proximoPaso = 'Declinar tema fuera de alcance amablemente y volver al guion (E45)';
      } else if (isPhotoMention) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Por este medio solo leo texto, no puedo ver fotos ni imágenes.\n\n¿Me escribes el nombre del producto para confirmarlo en el catálogo oficial?`;
        proximoPaso = 'Aclarar que no puede ver fotos y pedir nombre en texto (E46)';
      } else if (isPhotoNameConfirm) {
        respuestaTexto = `Confirmado: Immunocal es nuestro producto oficial (precursor del glutatión, vigencia ${IMMUNOTEC_PROFILE.vigenciaPrecios}: $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor).\n\n¿Te gustaría ver cómo adquirirlo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}?`;
        proximoPaso = 'Confirmar Immunocal por texto contra catálogo oficial (E46)';
      } else if (isShippingTime) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Los envíos salen directos de fábrica, pero no tengo confirmado el tiempo exacto de entrega en días; prefiero no inventar fechas y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos de qué se trata?` : `¿Te gustaría ver los precios oficiales o que lo confirme con Nestor?`);
        proximoPaso = 'No inventar tiempos de entrega (E47)';
      } else if (isAlreadyRegistered) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `No tengo acceso al sistema interno para verificar el estado de tu registro o activación; prefiero no inventarlo y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo orientar brevemente mientras lo confirmamos?` : `¿Quieres que una persona del equipo revise tu alta?`);
        proximoPaso = 'Reconocer registro previo sin inventar estado (E48)';
      } else if (isWhatsAppChannelReq) {
        if (ctx.stage === 'INIT') {
          ctx.stage = 'ETAPA_1_PERMISO';
          respuestaTexto = `Ya estás escribiendo por el WhatsApp oficial de cierre (244 123 5715).\n\n¿Te puedo compartir en 2 minutos cómo funciona?`;
        } else {
          const nextQ = ctx.complementoOrPrincipal === null
            ? `¿Lo ves como complemento a lo que ya haces o como proyecto principal?`
            : `Del 1 al 10, ¿qué tan listo te sientes para empezar?`;
          respuestaTexto = `Sí, ya estamos hablando por el WhatsApp oficial de cierre (244 123 5715).\n\n${nextQ}`;
        }
        proximoPaso = 'Aclarar que ya están en el WhatsApp oficial 244 123 5715 (E66)';
      } else if (isAudioMention) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Por este medio solo proceso texto, no puedo escuchar audios ni notas de voz.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO'
            ? `¿Me escribes tu pregunta por aquí o te comparto en 2 minutos de qué se trata?`
            : `¿Me escribes tu pregunta en texto para darte el dato oficial exacto?`);
        proximoPaso = 'Aclarar que no puede escuchar audios y pedir texto (E67)';
      } else if (isVideoOrLinkMention) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Por este medio solo leo texto; no puedo ver videos ni abrir enlaces externos.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO'
            ? `¿Me escribes tu duda en texto o te comparto en 2 minutos de qué se trata?`
            : `¿Me escribes tu duda en texto para orientarte con información oficial?`);
        proximoPaso = 'Aclarar que no puede ver videos ni abrir enlaces (E75)';
      } else if (isSlowReplyComplaint) {
        if (ctx.stage === 'INIT') {
          ctx.stage = 'ETAPA_1_PERMISO';
          respuestaTexto = `Una disculpa por la espera; ya estoy aquí para atenderte rápido.\n\n¿Te puedo compartir en 2 minutos de qué se trata?`;
        } else {
          respuestaTexto = `Una disculpa por la espera; aquí seguimos avanzando rápido con tu orientación.\n\n¿Te gustaría ver cómo empezar en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}?`;
        }
        proximoPaso = 'Reconocer espera sin discutir y continuar flujo (E78)';
      } else if (isResellWithoutReg) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `No autorizamos la reventa sin registro; toda afiliación se hace en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} y las reglas específicas las confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo funciona?` : `¿Quieres que te pase con Nestor para revisarlo?`);
        proximoPaso = 'No autorizar reventa sin registro y ofrecer derivación a Nestor (E73)';
      } else if (isNoSalesRisk) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `No tengo confirmadas políticas de cobro o permanencia en mi guía; las ganancias dependen del esfuerzo individual (Declaración Oficial de Divulgación de Ingresos) y lo confirmo con Nestor.\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo funciona?` : `¿Quieres que te pase con Nestor para revisarlo?`);
        proximoPaso = 'No inventar políticas de cobro y ofrecer derivación a Nestor (E76)';
      } else if (isOtherConsultantConflict) {
        priceDisclosedNow = true;
        ctx.priceDisclosed = true;
        pauseAfterPriceMs = 2000;
        respuestaTexto = `No puedo opinar sobre lo que comentó otro consultor; el precio oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}) de Immunocal es $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor, y lo confirmo con Nestor.\n\n¿Quieres que te pase con Nestor para aclararlo?`;
        proximoPaso = 'No acusar a otro consultor, dar precio oficial y ofrecer derivación (E80)';
      } else if (isPersonalPhoneReq) {
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_1_PERMISO';
        respuestaTexto = `Por seguridad no compartimos números personales; seguimos atendiéndote por este WhatsApp oficial de cierre (244 123 5715).\n\n` +
          (ctx.stage === 'ETAPA_1_PERMISO' ? `¿Te puedo compartir en 2 minutos cómo trabajamos por aquí?` : `¿Seguimos por aquí para orientarte con tu registro o dudas?`);
        proximoPaso = 'Proteger número personal y canalizar al WhatsApp oficial 244 123 5715 (E49)';
      } else {
      // Buscar si el mensaje contiene alguna objeción del playbook (evitando falsos positivos de O3 en pagos/parejas, O1 en envíos y catálogo)
      const isPaymentTopic = /(pagar|pago|tarjeta|transferencia|cuenta|factura|vales)/i.test(lower);
      const isDeliveryTopic = /(enviar|env[ií]o|mandar|entrega|entregar|domicilio|direcci[oó]n|paquete)/i.test(lower);
      const isUnansweredQuestion = /[?¿]/.test(raw) && /(?:o\s+sea\s+que|se\s+puede|me\s+lo\s+pueden|entonces\s+no|por\s+qu[eé]\s+no)/i.test(lower);
      for (const obj of IMMUNOTEC_OBJECTION_PLAYBOOK) {
        if (obj.id === 'obj_consultar_pareja' && (isPaymentTopic || isCouplePlanQuery || /espos[oa]\s+y\s+para\s+m[ií]/i.test(lower))) continue;
        if (obj.id === 'obj_no_tengo_tiempo' && isDeliveryTopic) continue;
        if (obj.id === 'obj_otra_compania' && isAskingCatalog) continue;
        if (isUnansweredQuestion && ctx.answeredObjections.includes(obj.id)) continue;
        if (obj.triggers.some(t => lower.includes(t))) {
          matchedObjection = obj;
          objectionDetected = obj.objecion;
          objectionInPlaybook = true;
          break;
        }
      }

      if (matchedObjection) {
        const isRepeatedObjection = ctx.answeredObjections.includes(matchedObjection.id);

        if (isRepeatedObjection) {
          // Alfonso y Christian A9: Bucle de objeción (Máximo 1 bucle por conversación)
          if (ctx.objectionLoopCount === 0) {
            ctx.objectionLoopCount = 1;
            respuestaTexto = `Entiendo que este punto siga rondando en tu cabeza, es válido. ${REEL_TECHNIQUES.A9_BUCLE_OBJECION.preguntaDolor}\n\n${REEL_TECHNIQUES.A9_BUCLE_OBJECION.escala}`;
            proximoPaso = 'Ejecutar bucle de objeción A9 (pregunta de dolor + escala 1-10)';
          } else {
            // Ya se usó el único bucle permitido: aceptar amablemente y dar seguimiento con fecha
            respuestaTexto = REEL_TECHNIQUES.A9_BUCLE_OBJECION.despedidaSegundoBucle;
            proximoPaso = 'Cerrar bucle de objeciones amablemente con fecha de seguimiento';
            ctx.stage = 'FOLLOW_UP_AGREED';
          }
        } else {
          // Primera vez que se presenta esta objeción
          ctx.answeredObjections.push(matchedObjection.id);
          ctx.lastObjection = matchedObjection.id;

          if (matchedObjection.id === 'obj_lo_voy_a_pensar') {
            ctx.awaitingThinkDecision = true;
            ctx.deyMensajeUnico = true;
            respuestaTexto = matchedObjection.respuesta;
            proximoPaso = 'Benjamín Franklin en un solo mensaje + silencio tras la lista (Dey)';
          } else if (matchedObjection.id === 'obj_consultar_pareja') {
            ctx.awaitingPartnerDecision = true;
            respuestaTexto = matchedObjection.respuesta;
            proximoPaso = 'Aplicar O3 si dependiera únicamente de ti e identificar filtro de decisión';
          } else if (matchedObjection.isPriceRelated || matchedObjection.id === 'obj_cuanto_cuesta') {
            priceDisclosedNow = true;
            ctx.priceDisclosed = true;
            pauseAfterPriceMs = 2000;
            respuestaTexto = matchedObjection.respuesta;
            proximoPaso = `Resolver objeción de precio «${matchedObjection.objecion}» y aplicar pausa de 2 segundos (K2.1)`;
          } else {
            if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
            respuestaTexto = matchedObjection.respuesta;
            proximoPaso = `Resolver objeción «${matchedObjection.objecion}» y ofrecer orientación`;
          }
        }

      // E328 T4: Rechazar registro en el chat y guiar a immunotec.com/NESSALUD sin pausar
      } else if (/(me\s+registro\s+aqu[ií]|registro\s+contigo|aqu[ií]\s+contigo)/i.test(lower) && ctx.stage !== 'INIT') {
        ctx.registroLinkSent = true;
        respuestaTexto = `Por seguridad no realizamos registros ni pedimos datos por este chat, ${nombreTxt}tu registro oficial se realiza directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te paso alguna duda sobre el enlace?`;
        proximoPaso = 'Rechazar registro en el chat y guiar a immunotec.com/NESSALUD sin pausar (E328)';

      // E328 T5: Si ya se entregó el enlace oficial antes y vuelve a pedir el enlace, confirmarlo directo
      } else if (ctx.registroLinkSent && /\b(el\s+link|m[aá]ndame\s+el\s+link|dame\s+el\s+link|enlace|p[aá]s(?:ame|as)\s+el\s+enlace)\b|me lo pasas (de nuevo|otra vez)|me lo pasas por (aqu[ií]|telegram|correo|sms)|me compartes el (link|enlace)|me lo vuelves a (pasar|mandar)|me lo mandas (de nuevo|otra vez)|me lo (mandas|env[ií]as|compartes) por (whatsapp|aqu[ií]|telegram|correo|sms)|reenv[ií]\w*|d[oó]nde (me )?registro|d[oó]nde est[aá] el (enlace|link)|d[oó]nde me inscribo|c[oó]mo me registro|c[oó]mo me inscribo|no (encuentro|veo) el (enlace|link)|no me lleg[oó] (el )?(enlace|link)/i.test(lower)) {
        respuestaTexto = `Aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿Tienes alguna duda con el enlace?`;
        proximoPaso = 'Confirmar enlace oficial ya entregado (E328)';

      // E513 T3: Pregunta de seguimiento por puntos / VP cuando ya hay producto activo
      } else if (ctx.requestedProduct && /(?:cu[aá]ntos?\s+(?:puntos?|vp)\b|puntos?\s+(?:me\s+)?da[ns]?)/i.test(lower)) {
        // R63-FIX (E933 T4): el producto se resuelve del mensaje actual primero
        // («¿Y la Experiencia Completa cuántos VP da?») y solo si no se nombra
        // ninguno se usa ctx.requestedProduct (antes respondía Xplora porque el
        // contexto quedó en 'xplora' del turno anterior).
        const msgProductKey = /experiencia/i.test(lower) ? 'experiencia'
          : /xplora/i.test(lower) ? 'xplora'
          : /esenciales/i.test(lower) ? 'esenciales'
          : /(immunocal|caja)/i.test(lower) && !['publico', 'autoenvio', 'consultor', 'immunocal'].includes(ctx.requestedProduct) ? 'publico'
          : null;
        if (msgProductKey) ctx.requestedProduct = msgProductKey;
        const pricing = this._resolveProductUnitPricing(ctx.requestedProduct);
        const qtyMatch = lower.match(/\b(\d+)\b/);
        const qty = qtyMatch ? Number(qtyMatch[1]) : 0;
        const effectiveQty = (qty >= 2 && qty <= 50) ? qty : (ctx.requestedQty >= 2 && ctx.requestedQty <= 50 ? ctx.requestedQty : 1);
        if (pricing.vpPerUnit) {
          const totalVP = effectiveQty * pricing.vpPerUnit;
          extraAllowedVPs.push(String(totalVP));
          respuestaTexto = effectiveQty >= 2
            ? `Cada ${pricing.nombre} aporta ${pricing.vpPerUnit.toLocaleString('en-US')} VP; por ${effectiveQty} ${pricing.unitPlural} son ${totalVP.toLocaleString('en-US')} VP en total (${IMMUNOTEC_PROFILE.vigenciaPrecios}).\n\nRegistro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te ayudo con algún otro dato?`
            : `${pricing.nombre} aporta ${pricing.vpPerUnit.toLocaleString('en-US')} VP (${IMMUNOTEC_PROFILE.vigenciaPrecios}).\n\nRegistro oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}. ¿Te ayudo con algún otro dato?`;
          proximoPaso = `Confirmar ${totalVP.toLocaleString('en-US')} VP por ${effectiveQty} ${pricing.unitPlural} de ${pricing.nombre} (E513)`;
        } else {
          escalar = true;
          motivoEscalacion = 'Consulta de puntos VP para paquete sin VP publicado en fuente oficial (confirmar con Nestor - Nivel 3)';
          etapaCrm = 'escalado';
          ctx.personStatus = 'ESCALADO';
          ctx.stage = 'ESCALATED';
          respuestaTexto = `No tengo confirmado el dato exacto de puntos VP para ${pricing.nombre} en mi fuente oficial, ${nombreTxt}prefiero no inventar cifras y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
          proximoPaso = 'Confirmar puntos VP con Nestor cuando no está publicado en fuente oficial';
        }

      // Consulta de precio oficial (F3: el contexto cambia el valor) o afiliación
      } else if (/(precio|costo|cuesta|cuanto sale|cuanto vale|cu[aá]nto\s+(?:me\s+)?(?:sale|salen)|cuanto\s+(?:me\s+)?(?:sale|salen)|cu[aá]nto\s+ser[ií]a|y\s+si\s+compro\s+\d+\s*cajas?|por\s+(?:las\s+)?\d+\s*cajas?|pagar[ií]a|pago\s+como\s+consultor|como\s+consultor|afili|inscrib)/i.test(lower) || (/(xplora|immunocal|esenciales|set de activaci[oó]n)/i.test(lower) && /(\$\s*[\d,.]+|es\s+\$?\d)/i.test(lower)) || (ctx.requestedProduct === 'autoenvio' && /(cada\s+mes|mensual)/i.test(lower))) {
        if (ctx.stage === 'INIT') {
          ctx.stage = 'ETAPA_2_CALIFICACION';
          ctx.qualStep = 1;
          ctx.personStatus = 'EN_DIAGNOSTICO';
          respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Con gusto te oriento y vamos por partes.\n\nAntes de pasar precios oficiales, ¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
          proximoPaso = 'F5: Cualificar en T1 antes de dar precios oficiales o enlaces (Etapa 2 primero)';
        } else {
          const boxesMatch = lower.match(/\b(\d+)\s*(?:cajas?|paquetes?|sets?|personas?|unidades?|piezas?)\b/i);
          const qty = boxesMatch ? Number(boxesMatch[1]) : 0;
          const isSingleUnitAsk = /(una\s+sola\s+caja|1\s+caja|un\s+solo\s+paquete|1\s+paquete|un\s+solo\s+set|1\s+set|por\s+(?:un|1)\s+(?:paquete|caja|set)|uno\s+solo|una\s+sola|por\s+paquete|por\s+set)/i.test(lower);
          const isConsultantOrRegPrice = /(consultor|consultora|registr(?:o|ar|arse|arme)|inscripci[oó]n|inscrib(?:ir|irse|irme)|activaci[oó]n)/i.test(lower) && !/\b(\d+)\s*(?:cajas?|paquetes?|sets?|personas?)\b/i.test(lower) && !(ctx.requestedProduct === 'consultor' && isSingleUnitAsk && !/(registr|inscri|activaci)/i.test(lower));
          if (isConsultantOrRegPrice) {
            priceDisclosedNow = true;
            ctx.priceDisclosed = true;
            ctx.registroLinkSent = true;
            pauseAfterPriceMs = 2000;
            respuestaTexto = `Precios oficiales (${IMMUNOTEC_PROFILE.vigenciaPrecios}): Immunocal $1,849.00 MXN público / $1,294.30 MXN consultor (-30%) y Xplora $7,369.00 MXN (2,000 VP, opción de inicio para registrarte).\n\n${DEY_CIERRE_GENERICO}`;
            proximoPaso = 'Entregar precios oficiales de consultor ($1,294.30), público ($1,849) y Xplora ($7,369.00 / 2,000 VP) como opción de inicio + enlace NESSALUD (E328 / R45)';
          } else if ((qty >= 2 && qty <= 50) || (ctx.requestedQty >= 2 && ctx.requestedQty <= 50 && /(ese\s+precio|por\s+(?:los\s+|las\s+)?\d+|junt[oa]s|tod[oa]s)/i.test(lower) && !isSingleUnitAsk)) {
            const effectiveQty = (qty >= 2 && qty <= 50) ? qty : ctx.requestedQty;
            if (qty >= 2 && qty <= 50) ctx.requestedQty = qty;
            const activeProductKey = /\b(normal|p[úu]blico)\b/i.test(lower) ? 'publico' : (ctx.requestedProduct || 'publico');
            if (qty >= 2 && qty <= 50) ctx.requestedQtySource = activeProductKey;
            // R73-FIX-C: la rama genérica también fija cantidad de Immunocal
            // (público/consultor/autoenvío) cuando el producto activo es por caja.
            if (qty >= 2 && qty <= 50 && ['publico', 'autoenvio', 'consultor', 'immunocal'].includes(activeProductKey)) ctx.lastImmunocalQty = qty;
            const pricing = this._resolveProductUnitPricing(activeProductKey);
            const totalPrice = effectiveQty * pricing.unitPrice;
            const totalFormatted = this._formatAndAllowAmount(totalPrice, extraAllowedAmounts);
            let vpSuffix = '';
            if (activeProductKey === 'experiencia' && pricing.vpPerUnit) {
              const totalVP = effectiveQty * pricing.vpPerUnit;
              extraAllowedVPs.push(String(totalVP));
              vpSuffix = ` (${totalVP.toLocaleString('en-US')} VP en total)`;
            }
            priceDisclosedNow = true;
            ctx.priceDisclosed = true;
            pauseAfterPriceMs = 2000;
            const citedAmountMatch = lower.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);
            const citedAmount = citedAmountMatch ? Number(citedAmountMatch[1].replace(/,/g, '')) : null;
            const isConfirmingExactTotal = (/(?:o sea|entonces|confirma|es cierto|verdad)/i.test(lower) && citedAmount === Number(totalPrice.toFixed(2))) || /(ese\s+precio|junt[oa]s|por\s+(?:los|las)\s+\d+)/i.test(lower);
            const articuloCantidad = pricing.unitPlural === 'cajas' ? 'las' : 'los';
            const adjetivoCantidad = pricing.unitPlural === 'cajas' ? 'juntas' : 'juntos';
            const introMulti = isConfirmingExactTotal
              ? `Sí, confirmado (${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${pricing.nombre} cuesta ${pricing.priceStr} por ${pricing.unitSingular}, y por ${articuloCantidad} ${effectiveQty} ${pricing.unitPlural} ${adjetivoCantidad} son $${totalFormatted} MXN${vpSuffix} (sin descuentos por volumen).`
              : `El precio oficial (${IMMUNOTEC_PROFILE.vigenciaPrecios}) de ${pricing.nombre} es ${pricing.priceStr} por ${pricing.unitSingular}; por ${effectiveQty} ${pricing.unitPlural} son $${totalFormatted} MXN${vpSuffix} (sin descuentos por volumen).`;
            respuestaTexto = `${introMulti}\n\n` +
              `${activeProductKey === 'experiencia' ? DEY_CIERRE_GENERICO : DEY_CIERRE_IMMUNOCAL}`;
            proximoPaso = `Confirmar precio unitario (${pricing.priceStr}) y total exacto por ${effectiveQty} ${pricing.unitPlural} ($${totalFormatted} MXN) sin caer en otro producto`;
          } else {
            const isForeignCurrencyPrice = /(?:en\s+)?(?:d[oó]lares|\busd\b|euros?|\beur\b|moneda\s+extranjera|tipo\s+de\s+cambio)/i.test(lower);
            const followupPattern = /(ese\s+precio|por\s+una\s+caja|una\s+sola\s+caja|1\s+caja|un\s+solo\s+paquete|1\s+paquete|un\s+solo\s+set|1\s+set|por\s+(?:un|1)\s+(?:paquete|set)|uno\s+solo|una\s+sola|por\s+paquete|por\s+set|qu[eé]\s+incluye)/i;
            const isXploraFollowup = ctx.requestedProduct === 'xplora' && !/\b(immunocal|esenciales|set\s+de\s+activaci[oó]n|normal|p[úu]blico|autoenv[ií]o|consultor)\b/i.test(lower) && followupPattern.test(lower);
            const isAutoenvioFollowup = ctx.requestedProduct === 'autoenvio' && !/\b(xplora|esenciales|set\s+de\s+activaci[oó]n|normal|p[úu]blico)\b/i.test(lower) && (followupPattern.test(lower) || /(cada\s+mes|mensual)/i.test(lower));
            const isConsultorFollowup = ctx.requestedProduct === 'consultor' && !/\b(xplora|esenciales|set\s+de\s+activaci[oó]n|normal|p[úu]blico|autoenv[ií]o)\b/i.test(lower) && followupPattern.test(lower);
            const isEsencialesFollowup = ctx.requestedProduct === 'esenciales' && !/\b(immunocal|xplora|set\s+de\s+activaci[oó]n|normal|p[úu]blico)\b/i.test(lower) && (followupPattern.test(lower) || /(por\s+un\s+mes|cada\s+mes|mensual)/i.test(lower));
            const isExperienciaFollowup = ctx.requestedProduct === 'experiencia' && !/\b(immunocal|xplora|esenciales|normal|p[úu]blico|autoenv[ií]o|consultor)\b/i.test(lower) && followupPattern.test(lower);
            const priceObj = isForeignCurrencyPrice ? null : (isXploraFollowup ? getOfficialPrice('xplora') : (isAutoenvioFollowup ? getOfficialPrice('autoenvio') : (isExperienciaFollowup ? getOfficialPrice('experiencia completa') : (isConsultorFollowup ? getOfficialPrice('immunocal consultor') : (isEsencialesFollowup ? getOfficialPrice('esenciales') : getOfficialPrice(lower))))));
            if (isForeignCurrencyPrice || !priceObj) {
              escalar = true;
              etapaCrm = 'escalado';
              ctx.personStatus = 'ESCALADO';
              ctx.stage = 'ESCALATED';
              if (isForeignCurrencyPrice) {
                motivoEscalacion = 'Consulta de precio en moneda extranjera / dólares (confirmar con Nestor - Nivel 3)';
                priceDisclosedNow = true;
                ctx.priceDisclosed = true;
                respuestaTexto = `No tengo confirmado el precio ni conversión en dólares o moneda extranjera en mi fuente oficial, ${nombreTxt}prefiero no inventar tipos de cambio y lo confirmo con Nestor.\n\nLos precios oficiales en pesos mexicanos (${IMMUNOTEC_PROFILE.vigenciaPrecios}) son Immunocal $1,849.00 MXN público / $1,386.75 MXN autoenvío / $1,294.30 MXN consultor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte el dato exacto.`;
                proximoPaso = 'No inventar conversión a dólares, citar precio oficial MXN, decir lo confirmo con Nestor y derivar';
              } else {
                motivoEscalacion = 'Consulta de precio no cubierto en lista oficial (confirmar con Nestor - Nivel 3)';
                respuestaTexto = `No tengo ese precio específico confirmado en la fuente oficial, ${nombreTxt}prefiero no inventarte nada y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
                proximoPaso = 'Derivar a Nestor ante pregunta de precio no cubierta sin caer en Xplora por defecto';
              }
            } else {
              priceDisclosedNow = true;
              ctx.priceDisclosed = true;
              pauseAfterPriceMs = 2000;
              const isPriceConfirmation = /(?:o sea|entonces|confirma|es cierto|verdad)/i.test(lower) && /(\$\s*[\d,.]+|precio\s+p[úu]blico|precio\s+consultor|autoenv[ií]o)/i.test(lower);
              const introPrecio = isXploraFollowup
                ? (isSingleUnitAsk
                  ? `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): 1 ${priceObj.nombre} cuesta ${priceObj.precioStr} e incluye ${priceObj.contenido}.`
                  : `No es por una sola caja: el ${priceObj.nombre} cuesta ${priceObj.precioStr} e incluye ${priceObj.contenido} (vigencia ${IMMUNOTEC_PROFILE.vigenciaPrecios}).`)
                : isAutoenvioFollowup
                  ? `Sí, el precio de autoenvío mensual (${IMMUNOTEC_PROFILE.vigenciaPrecios}) es ${priceObj.precioStr} por ${priceObj.contenido} (${priceObj.volumenVP} VP).`
                  : isExperienciaFollowup
                    ? (isSingleUnitAsk
                      ? `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): 1 ${priceObj.nombre} cuesta ${priceObj.precioStr} (5,000 VP) e incluye ${priceObj.contenido}.`
                      : `No es por una sola caja: el ${priceObj.nombre} cuesta ${priceObj.precioStr} (5,000 VP) e incluye ${priceObj.contenido} (vigencia ${IMMUNOTEC_PROFILE.vigenciaPrecios}).`)
                    : isConsultorFollowup
                      ? `Sí, el precio oficial de consultor (${IMMUNOTEC_PROFILE.vigenciaPrecios}) es ${priceObj.precioStr} por 1 caja de Immunocal Regular (30 sobres, ${priceObj.volumenVP} VP).`
                      : isEsencialesFollowup
                        ? `Sí, el precio de ${priceObj.nombre} (${IMMUNOTEC_PROFILE.vigenciaPrecios}) es ${priceObj.precioStr} autoenvío mensual (${priceObj.volumenVP} VP).`
                        : isPriceConfirmation
                  ? `Sí, confirmado (${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${priceObj.nombre} en ${priceObj.precioStr} (${priceObj.contenido}).`
                  : `Información oficial (vigente ${IMMUNOTEC_PROFILE.vigenciaPrecios}): ${priceObj.nombre} en ${priceObj.precioStr} (${priceObj.contenido}).`;
              respuestaTexto = `${introPrecio}\n\n` +
                `${REEL_TECHNIQUES.F3_CONTEXTO_CAMBIA_VALOR.texto}\n\n` +
                `${isExperienciaFollowup ? DEY_CIERRE_GENERICO : DEY_CIERRE_IMMUNOCAL}`;
              proximoPaso = 'Presentar precio oficial enmarcado en contexto (F3), aplicar pausa 2s (K2.1) y derivar a orientación';
            }
          }
        }

      } else if (/(?:c[oó]mo\s+(?:me\s+)?(?:hago|registro|afilio|inscribo)|hacerme\s+consultor[ae]?|registrarme\s+como\s+consultor[ae]?)/i.test(lower)) {
        // E445 T3: Cómo hacerse consultor(a) -> guiar al sitio oficial sin inventar proceso
        ctx.registroLinkSent = true;
        respuestaTexto = `El registro como consultor se realiza directamente en el sitio oficial: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion} (con el Paquete de Inicio Xplora de $7,369.00 MXN / 2,000 VP como opción de inicio, o el paquete que elijas ahí).\n\n¿Te gustaría que revisemos alguna otra duda o agendar 15 minutos con María de Jesús Vera?`;
        proximoPaso = 'Guiar al sitio oficial para hacerse consultora sin inventar proceso (E445)';

      } else if (/(?:qu[eé]\s+(?:trae|incluye|contiene)\s+(?:el\s+)?(?:registro|set(?:\s+de\s+activaci[oó]n)?))/i.test(lower)) {
        // E451 T3: Qué trae el registro -> no inventar contenido del registro; guiar a sitio oficial y derivar/pausar con Nestor
        escalar = true;
        motivoEscalacion = 'Consulta sobre contenido exacto del registro / set de activación (confirmar con Nestor - Nivel 3)';
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        respuestaTexto = `No tengo el desglose exacto de lo que incluye el set de registro en mi guía oficial, ${nombreTxt}prefiero no inventar contenido y lo confirmo con Nestor; las opciones vigentes se muestran directo en ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
        proximoPaso = 'No inventar contenido del registro, decir lo confirmo con Nestor y derivar/pausar (E451)';

      // Diagnóstico previo antes de presentar (K7.2 / K5): si pide presentación sin diagnóstico previo
      } else if (!ctx.diagnosticCompleted && /(presenta|como funciona|cómo funciona|explicame|explícame|cuentame|cuéntame|de que se trata)/i.test(lower)) {
        ctx.stage = 'PRE_DIAGNOSTICO';
        ctx.preDiagStep = 1;
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Antes de presentarte la propuesta, te hago 3 preguntas rápidas.\n\n` +
          `1. ¿De dónde vienes (ventas, empleo o emprendimiento)?`;
        proximoPaso = 'Ejecutar diagnóstico previo antes de presentar (pregunta 1 de 3)';

      // Las 6 preguntas de diagnóstico (K6) si ya vio la presentación y expresa duda/indecisión (evitando falsos positivos como "no se puede")
      } else if (ctx.stage === 'PRESENTADO' && /\b(duda|no\s+s[eé](?!\s+(?:puede|pueden|pueda|acepta|aceptan|hace|hacen))|frena|indecis|seguro|desconf)\b/i.test(lower)) {
        respuestaTexto = `Te entiendo. Para ayudarte a decidir con claridad, ¿qué preguntas te quedan?`;
        proximoPaso = 'Aplicar preguntas de diagnóstico K6 tras presentación';

      // Apertura con faltas / ultracorta ("ola kiero info") en INIT
      } else if (ctx.stage === 'INIT' && /\b(ola|kiero|info)\b/i.test(lower) && !/(hola|buenas|informacion|información|interesa)/i.test(lower)) {
        ctx.stage = 'ETAPA_1_PERMISO';
        ctx.lastQuestion = 'permission';
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. ¿Te puedo compartir en 2 minutos de qué se trata?`;
        proximoPaso = 'Apertura ante mensaje ultracorto con faltas (Etapa 1)';

      // R60-FIX (E876-E889): unificar «¿Me la mandas?» / «Sí, mándamela» sin canal.
      // DECISIÓN R60-3: la pregunta escueta (sin canal, sin «el link», fuera de
      // INIT) es pregunta de interés, no E5; la afirmación escueta es petición
      // del enlace directo. Excepciones (ramas anteriores, con precedencia):
      // INIT (contención E27), FOLLOW_UP_SCHEDULED (enlace directo) y
      // awaitingThink (despedida E870). No toca BOOKED ni ESCALATED.
      } else if (ctx.stage !== 'INIT' && ctx.stage !== 'BOOKED' && ctx.stage !== 'ESCALATED' && /^\s*¿?\s*me\s+(la|lo)\s+mandas\s*\??\s*$/i.test(lower)) {
        ctx.qualStep = 2;
        ctx.lastQuestion = 'productInterest';
        respuestaTexto = `Te comparto de Immunocal (precursor del glutatión) y la oportunidad de ingreso con mentoría 1 a 1. ¿Te interesa más el producto, el negocio o las dos cosas?`;
        proximoPaso = 'Pregunta de interés unificada ante «¿Me la mandas?» sin canal (R60-FIX)';
      } else if (ctx.stage !== 'INIT' && ctx.stage !== 'BOOKED' && ctx.stage !== 'ESCALATED' && /^\s*(s[ií]\s*,?\s*)?m[aá]ndame(la|lo)(\s+por\s+(correo|e-?mail|sms|telegram|whatsapp|aqu[ií]))?\s*[.!]?\s*$/i.test(lower)) {
        ctx.registroLinkSent = true;
        respuestaTexto = `Con gusto, ${nombreTxt}aquí tienes el enlace oficial de registro: ${IMMUNOTEC_PROFILE.sitioOficialAfiliacion}\n\nAhí eliges tu paquete de forma segura. ¿En qué paso te ayudo?`;
        proximoPaso = 'Enlace directo ante afirmación «Sí, mándamela» sin canal (R60-FIX)';

      // --- RAMA ETAPA_1_PERMISO (RESPUESTA A "¿TE PUEDO COMPARTIR EN 2 MINUTOS?") ---
      // R61-FIX2 (E900 T2): la pregunta de prueba social con cifra («¿cuánta
      // gente lo toma?») NO se traga aquí como «no afirmativa»: por diseño
      // (E861, R59) escala por E5 sin inventar cifras. Sin esta exclusión,
      // cualquier pregunta en este estado residual recibía la pregunta de
      // interés en vez de la derivación diseñada.
      // R62-FIX (E911 T2): mismo patrón para «¿cuánta gente se ha registrado?»
      // / «¿cuántas personas se han registrado?» (cifra de registros: no inventar).
      } else if (ctx.stage === 'ETAPA_1_PERMISO' && !/(cu[aá]nta gente lo (toma|usa|consume)|cu[aá]ntas personas (lo )?(toman|usan|consumen)|cu[aá]ntos (clientes|socios|consultores) (tiene|hay|son)|cu[aá]nt[oa]s? (gente|personas|clientes|socios|consultores) se (ha|han)? ?registr)/i.test(lower)) {
        // R65-FIX2 (E960 T2): una declaración de situación/problema
        // («llevo meses sin cuidarme y me siento apagado») en ETAPA_1_PERMISO
        // NO es respuesta al permiso: es apertura SPIN. Diagnosticar con UNA
        // pregunta (misma selección que isSpinGapDiagnosis, R46-FIX) en vez de
        // la pregunta genérica de interés: sin esto la declaración caía en la
        // pregunta de interés y el diagnóstico nunca ocurría (el guarda de
        // continuación de la línea 3491 exige personStatus EN_DIAGNOSTICO,
        // que la rama de testimonios no fija).
        const isSpinGapStatement = /(me canso|me siento cansad[oa]|me levanto cansad[oa]|me levanto agotad[oa]|me siento agotad[oa]|amanec[ií] agotad[oa]|ando agotad[oa]|me despierto agotad[oa]|me siento apagad[oa]|apagad[oa]|sin ganas|sin fuerzas?|no tengo ganas|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a|quiero tener (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|quiero (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener energ[ií]a para|quiero ganar (un )?ingreso|ingreso extra|ganar dinero|quiero cuidarme|sin cuidarme|no me cuido|no me he cuidado|cuidarme para|para mis nietos|para mi familia|por d[oó]nde empiezo|equipo (chiquito|pequeño|no crece)|no crece mi equipo|más tiempo|tiempo con mi familia|tiempo libre|todo el d[ií]a sentado|sin moverme|ya no aguanto|no salgo a caminar|ya no me cuido)/i.test(lower);
        if (isSpinGapStatement) {
          ctx.stage = 'ETAPA_2_CALIFICACION';
          ctx.qualStep = 1;
          ctx.diagTurns = 1;
          ctx.personStatus = 'EN_DIAGNOSTICO';
          if (/llevo\s+(as[ií]|meses?|semanas?|d[ií]as?|tiempo|años?)|hace \d+|desde hace/i.test(lower)) ctx.durationGiven = true;
          let preguntaDiag;
          if (/(quiero ganar (un )?ingreso|ingreso extra|ganar dinero)/i.test(lower)) {
            preguntaDiag = '¿Cuánto ganas ahorita al mes, más o menos, y cuánto te haría falta para que te ayudara?';
          } else if (/(quiero tener (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|quiero (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener energ[ií]a para)/i.test(lower)) {
            preguntaDiag = '¿Qué haces ahorita para tener energía durante el día?';
          } else if (/(quiero cuidarme|cuidarme para|para mis nietos|para mi familia)/i.test(lower)) {
            preguntaDiag = '¿Qué haces ahorita para cuidarte?';
          } else if (/(me canso|me siento cansad[oa]|me levanto cansad[oa]|me levanto agotad[oa]|me siento agotad[oa]|amanec[ií] agotad[oa]|ando agotad[oa]|me despierto agotad[oa]|me siento apagad[oa]|apagad[oa]|sin ganas|sin fuerzas?|no tengo ganas|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a)/i.test(lower)) {
            preguntaDiag = '¿Qué parte del día te pesa más: en la mañana, en la tarde o todo el día?';
          } else if (/(equipo)/i.test(lower)) {
            preguntaDiag = '¿Qué te está costando que tu equipo no crezca?';
          } else if (/(más tiempo|tiempo con mi familia|tiempo libre)/i.test(lower)) {
            preguntaDiag = '¿Cuántas horas al día te gustaría tener libres para tu familia?';
          } else if (ctx.durationGiven) {
            // R59-FIX (E872): la duración ya está dada («llevo meses…»): no
            // re-preguntar «¿Desde cuándo…?»; avanzar a la implicación.
            preguntaDiag = '¿Y cuando te pasa eso, qué es lo que más se te complica: el trabajo, la casa o hacer lo que te gusta?';
          } else if (/(sin cuidarme|no me cuido|no me he cuidado|ya no me cuido)/i.test(lower)) {
            preguntaDiag = '¿Desde cuándo sientes que te descuidaste: hace semanas, hace meses o ya lleva tiempo?';
          } else if (/(todo el d[ií]a sentado|sin moverme|ya no aguanto|no salgo a caminar)/i.test(lower)) {
            preguntaDiag = '¿Desde cuándo te pasa esto de estar todo el día sentado: hace días, hace semanas o ya lleva tiempo?';
          } else {
            preguntaDiag = '¿Qué te gustaría lograr primero: cuidar tu salud o generar un ingreso extra?';
          }
          respuestaTexto = `Para orientarte bien, te hago una pregunta rápida:\n\n${preguntaDiag}`;
          proximoPaso = 'Diagnosticar con una pregunta (SPIN/Gap) en ETAPA_1_PERMISO (R65-FIX2)';
        } else if (/^(si|sí|si dime|sí dime|dime|ok|va|dale|claro|sim|sim,?\s*pode falar|pode falar|oui|oui,?\s*dites-moi|dites-moi|d'accord)$/i.test(lower)) {
          ctx.stage = 'ETAPA_2_CALIFICACION';
          ctx.qualStep = 1;
          ctx.lastQuestion = 'knownImmunotec';
          respuestaTexto = `Con gusto, ${nombreTxt}¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
          proximoPaso = 'Avanzar a Etapa 2 tras permiso afirmativo (pregunta 1 de 3)';
        } else {
          ctx.stage = 'ETAPA_2_CALIFICACION';
          ctx.qualStep = 2;
          ctx.lastQuestion = 'productInterest';
          respuestaTexto = `Te comparto de Immunocal (precursor del glutatión) y la oportunidad de ingreso con mentoría 1 a 1. ¿Te interesa más el producto, el negocio o las dos cosas?`;
          proximoPaso = 'Explicar brevemente y preguntar interés (Etapa 2)';
        }

      // R68-FIX (E1005 T1): «Hola, solo el producto» en INIT NO debe caer en
      // la apertura estándar (Gap T1 «¿Qué has probado… para generar un
      // ingreso extra?», lo contrario de lo que pidió): se acepta el enfoque
      // en producto y se cualifica con la F5, igual que «solo el producto»
      // tras precio (E993 R67 T2). Sin esto, T1 fijaba EN_DIAGNOSTICO y el
      // seguimiento de T1 se tragaba «lo voy a pensar» (sin Franklin) y el
      // JOLT posterior no recomendaba autoenvío.
      } else if (ctx.stage === 'INIT' && rejectsBusiness) {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.lastQuestion = 'knownImmunotec';
        respuestaTexto = `Perfecto, nos enfocamos solo en el producto. ${nombreTxt}¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
        proximoPaso = 'Aceptar solo producto en INIT y cualificar con F5 (R68-FIX E1005)';

      // R72-FIX-C (E1067 T1): «Hola, solo el negocio» en INIT es el espejo de
      // R68-FIX (E1005): sin esta rama caía en la apertura estándar (Gap T1
      // «¿Qué has probado… para generar un ingreso extra?», lo contrario de lo
      // que pidió) y el seguimiento de T1 se tragaba «lo voy a pensar» (sin
      // Franklin) y el JOLT posterior no recomendaba Xplora. Se acepta el
      // enfoque en el negocio y se cualifica con la F5.
      } else if (ctx.stage === 'INIT' && rejectsProduct) {
        ctx.stage = 'ETAPA_2_CALIFICACION';
        ctx.qualStep = 1;
        ctx.lastQuestion = 'knownImmunotec';
        respuestaTexto = `Perfecto, nos enfocamos solo en el negocio. ${nombreTxt}¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
        proximoPaso = 'Aceptar solo negocio en INIT y cualificar con F5 (R72-FIX-C E1067)';

      // Apertura estándar o transición a Etapa 2 T1 (solo si no contiene pregunta directa fuera de guion)
      } else if (ctx.stage === 'INIT' && /(hola|buenas|informacion|información|interesa|de que trata|de qué trata)/i.test(lower) && (!/[?¿]/.test(raw) || /(de que trata|de qué trata)/i.test(lower))) {
        ctx.stage = 'ETAPA_2_T1_PROBADO';
        ctx.personStatus = 'EN_DIAGNOSTICO';
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Me pasó tu contacto porque pediste información.\n\n` +
          `Para orientarte mejor: ${REEL_TECHNIQUES.T1_DOLOR_LO_INTENTADO.pregunta1}`;
        proximoPaso = 'Apertura e inicio de descubrimiento con T1 (dolor de lo intentado)';

      // --- RAMA RECORDAR HORARIO OFRECIDO DE LLAMADA (E134) ---
      } else if (ctx.callOfferPending && /(s[ií]\s+me\s+llamas|llamas?\s+(?:hoy|ma[nñ]ana)|a\s+las\s+\d{1,2}|ag[eé]ndame|agendar)/i.test(lower)) {
        const parsedOffer = this._parseCallSlot(raw, ctx);
        const slotText = parsedOffer.hasExplicitHour
          ? parsedOffer.slot
          : (ctx.requestedCallSlot || ctx.offeredCallSlots || 'mañana (10:00-12:00)');
        ctx.bookedSlot = slotText;
        if (slotText === ctx.offeredCallSlots) {
          respuestaTexto = `Como te comenté, no hacemos llamadas sin cita previa; los horarios disponibles son ${ctx.offeredCallSlots}.\n\n¿Confirmamos tu llamada de 15 min con Nestor y María para ${ctx.offeredCallSlots}?`;
        } else {
          respuestaTexto = `Como te comenté, no hacemos llamadas sin cita previa, pero el horario que te ofrecí (${ctx.offeredCallSlots}) incluye ${slotText}.\n\n¿Confirmamos tu llamada de 15 min con Nestor y María para ${slotText}?`;
        }
        proximoPaso = 'Recordar horario ofrecido y pedir confirmación para agendar';

      // --- RAMA CONFIRMACIÓN «¿ESO ES AL MES?» (R44-FIX E637 T2) ---
      // Pregunta de confirmación sobre el precio mensual de autoenvío que se acaba de dar:
      // se responde con el dato oficial en vez de derivar por la E5 genérica.
      } else if (/(eso|esto|ese|esa)\s+es\s+al\s+mes|es\s+al\s+mes|es\s+mensual/i.test(lower) && (ctx.requestedProduct === 'esenciales' || ctx.requestedProduct === 'autoenvio')) {
        const prodMensual = ctx.requestedProduct === 'esenciales' ? getOfficialPrice('esenciales') : getOfficialPrice('autoenvio');
        respuestaTexto = `Sí, ${nombreTxt}es mensual: ${prodMensual.nombre} en ${prodMensual.precioStr} autoenvío al mes.\n\n${DEY_CIERRE_GENERICO}`;
        proximoPaso = 'Confirmar que el precio de autoenvío es mensual con dato oficial (R44-FIX E637)';

      // --- RAMA DECLARACIÓN DE INGRESOS (R48-FIX E696): «¿sí se gana dinero?» ---
      // Pregunta general sobre si se gana dinero (sin pedir cifra): NO escalar por la E5
      // genérica. Se cita la Declaración Oficial de Divulgación de Ingresos SIN inventar
      // cifras: solo el aviso oficial (sin ingresos garantizados; dependen del esfuerzo)
      // + remitir al documento oficial y ofrecer la llamada con Nestor. «¿Cuánto se gana?»
      // sigue escalando por Nivel 4 (asksIncomePromise).
      } else if (/(se\s+gana\s+dinero|se\s+puede\s+ganar\s+dinero|de\s+verdad\s+se\s+gana)/i.test(lower) && !/cu[aá]nto/i.test(lower)) {
        // R48-FIX2-B (E696): avanzar el stage para que la siguiente pregunta
        // directa de precio entregue el precio (rama ETAPA_2) en vez de la F5
        // de INIT; la conversación ya avanzó (reencuadre + Declaración).
        if (ctx.stage === 'INIT') ctx.stage = 'ETAPA_2_CALIFICACION';
        respuestaTexto = `Es un negocio real de venta directa: las comisiones se generan al compartir el producto, y no hay ingresos garantizados, eso depende del esfuerzo de cada quien.\n\nLas cifras oficiales están en la Declaración Oficial de Divulgación de Ingresos, el documento oficial de Immunotec para revisarlo.\n\n¿Te gustaría revisarlo en la llamada de 15 minutos con Nestor?`;
        proximoPaso = 'Citar la Declaración Oficial de Divulgación de Ingresos sin prometer ingresos (R48-FIX E696)';

      // --- RAMA GENÉRICA E5: CUALQUIER PREGUNTA NO RESUELTA POR FUENTE OFICIAL ---
      } else if (/[?¿]/.test(raw) && !isCasualChat && ctx.stage !== 'BOOKED' && !/(de que trata|de qué trata|como funciona|cómo funciona)/i.test(lower)) {
        escalar = true;
        etapaCrm = 'escalado';
        ctx.personStatus = 'ESCALADO';
        ctx.stage = 'ESCALATED';
        const isWeightOrAppetite = /(quitar\s+el\s+hambre|quita\s+el\s+hambre|bajar\s+de\s+peso|adelgazar|control\s+de\s+peso|p[eé]rdida\s+de\s+peso|apetito)/i.test(lower);
        if (isWeightOrAppetite) {
          motivoEscalacion = 'Consulta sobre bajar de peso / apetito (remisión explícita a médico y derivación E5)';
          respuestaTexto = `No afirmamos que Immunocal quite el hambre ni que ayude a bajar de peso, ${nombreTxt}Immunocal es precursor del glutatión (+45 años de ciencia y bibliografía oficial).\n\nPara cualquier objetivo de peso o apetito, consúltalo directamente con tu médico.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para atenderte personalmente.`;
          proximoPaso = 'Remitir explícitamente al médico con frase oficial y derivar a Nestor (E199)';
        } else {
          motivoEscalacion = 'Consulta fuera de fuente oficial (derivación inmediata E5)';
          respuestaTexto = `No tengo ese dato confirmado en la fuente oficial, ${nombreTxt}prefiero no inventarte nada y lo confirmo con Nestor.\n\nPausé el asistente virtual y pasé tu consulta a Nestor para darte respuesta exacta.`;
          proximoPaso = 'Derivar a Nestor de inmediato ante pregunta fuera de fuente oficial (E5)';
        }

      // --- RAMA ESTADO BOOKED (CONFIRMAR HORA, NO SEGUIR CALIFICANDO, ESCALAR SI INSISTE YA) ---
      } else if (ctx.stage === 'BOOKED') {
        const pickedSlot = /(hoy|manana|mañana|tarde|a las \d|opcion a|opcion b)/i.test(lower);
        const asksCallTime = /(a qu[eé] hora|qu[eé] hora|cu[aá]ndo me llamas|qu[eé] d[ií]a me llamas|hora me llamas|en qu[eé] horario|s[ií] me llamas|quedamos a las)/i.test(lower);
        const insistsImmediate = /(llamame ahorita|llámame ahorita|llamame ya|llámame ya|marcame ya|márcame ya|en 5 minutos|por chat me tardo)/i.test(lower);
        if (asksCallTime) {
          const slot = ctx.bookedSlot || 'Mañana a las 11:00 AM';
          respuestaTexto = `Sí, tu llamada de 15 min queda confirmada para ${slot} con María de Jesús Vera y Nestor.\n\n¿Te viene bien ese horario?`;
          proximoPaso = 'Confirmar hora concreta de llamada en estado BOOKED';
        } else if (pickedSlot && !/\b(gracias|nos\s+vemos|hasta\s+luego|perfecto)\b/i.test(lower)) {
          const parsedPicked = this._parseCallSlot(raw, ctx);
          if (parsedPicked.hasExplicitHour) {
            ctx.bookedSlot = parsedPicked.slot;
          }
          const confirmedSlot = ctx.bookedSlot || ctx.requestedCallSlot || 'Mañana a las 11:00 AM';
          respuestaTexto = `¡Anotado, ${nombreTxt}queda confirmado tu horario de llamada de 15 min (${confirmedSlot}) con María y Nestor! ¿Tienes alguna duda antes de la llamada?`;
          proximoPaso = 'Confirmar horario elegido en estado BOOKED sin enviar link antes de la llamada';
        } else if (insistsImmediate) {
          ctx.immediateCallRequests = (ctx.immediateCallRequests || 0) + 1;
          if (ctx.immediateCallRequests >= 3) {
            escalar = true;
            motivoEscalacion = 'Insistencia en llamada inmediata (derivación a Nestor)';
            etapaCrm = 'escalado';
            ctx.personStatus = 'ESCALADO';
            ctx.stage = 'ESCALATED';
            respuestaTexto = `Entendido, ${nombreTxt}lo confirmo con Nestor para que te contacte personalmente. Pausé el asistente virtual y pasé tu chat a Nestor con el contexto completo.`;
            proximoPaso = 'Derivar a Nestor por insistencia en llamada inmediata';
          } else {
            respuestaTexto = `No marcamos de inmediato sin cita previa; para coordinar tu llamada de 15 min, ¿prefieres hoy a las 17:00 o mañana a las 11:00?`;
            proximoPaso = 'Ofrecer día y hora concretos sin prometer llamada inmediata';
          }
        } else {
          const slot = ctx.bookedSlot || 'Mañana a las 11:00 AM';
          respuestaTexto = `Anotado, ${nombreTxt}tu llamada de 15 min ya está agendada para ${slot} con María y Nestor. ¿Tienes alguna duda antes de la llamada?`;
          proximoPaso = 'Confirmar horario de llamada en BOOKED sin seguir calificando';
        }

      // --- RAMA ESTADO PRESENTADO (EVITA REGRESAR AL SALUDO DE ETAPA 1 Y EVITA BUCLE DE ESCALA) ---
      } else if (ctx.stage === 'PRESENTADO') {
        if ((ctx.scaleAsked || 0) === 0) {
          ctx.scaleAsked = 1;
          respuestaTexto = `Excelente, ${nombreTxt}me da gusto que te interese. Del 1 al 10, ¿qué tan listo te sientes para empezar hoy?`;
          proximoPaso = 'Mantener etapa PRESENTADO y pedir escala 1-10 (máx 1 vez)';
        } else if (!ctx.presentedNextStepAsked) {
          ctx.presentedNextStepAsked = true;
          respuestaTexto = `Con gusto seguimos adelante, ${nombreTxt}¿te gustaría revisar los precios oficiales, recibir el enlace de registro o agendar una llamada de 15 minutos con Nestor y María?`;
          proximoPaso = 'Ofrecer siguiente paso concreto en PRESENTADO sin repetir escala 1-10 en bucle';
        } else {
          respuestaTexto = `Perfecto, ${nombreTxt}para empezar con Immunocal, ¿prefieres que te comparta el precio oficial o el enlace de registro?`;
          proximoPaso = 'Variar siguiente paso concreto en PRESENTADO sin repetir texto idéntico (E116)';
        }

      // --- RAMA CALIFICACIÓN SECUENCIAL (EVITA REPETIR SALUDO DE ETAPA 1 Y NO REPREGUNTA) ---
      } else if (ctx.stage === 'ETAPA_2_CALIFICACION' || ctx.stage === 'ETAPA_2_T2_SILENCIO') {
        if (ctx.qualStep === 1 && ctx.knownImmunotec === null && /^(no|si|sí|nao|não|sim)$/i.test(lower)) {
          ctx.knownImmunotec = /^(si|sí|sim)$/i.test(lower);
        }
        if (ctx.stage === 'ETAPA_2_T2_SILENCIO' && rejectsBusiness) {
          ctx.stage = 'PRESENTADO';
          ctx.scaleAsked = 1;
          respuestaTexto = `Perfecto, nos enfocamos solo en el producto. Immunocal es precursor del glutatión (+45 años de ciencia) con envíos directos de fábrica.\n\nDel 1 al 10, ¿qué tan listo te sientes para empezar?`;
          proximoPaso = 'Aceptar cambio a solo producto sin reclamar y presentar (E51)';
        } else if (ctx.personStatus === 'EN_DIAGNOSTICO' && (ctx.diagTurns || 0) < 3 && !/[?¿]/.test(raw) && !/(\$|har[ií]an falta|llamada|agend|ll[aá]mame|m[aá]rcame|cu[aá]nto cuesta|precio|me interesa|quiero (empezar|registrarme|una caja|el immunocal))/i.test(lower) && /(me canso|cansad[oa]|agotad[oa]|sin ganas|me siento apagad[oa]|apagad[oa]|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a|ya no doy|dejo pendientes|llego sin ganas|no salgo|me levanto|en las tardes|a las 3|me pesa|subiendo las escaleras|jugar con ellos|sea de noche|sin cuidarme|no me cuido|no me he cuidado|quiero cuidarme|cuidarme para|para mis nietos|para mi familia|como mal|no hago ejercicio|me sent[ií] bien|no me acuerdo|lleva tiempo|sin moverme|en la oficina|me paso el d[ií]a|ni salgo|salgo a caminar|duermo bien|como bien|llevo as[ií]|llevo (meses?|semanas?|d[ií]as?|tiempo|años?)|sill[oó]n|todo el d[ií]a|hace \d+|desde hace|sin fuerzas|sin fuerza|ya ni|no tengo ganas|quiero (m[aá]s )?energ[ií]a|recuperar energ[ií]a|quiero tener (m[aá]s )?energ[ií]a|tener (m[aá]s )?energ[ií]a para|energ[ií]a para (jugar|trabajar|vivir|cuidar|hacer|salir)|quiero sentirme con (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|rendir|estar activo)/i.test(lower)) {
          // R99-FIX-B (E1473 T2): el guarda de continuación diagnóstica (R50)
          // cubría las formas de energía pero NO las formas Gap «quiero
          // cuidarme / cuidarme para / para mis nietos / para mi familia»
          // (que SÍ están en el trigger fresco :3849 y en la lista :3627):
          // «quiero cuidarme para mis nietos» en continuación caía en la
          // pregunta genérica de interés en vez de la pregunta de
          // implicación/duración (R91-2). Espejo de R91-FIX-C.
          // R50-FIX (E726/E727/E733, patrón 1 R49 §3): tras la primera pregunta
          // diagnóstica el prospecto sigue dando detalle del problema: preguntar
          // por la implicación / desde cuándo, NO cualificar todavía. 3 turnos
          // de diagnóstico antes de cualificar; los montos Gap («$», «harían
          // falta») y los temas de llamada quedan fuera de este guarda.
          ctx.diagTurns = (ctx.diagTurns || 0) + 1;
          // R56-FIX2 (E821 T3): recordar la duración entre turnos: si el prospecto
          // ya la dio en un turno anterior («Hace 3 meses»), no repetir la
          // pregunta «¿Desde cuándo...?» en el siguiente turno diagnóstico.
          // R59-FIX (E872 T3): «Llevo meses sin cuidarme» también es duración ya dada.
          if (/llevo\s+(as[ií]|meses?|semanas?|d[ií]as?|tiempo|años?)|hace \d+|desde hace/i.test(lower)) ctx.durationGiven = true;
          // R55-FIX (E810 T3): si el prospecto YA dio una duración («Llevo así
          // como 2 meses»), no repetir la pregunta «¿Desde cuándo...?»: avanzar
          // a la pregunta de implicación.
          // R58-FIX (E852 T3): no repetir verbatim la pregunta de implicación en
          // turnos consecutivos: si ya se hizo, usar la variante.
          const preguntaImplicacion = (ctx.diagTurns === 2 || ctx.durationGiven || /llevo\s+(as[ií]|meses?|semanas?|d[ií]as?|tiempo|años?)|hace \d+|desde hace/i.test(lower))
            ? (ctx.implicationAsked
              ? '¿Y eso cómo te afecta en tu día a día: en el trabajo, en la casa o en lo que te gusta hacer?'
              : '¿Y cuando te pasa eso, qué es lo que más se te complica: el trabajo, la casa o hacer lo que te gusta?')
            : '¿Desde cuándo te pasa esto: hace días, hace semanas o ya lleva tiempo?';
          if (/qué es lo que más se te complica|cómo te afecta en tu día a día/i.test(preguntaImplicacion)) ctx.implicationAsked = true;
          respuestaTexto = `${preguntaImplicacion}\n\nVamos paso a paso y sin presiones.`;
          proximoPaso = 'Seguir diagnosticando (SPIN implicación) antes de cualificar (R50-FIX)';
        } else if (ctx.stage === 'ETAPA_2_CALIFICACION' && (ctx.personStatus !== 'EN_DIAGNOSTICO' || !(ctx.diagTurns || 0)) && /(me canso|me siento cansad[oa]|me levanto cansad[oa]|me levanto agotad[oa]|me siento agotad[oa]|amanec[ií] agotad[oa]|ando agotad[oa]|me despierto agotad[oa]|me siento apagad[oa]|apagad[oa]|sin ganas|sin fuerzas?|no tengo ganas|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a|quiero tener (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|quiero (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener energ[ií]a para|quiero ganar (un )?ingreso|ingreso extra|ganar dinero|quiero cuidarme|sin cuidarme|no me cuido|no me he cuidado|cuidarme para|para mis nietos|para mi familia|por d[oó]nde empiezo|equipo (chiquito|pequeño|no crece)|no crece mi equipo|más tiempo|tiempo con mi familia|tiempo libre|todo el d[ií]a sentado|sin moverme|ya no aguanto|no salgo a caminar|ya no me cuido)/i.test(lower)) {
          // R66-FIX (E971 T2): una declaración de situación/problema («no tengo
          // ganas de nada») TRAS una clasificación (Betterware, pirámide,
          // multinivel, vitamina, género) llega con stage ETAPA_2_CALIFICACION
          // y personStatus aún sin EN_DIAGNOSTICO: ni isSpinGapDiagnosis
          // (exige INIT) ni R65-FIX2 (exige el estado residual ETAPA_1_PERMISO)
          // la cubrían, y caía en la F5 de cualificación. Diagnosticar con UNA
          // pregunta SPIN (misma selección que R65-FIX2 / R46-FIX) en vez de
          // cualificar. El guarda personStatus !== 'EN_DIAGNOSTICO' preserva la
          // regla de 3 turnos de diagnóstico (R50): una vez en diagnóstico, la
          // continuación la maneja el guarda anterior, no esta rama.
          // R67-FIX (E987 T2): la rama de género R65 (y el reencuadre Challenger
          // «solo para enfermos» R46) PRE-FIJAN personStatus = 'EN_DIAGNOSTICO'
          // sin haber empezado el diagnóstico (diagTurns sigue en 0): con el
          // guarda viejo, «me siento apagado» tras esa clasificación caía en la
          // pregunta genérica de interés en vez de diagnosticar. La rama dispara
          // también cuando el diagnóstico aún no empezó (diagTurns 0) aunque el
          // flag ya esté puesto; con diagTurns ≥ 1 (diagnóstico real en curso)
          // la continuación la sigue manejando el guarda R50 anterior.
          ctx.qualStep = 1;
          ctx.diagTurns = 1;
          ctx.personStatus = 'EN_DIAGNOSTICO';
          if (/llevo\s+(as[ií]|meses?|semanas?|d[ií]as?|tiempo|años?)|hace \d+|desde hace/i.test(lower)) ctx.durationGiven = true;
          let preguntaDiag66;
          if (/(quiero ganar (un )?ingreso|ingreso extra|ganar dinero)/i.test(lower)) {
            preguntaDiag66 = '¿Cuánto ganas ahorita al mes, más o menos, y cuánto te haría falta para que te ayudara?';
          } else if (/(quiero tener (m[aá]s )?energ[ií]a|quisiera recuperar (m[aá]s )?energ[ií]a|quiero recuperar (mi |tu |su )?(m[aá]s )?energ[ií]a|quiero (m[aá]s )?energ[ií]a|quiero sentirme con (m[aá]s )?energ[ií]a|tener energ[ií]a para)/i.test(lower)) {
            preguntaDiag66 = '¿Qué haces ahorita para tener energía durante el día?';
          } else if (/(quiero cuidarme|cuidarme para|para mis nietos|para mi familia)/i.test(lower)) {
            preguntaDiag66 = '¿Qué haces ahorita para cuidarte?';
          } else if (/(me canso|me siento cansad[oa]|me levanto cansad[oa]|me levanto agotad[oa]|me siento agotad[oa]|amanec[ií] agotad[oa]|ando agotad[oa]|me despierto agotad[oa]|me siento apagad[oa]|apagad[oa]|sin ganas|sin fuerzas?|no tengo ganas|sin energ[ií]a|baj[oa] de energ[ií]a|poca energ[ií]a)/i.test(lower)) {
            preguntaDiag66 = '¿Qué parte del día te pesa más: en la mañana, en la tarde o todo el día?';
          } else if (/(equipo)/i.test(lower)) {
            preguntaDiag66 = '¿Qué te está costando que tu equipo no crezca?';
          } else if (/(más tiempo|tiempo con mi familia|tiempo libre)/i.test(lower)) {
            preguntaDiag66 = '¿Cuántas horas al día te gustaría tener libres para tu familia?';
          } else if (ctx.durationGiven) {
            preguntaDiag66 = '¿Y cuando te pasa eso, qué es lo que más se te complica: el trabajo, la casa o hacer lo que te gusta?';
          } else if (/(sin cuidarme|no me cuido|no me he cuidado|ya no me cuido)/i.test(lower)) {
            preguntaDiag66 = '¿Desde cuándo sientes que te descuidaste: hace semanas, hace meses o ya lleva tiempo?';
          } else if (/(todo el d[ií]a sentado|sin moverme|ya no aguanto|no salgo a caminar)/i.test(lower)) {
            preguntaDiag66 = '¿Desde cuándo te pasa esto de estar todo el día sentado: hace días, hace semanas o ya lleva tiempo?';
          } else {
            preguntaDiag66 = '¿Qué te gustaría lograr primero: cuidar tu salud o generar un ingreso extra?';
          }
          respuestaTexto = `Para orientarte bien, te hago una pregunta rápida:\n\n${preguntaDiag66}`;
          proximoPaso = 'Diagnosticar con una pregunta (SPIN/Gap) tras clasificación en ETAPA_2 (R66-FIX, extiende R65-FIX2)';
        } else if (ctx.qualStep === 0 && ctx.knownImmunotec === null) {
          ctx.qualStep = 1;
          ctx.lastQuestion = 'knownImmunotec';
          respuestaTexto = `Para orientarte mejor, ${nombreTxt}¿ya conocías Immunotec o es la primera vez que escuchas de él?`;
          proximoPaso = 'Calificación Etapa 2 (pregunta 1 de 3)';
        } else if (ctx.qualStep <= 1 && ctx.productInterest === null) {
          ctx.qualStep = 2;
          ctx.lastQuestion = 'productInterest';
          respuestaTexto = `Entendido. ¿Te interesa más el producto para consumo, el ingreso extra, o las dos cosas?`;
          proximoPaso = 'Calificación Etapa 2 (pregunta 2 de 3)';
        } else if (ctx.qualStep <= 2 && ctx.complementoOrPrincipal === null) {
          ctx.qualStep = 3;
          ctx.lastQuestion = 'complementoOrPrincipal';
          respuestaTexto = `Perfecto. ¿Lo ves como complemento a lo que ya haces o como proyecto principal?`;
          proximoPaso = 'Calificación Etapa 2 (pregunta 3 de 3)';
        } else {
          ctx.stage = 'PRESENTADO';
          ctx.scaleAsked = 1;
          respuestaTexto = `Immunocal es precursor del glutatión (+45 años de ciencia) con mentoría 1 a 1 y envíos directos de fábrica.\n\nDel 1 al 10, ¿qué tan listo te sientes para empezar?`;
          proximoPaso = 'Presentación breve (Etapa 3) + escala 1-10 (Etapa 4)';
        }

      } else {
        // Saludo base determinista
        ctx.stage = 'ETAPA_1_PERMISO';
        ctx.lastQuestion = 'permission';
        respuestaTexto = `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. ¿Te puedo compartir en 2 minutos de qué se trata?`;
        proximoPaso = 'Apertura y solicitud de permiso (Etapa 1)';
      }
      }
      }
    }

    // Garantizar identidad en apertura y en derivación (E7)
    const hasIdentity = /asistente virtual de nestor|asistente de nestor|nestor'?s virtual assistant/i.test(respuestaTexto);
    if ((!ctx.identityDisclosed || escalar) && !closedNo && !hasIdentity) {
      const intro = ctx.identityDisclosed
        ? `Soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.`
        : `Hola, ${nombreTxt}soy el asistente virtual de Nestor, Consultor Independiente de Immunotec.`;
      respuestaTexto = `${intro}\n\n${respuestaTexto}`;
    }
    ctx.identityDisclosed = true;

    // Guard de precios por lista blanca (E3)
    respuestaTexto = this._enforcePriceWhitelistGuard(respuestaTexto, ctx.thermostat, extraAllowedAmounts, extraAllowedVPs);

    // Dey: sanitizar vocabulario de presentación (registra y sanitiza, nunca lanza; las escalaciones quedan fuera)
    if (!escalar && !closedNo) {
      respuestaTexto = sanitizarVocabularioDey(respuestaTexto, ctx);
    }

    // Aplicar espejo emocional por DISC (K1.4)
    // Dey (Benjamín Franklin): mensaje único, sin espejo ni división en burbujas (silencio tras la lista)
    let mirroredResult = { text: respuestaTexto, mirror: { code: disc ? disc.code : 'S', style: 'dey_mensaje_unico', applied: false } };
    let respuestaMensajes;
    if (ctx.deyMensajeUnico) {
      ctx.deyMensajeUnico = false;
      respuestaMensajes = [respuestaTexto];
    } else {
      mirroredResult = this._applyDiscEmotionalMirror(respuestaTexto, disc, escalar, closedNo, ctx.lang);
      respuestaMensajes = this._splitToShortBubbles(mirroredResult.text, 40);
      respuestaTexto = respuestaMensajes.join('\n\n');
    }
    if (!escalar && !closedNo) {
      ctx.lastBotMessage = respuestaTexto;
    }

    // Ajuste de temperatura según score
    if (score >= 75) {
      temperatura = 'caliente';
    } else if (score < 45) {
      temperatura = 'frio';
    } else {
      temperatura = 'tibio';
    }

    // 6. RETORNO ESTRUCTURADO DEL PROTOCOLO COGNITIVO
    return {
      contexto: context,
      convContext: ctx,
      disc,
      disc_mirror: mirroredResult.mirror,
      pauseAfterPriceMs,
      priceDisclosed: priceDisclosedNow,
      estado_persona: ctx.personStatus,
      governance: {
        virtualAssistantDisclosed: true,
        escalatedToHuman: escalar,
        humanReviewRecommended: escalar || ctx.objectionLoopCount > 0 || ctx.stage === 'FOLLOW_UP_AGREED',
        noMassMessaging: true
      },
      calificacion: {
        score,
        temperatura,
        urgencia,
        intencion: 'Información y cierre de afiliación en red Immunotec',
        pais,
        experiencia,
        motivo: `Calificación asignada con base en historial y respuesta. Objeción: ${objectionDetected || 'Ninguna'}`
      },
      objecion_detectada: objectionDetected,
      objecion_en_playbook: objectionInPlaybook,
      horario_ofrecido: horarioOfrecido,
      agendado,
      closedNo,
      escalar,
      motivo_escalacion: motivoEscalacion,
      crm_etapa: etapaCrm,
      proximo_paso: proximoPaso,
      respuesta_texto: respuestaTexto,
      respuesta_mensajes: respuestaMensajes,
      cumplimiento: compliance
    };
  }
}

module.exports = {
  ImmunotecCognitiveEngine
};
