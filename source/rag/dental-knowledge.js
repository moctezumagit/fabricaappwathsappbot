/**
 * source/rag/dental-knowledge.js
 * Base de Conocimiento RAG y Catálogo Clínico Real: Clínica Dental Anglo
 * 
 * Regla de Oro: NO INVENTAR PRECIOS NI HORARIOS.
 * Datos extraídos estrictamente de specs/investigacion/01-consultorio-dental-anglo.md
 * Todo precio, tarifa o parámetro no entregado por el dueño se marca como PENDIENTE_DATO_DUEÑO.
 */

const DENTAL_PROFILE = {
  tenant_id: 'tenant_dental_anglo',
  business_name: 'Clínica Dental Anglo',
  specialty: 'Odontología integral, Ortodoncia, Limpiezas, Endodoncia, Estética dental y Cirugía',
  location: {
    city: 'Izúcar de Matamoros',
    state: 'Puebla',
    country: 'México',
    address: 'Calle Emiliano Zapata No. 2 / Carretera Internacional a Oaxaca',
    maps_url: 'https://maps.app.goo.gl/SuTHVRHhJKdb7xdh8',
    facebook_url: 'https://www.facebook.com/DentalAnglo/'
  },
  operating_hours: {
    weekday: 'PENDIENTE_DATO_DUEÑO', // Horario oficial de consultorio pendiente por el doctor
    saturday: 'PENDIENTE_DATO_DUEÑO', // Horario de sábado pendiente por el doctor
    sunday: 'PENDIENTE_DATO_DUEÑO', // Guardias dominicales de urgencia por definir
    slot_duration_minutes: 45 // Bloques de 45 minutos por paciente en sillón dental
  },
  privacy_policy_url: 'https://dentalanglo.com.mx/aviso-privacidad' // URL placeholder LFPDPPP
};

/**
 * Catálogo Oficial de Tratamientos según Dossier Dental Anglo
 * Precios marcados estrictamente con PENDIENTE_DATO_DUEÑO hasta entrega de tabulador formal por el dueño.
 */
const DENTAL_SERVICES = [
  {
    id: 'urgencia_dolor',
    name: 'Consulta de Urgencia Dental y Triaje de Dolor',
    category: 'Urgencia Odontológica',
    description: 'Atención prioritaria e inmediata para dolor agudo de muela, flemón, absceso, inflamación severa en mandíbula, hemorragia dental o traumatismo. Evaluación clínica en sillón dental.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'El costo depende del procedimiento específico requerido para estabilizar la emergencia y eliminar el dolor tras la valoración en sillón.',
    duration_minutes: 45,
    is_urgency_service: true,
    keywords: [
      'dolor', 'muela', 'duele', 'dolor agudo', 'dolor fuerte', 'inflamacion', 'inflamación',
      'hinchado', 'hinchada', 'flemon', 'flemón', 'absceso', 'infeccion', 'infección',
      'urgencia', 'emergencia', 'sangrado', 'golpe', 'trauma', 'se rompio', 'se rompió'
    ]
  },
  {
    id: 'limpieza',
    name: 'Limpieza Dental con Ultrasonido y Profilaxis',
    category: 'Odontología Preventiva',
    description: 'Eliminación profunda de sarro y cálculo dental mediante ultrasonido piezoeléctrico, pulido coronal, remoción de placa dentobacteriana y aplicación tópica de flúor remineralizante.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Tarifa oficial de profilaxis sujeta al tabulador de la clínica [PENDIENTE_DATO_DUEÑO]. Sin sobrecostos ni precios inflados.',
    duration_minutes: 45,
    is_urgency_service: false,
    keywords: ['limpieza', 'profilaxis', 'sarro', 'placa', 'pulido', 'limpieza dental', 'limpieza con ultrasonido', 'fluor', 'flúor']
  },
  {
    id: 'ortodoncia',
    name: 'Ortodoncia y Brackets (Alineación Dental)',
    category: 'Ortodoncia',
    description: 'Estudio ortodóntico integral, análisis cefalométrico y colocación de brackets metálicos, estéticos o alineadores para corregir maloclusión y dientes apiñados.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Presupuesto de enganche y mensualidades determinado tras el estudio radiográfico y valoración del odontólogo especialista.',
    duration_minutes: 45,
    is_urgency_service: false,
    keywords: ['ortodoncia', 'brackets', 'brakets', 'frenos', 'frenillos', 'alineacion', 'alineación', 'chuecos', 'mordida', 'dientes chuecos']
  },
  {
    id: 'endodoncia',
    name: 'Endodoncia y Tratamiento de Conductos',
    category: 'Endodoncia',
    description: 'Tratamiento especializado para salvar piezas dentales dañadas por caries profunda o trauma: remoción pulpar (nervio), instrumentación, desinfección y obturación tridimensional de conductos.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'El costo varía según la pieza dental (unirradicular, birradicular o molar multirradicular). Tabulador formal en [PENDIENTE_DATO_DUEÑO].',
    duration_minutes: 45,
    is_urgency_service: false,
    keywords: ['endodoncia', 'conducto', 'conductos', 'matar nervio', 'nervio', 'tratamiento de conducto', 'salvar muela']
  },
  {
    id: 'estetica',
    name: 'Estética Dental y Blanqueamiento',
    category: 'Estética Odontológica',
    description: 'Tratamientos de cosmética dental: blanqueamiento profesional en consultorio con activación LED, carillas estéticas de resina o porcelana y armonización de sonrisa.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Cotización personalizada en función de la tonalidad deseada y técnica de aclaramiento adecuada a la salud del esmalte.',
    duration_minutes: 45,
    is_urgency_service: false,
    keywords: ['blanqueamiento', 'estetica', 'estética', 'carillas', 'aclaramiento', 'dientes blancos', 'sonrisa', 'diseño de sonrisa']
  },
  {
    id: 'extraccion',
    name: 'Extracciones Dentales y Cirugía de Muelas del Juicio',
    category: 'Cirugía Bucal',
    description: 'Extracciones dentales simples y cirugía menor de terceros molares (muelas del juicio retenidas o impactadas) con técnica atraumática.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Costo supeditado a la radiografía panorámica y nivel de complejidad de la pieza. Tabulador en [PENDIENTE_DATO_DUEÑO].',
    duration_minutes: 45,
    is_urgency_service: false,
    keywords: ['extraccion', 'extracción', 'sacar muela', 'muela del juicio', 'cirugia', 'cirugía', 'tercer molar', 'sacar diente']
  },
  {
    id: 'valoracion_general',
    name: 'Consulta Dental y Valoración General',
    category: 'Diagnóstico Odontológico',
    description: 'Examen clínico bucal integral en sillón dental, diagnóstico de caries, estado de encías (periodonto) y diseño de plan de tratamiento.',
    price_status: 'PENDIENTE_DATO_DUEÑO',
    official_price_mxn: null,
    quote_policy: 'Costo oficial de la consulta de valoración en sillón dental en [PENDIENTE_DATO_DUEÑO]. Se informa al paciente que el presupuesto se entrega por escrito en su cita.',
    duration_minutes: 45,
    is_urgency_service: false,
    keywords: ['revision', 'revisión', 'consulta', 'chequeo', 'diagnostico', 'diagnóstico', 'cita', 'valoracion', 'valoración', 'general']
  }
];

/**
 * Consulta de RAG determinístico para Clínica Dental Anglo
 */
function queryDentalKnowledge(queryText) {
  const normalized = (queryText || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // 1. Detección de urgencia (dolor agudo, inflamación, flemón)
  const isUrgency = /(dolor|duele|muela|inflama|hinchad|flemon|absceso|sangrad|infecci|emergencia|urgenc)/i.test(normalized);

  // 2. Detección de servicio
  let matchedService = null;
  if (isUrgency) {
    matchedService = DENTAL_SERVICES[0]; // Urgencia y Triaje de Dolor
  } else {
    for (const s of DENTAL_SERVICES) {
      for (const kw of s.keywords) {
        const normKw = kw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (normalized.includes(normKw)) {
          matchedService = s;
          break;
        }
      }
      if (matchedService) break;
    }
  }

  // Default si no hay coincidencia
  if (!matchedService) {
    matchedService = DENTAL_SERVICES.find(s => s.id === 'valoracion_general') || DENTAL_SERVICES[0];
  }

  // 3. Detección de pregunta de precios o tarifas
  const isAskingPrice = /(precio|costo|cuanto|cuánto|tarifa|cobran|presupuesto|cotiz)/i.test(queryText);

  // 4. Detección de pregunta de ubicación
  const isAskingLocation = /(donde|dónde|ubicaci|direccion|dirección|llegar|mapa|ubicados|calle)/i.test(queryText);

  // 5. Detección de pregunta de horarios
  const isAskingHours = /(horario|abren|cierran|hora|atienden|sabado|sábado|domingo)/i.test(queryText);

  let responseText = '';

  if (isAskingPrice) {
    responseText = `En ${DENTAL_PROFILE.business_name} realizamos el servicio de ${matchedService.name}.\n\n` +
      `📋 **Política de Precios:** ${matchedService.quote_policy}\n` +
      `⚠️ **Tarifa Oficial:** [PENDIENTE_DATO_DUEÑO]. En odontología no adivinamos ni damos costos al aire sin evaluar clínicamente la pieza en el sillón dental. Te agendamos una consulta de valoración (45 min) para darte tu diagnóstico certero y presupuesto por escrito.`;
  } else if (isAskingLocation) {
    responseText = `📍 **Ubicación de ${DENTAL_PROFILE.business_name}:**\n` +
      `Nos encontramos en ${DENTAL_PROFILE.location.address}, ${DENTAL_PROFILE.location.city}, ${DENTAL_PROFILE.location.state}.\n` +
      `🗺️ Puedes ver nuestra ubicación exacta y cómo llegar en Google Maps: ${DENTAL_PROFILE.location.maps_url}\n` +
      `📱 Facebook: ${DENTAL_PROFILE.location.facebook_url}`;
  } else if (isAskingHours) {
    responseText = `🕒 **Horarios de Atención en ${DENTAL_PROFILE.business_name}:**\n` +
      `Atendemos con citas programadas en bloques de 45 minutos por paciente en nuestro sillón dental para garantizar tu tiempo sin esperas.\n` +
      `[Horario formal de clínica: PENDIENTE_DATO_DUEÑO por confirmación del encargado].`;
  } else {
    responseText = `Con gusto te atendemos en ${DENTAL_PROFILE.business_name}. Para ${matchedService.name}, te recomendamos reservar tu espacio en nuestro sillón dental (bloque de 45 min) con nuestro especialista.`;
  }

  return {
    matchedService,
    isUrgency,
    isAskingPrice,
    isAskingLocation,
    isAskingHours,
    responseText,
    meta: {
      tenant_id: DENTAL_PROFILE.tenant_id,
      price_status: matchedService.price_status,
      official_price_mxn: matchedService.official_price_mxn,
      is_urgency_service: matchedService.is_urgency_service
    }
  };
}

module.exports = {
  DENTAL_PROFILE,
  DENTAL_SERVICES,
  queryDentalKnowledge
};
