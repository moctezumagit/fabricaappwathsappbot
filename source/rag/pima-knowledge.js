/**
 * source/rag/pima-knowledge.js
 * Base de Conocimiento RAG y Catálogo Real: Centro de Diagnóstico Automotriz PIMA
 * 
 * Regla de Oro: NO INVENTAR PRECIOS NI SERVICIOS.
 * Datos extraídos estrictamente de specs/investigacion/02-taller-mecanico-pima.md
 * Todo precio o parámetro no confirmado por el dueño se marca como PENDIENTE_DATO_DUEÑO.
 */

const PIMA_PROFILE = {
  tenant_id: 'tenant_taller_pima',
  business_name: 'Centro de Diagnóstico Automotriz PIMA',
  specialty: 'Taller Mecánico Especializado, Diagnóstico Computarizado, Afinación, Frenos, Suspensión, Fallas de Motor',
  location: {
    city: 'Izúcar de Matamoros / Región Puebla',
    country: 'México',
    address: 'PENDIENTE_DATO_DUEÑO', // Ubicación exacta de calle pendiente de confirmación formal por el dueño
    maps_url: 'https://maps.app.goo.gl/aEjPqprUgfL7fwR89',
    facebook_url: 'https://www.facebook.com/p/Centro-de-Diagn%C3%B3stico-Automotriz-PIMA-100063529452718/'
  },
  operating_hours: {
    weekday: 'PENDIENTE_DATO_DUEÑO', // Ej: Lunes a Viernes 8:30 AM - 6:30 PM (por confirmar)
    saturday: 'PENDIENTE_DATO_DUEÑO', // Ej: Sábados 8:30 AM - 2:30 PM (por confirmar)
    sunday: 'CERRADO',
    slot_duration_minutes: 45 // Distribución de ingresos en bloques de 45 minutos (specs PIMA)
  },
  privacy_policy_url: 'https://tallerpima.com.mx/aviso-privacidad' // URL placeholder LFPDPPP
};

/**
 * Catálogo Oficial de Servicios según Dossier PIMA
 * Precios marcados estrictamente con PENDIENTE_DATO_DUEÑO hasta que el dueño entregue su tabulador formal.
 */
const PIMA_SERVICES = [
  {
    id: 'scanner',
    name: 'Diagnóstico por Escáner Computarizado',
    category: 'Diagnóstico Computarizado',
    description: 'Conexión con escáner profesional, lectura de códigos de falla (DTC), revisión de sensores en tiempo real y diagnóstico de testigos de motor (Check Engine, ABS, Airbag). Servicio de entrada prioritario.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'El costo exacto del escaneo está sujeto al tabulador oficial del taller. Si se realiza la reparación en PIMA, el diagnóstico se somete a la política de bonificación que determine el encargado.',
    duration_minutes: 45,
    keywords: ['escaner', 'escáner', 'scanner', 'check engine', 'testigo', 'falla de motor', 'computarizado', 'borrar codigo', 'codigo de falla', 'escanear']
  },
  {
    id: 'frenos',
    name: 'Servicio y Revisión de Frenos',
    category: 'Frenos',
    description: 'Diagnóstico y servicio al sistema de frenado: balatas, discos, tambores, líneas hidráulicas y purgado de líquido de frenos.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Cotización sujeta a revisión física en rampa y modelo específico del vehículo.',
    duration_minutes: 45,
    keywords: ['frenos', 'balatas', 'freno', 'discos', 'tambor', 'pedal esponjoso', 'frenar', 'chillido']
  },
  {
    id: 'afinacion',
    name: 'Afinación de Motor',
    category: 'Afinación',
    description: 'Mantenimiento preventivo mayor y menor: cambio de bujías, filtros (aire, aceite, combustible), cambio de aceite y limpieza de inyectores/cuerpo de aceleración.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'El costo varía según el número de cilindros (4, 6 u 8 cil.) y el tipo de aceite requerido por el fabricante.',
    duration_minutes: 45,
    keywords: ['afinacion', 'afinación', 'cambio de aceite', 'bujias', 'bujías', 'inyectores', 'filtro', 'servicio 5000 km']
  },
  {
    id: 'suspension',
    name: 'Diagnóstico de Suspensión y Dirección',
    category: 'Suspensión',
    description: 'Revisión en rampa de amortiguadores, rótulas, terminales, bujes, horquillas y cremallera de dirección para corregir tronidos o inestabilidad.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Diagnóstico inicial en rampa de 45 minutos. Presupuesto de refacciones y mano de obra posterior a la inspección.',
    duration_minutes: 45,
    keywords: ['suspension', 'suspensión', 'amortiguador', 'amortiguadores', 'tronido', 'buje', 'rotula', 'dirección']
  },
  {
    id: 'fallas_motor',
    name: 'Diagnóstico Especializado de Fallas de Motor',
    category: 'Fallas de Motor',
    description: 'Atención a pérdida de potencia, jaloneos, sobrecalentamiento, humo anormal o ruidos mecánicos internos.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Inspección técnica detallada en taller requerida antes de emitir presupuesto.',
    duration_minutes: 45,
    keywords: ['falla de motor', 'humo', 'se apaga', 'jaloneo', 'pierde potencia', 'calienta', 'ruido raro']
  }
];

/**
 * Consulta de RAG determinístico para Taller PIMA
 */
function queryPimaKnowledge(queryText) {
  const normalized = (queryText || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // 1. Detección de servicio
  let matchedService = null;
  for (const s of PIMA_SERVICES) {
    for (const kw of s.keywords) {
      const normKw = kw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (normalized.includes(normKw)) {
        matchedService = s;
        break;
      }
    }
    if (matchedService) break;
  }

  // Si no hay match explícito, se asigna Diagnóstico Automotriz en Rampa como default determinístico
  if (!matchedService) {
    matchedService = PIMA_SERVICES[0]; // Scanner / diagnóstico de entrada
  }

  // 2. Detección de pregunta de precios o tarifas
  const isAskingPrice = /(precio|costo|cuanto|cuánto|tarifa|cobran|presupuesto|cotiz)/i.test(queryText);

  // 3. Detección de pregunta de ubicación
  const isAskingLocation = /(donde|dónde|ubicaci|direccion|dirección|llegar|mapa|ubicados)/i.test(queryText);

  // 4. Detección de pregunta de horarios
  const isAskingHours = /(horario|abren|cierran|hora|atienden|sabado|sábado|domingo)/i.test(queryText);

  let responseText = '';

  if (isAskingPrice) {
    responseText = `En ${PIMA_PROFILE.business_name} realizamos el servicio de ${matchedService.name}.\n\n` +
      `📋 **Política de Precios:** ${matchedService.quote_policy}\n` +
      `⚠️ **Tarifa Oficial:** [PENDIENTE_DATO_DUEÑO]. No inflamos precios ni adivinamos sin revisar el auto. Te agendamos una recepción en rampa de 45 minutos para que el especialista escanee el vehículo y te entregue tu presupuesto exacto y por escrito.`;
  } else if (isAskingLocation) {
    responseText = `📍 **Ubicación de ${PIMA_PROFILE.business_name}:**\n` +
      `Nos encontramos en ${PIMA_PROFILE.location.city}.\n` +
      `🗺️ Puedes ver nuestra ficha y cómo llegar en Google Maps: ${PIMA_PROFILE.location.maps_url}\n` +
      `(Dirección exacta detallada en confirmación de cita).`;
  } else if (isAskingHours) {
    responseText = `🕒 **Horarios de Atención en ${PIMA_PROFILE.business_name}:**\n` +
      `Trabajamos mediante citas programadas en bloques de 45 minutos para evitar que tu auto quede esperando en la fila.\n` +
      `[Horario formal de taller: PENDIENTE_DATO_DUEÑO por confirmación del encargado].`;
  } else {
    responseText = `Con gusto te atendemos en ${PIMA_PROFILE.business_name}. Para ${matchedService.name}, te recomendamos apartar tu bloque de diagnóstico en rampa (45 min) con nuestro especialista.`;
  }

  return {
    matchedService,
    isAskingPrice,
    isAskingLocation,
    isAskingHours,
    responseText,
    meta: {
      tenant_id: PIMA_PROFILE.tenant_id,
      price_status: matchedService.price_status,
      official_price_mxn: matchedService.official_price_mxn
    }
  };
}

module.exports = {
  PIMA_PROFILE,
  PIMA_SERVICES,
  queryPimaKnowledge
};
