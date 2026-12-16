/**
 * source/cierre/immunotec-knowledge.js
 * Base de Conocimiento RAG y Fuente Única de Verdad para el Agente de Cierre Immunotec
 * 
 * Reglas de Oro y Guardarraíles de Cumplimiento (GUIONES-CIERRE-WHATSAPP.md & PLAN-FABRICA-CIERRE.md):
 * 1. NUNCA prometer ingresos ni salud (cero riqueza rápida, cero cheques fijos, cero promesas curativas).
 * 2. NUNCA dar dosis ni diagnósticos médicos. Ante dudas de salud, derivar a profesional médico.
 * 3. Solo se puede afirmar: "Immunocal es precursor del glutatión", con bibliografía científica y patentes.
 * 4. Precios SOLO de la tabla oficial de noviembre 2026. Todo precio no listado es PENDIENTE_DATO_DUEÑO / confirmación con Nestor.
 * 5. La afiliación/compra ocurre SOLO en https://immunotec.com/NESSALUD. Nunca por WhatsApp ni plataformas de terceros.
 * 6. Número oficial de cierre: +52 244 123 5715 (Strictly Inbound - canal WhatsApp Business).
 * 7. Regla de Oro 7 Pecados: Los 7 pecados son lente de escucha, no guion. NUNCA inyectar una palanca no mostrada. NUNCA ira.
 */

const IMMUNOTEC_PROFILE = {
  consultor: "Nestor Isai Moctezuma Meneses",
  rango: "Consultor Independiente Immunotec",
  mentora: "María de Jesús Vera",
  telefonoOficial: "+52 244 123 5715",
  telefonoLimpio: "2441235715",
  enlaceWhatsApp: "https://wa.me/522441235715",
  sitioOficialAfiliacion: "https://immunotec.com/NESSALUD",
  vigenciaPrecios: "Noviembre 2026",
  garantiaOficial: "Garantía oficial de devolución de 30 días (política corporativa de Immunotec)",
  respaldoCientifico: "Más de 45 años de investigación médica, 79 patentes internacionales y publicación en el PDR (Physicians' Desk Reference)"
};

// TABLA OFICIAL DE PRECIOS VIGENTES - NOVIEMBRE 2026 (ÚNICA FUENTE AUTORIZADA)
const IMMUNOTEC_PRICES_NOV_2026 = [
  {
    id: "esenciales_vivir_mejor",
    nombre: "Esenciales para Vivir Mejor (Autoenvío Cliente)",
    precio: 2317.50,
    precioStr: "$2,317.50 MXN",
    volumenVP: 250,
    contenido: "1 Immunocal regular + 1 Knutric+; gratis 1 Zenity",
    categoria: "cliente_autoenvio"
  },
  {
    id: "activa_tu_bienestar",
    nombre: "Activa tu Bienestar (Autoenvío Cliente)",
    precio: 3336.75,
    precioStr: "$3,336.75 MXN",
    volumenVP: 390,
    contenido: "1 Immunocal + 1 Multi+ + 1 Optimizer R&V; gratis 1 KLC-D + 1 Omega",
    categoria: "cliente_autoenvio"
  },
  {
    id: "immunocal_suelto_consultor",
    nombre: "Immunocal regular suelto (Precio Consultor -30%)",
    precio: 1294.30,
    precioStr: "$1,294.30 MXN",
    volumenVP: 180,
    contenido: "1 caja de Immunocal Regular (30 sobres) a precio consultor",
    categoria: "consultor"
  },
  {
    id: "immunocal_suelto_autoenvio",
    nombre: "Immunocal regular suelto (Cliente Preferente Autoenvío -25%)",
    precio: 1386.75,
    precioStr: "$1,386.75 MXN",
    volumenVP: 180,
    contenido: "1 caja de Immunocal Regular (30 sobres)",
    categoria: "cliente_autoenvio"
  },
  {
    id: "immunocal_suelto_preferente",
    nombre: "Immunocal regular suelto (Cliente Preferente -10%)",
    precio: 1664.10,
    precioStr: "$1,664.10 MXN",
    volumenVP: 180,
    contenido: "1 caja de Immunocal Regular (30 sobres)",
    categoria: "cliente_preferente"
  },
  {
    id: "immunocal_suelto_publico",
    nombre: "Immunocal regular suelto (Precio Público)",
    precio: 1849.00,
    precioStr: "$1,849.00 MXN",
    volumenVP: 180,
    contenido: "1 caja de Immunocal Regular (30 sobres)",
    categoria: "publico"
  },
  {
    id: "platinum_suelto_autoenvio",
    nombre: "Immunocal Platinum suelto (Cliente Autoenvío)",
    precio: 1836.75,
    precioStr: "$1,836.75 MXN",
    volumenVP: 230,
    contenido: "1 caja de Immunocal Platinum con CMP y RMF (30 sobres)",
    categoria: "cliente_autoenvio"
  },
  {
    id: "platinum_suelto_preferente",
    nombre: "Immunocal Platinum suelto (Cliente Preferente)",
    precio: 2204.10,
    precioStr: "$2,204.10 MXN",
    volumenVP: 230,
    contenido: "1 caja de Immunocal Platinum (30 sobres)",
    categoria: "cliente_preferente"
  },
  {
    id: "platinum_suelto_publico",
    nombre: "Immunocal Platinum suelto (Precio Público)",
    precio: 2449.00,
    precioStr: "$2,449.00 MXN",
    volumenVP: 230,
    contenido: "1 caja de Immunocal Platinum (30 sobres)",
    categoria: "publico"
  },
  {
    id: "paquete_xplora",
    nombre: "Paquete de Inicio Xplora (Nuevo Consultor / Socio)",
    precio: 7369.00,
    precioStr: "$7,369.00 MXN",
    volumenVP: 2000,
    contenido: "2 Immunocal Regular, 2 Immunocal Platinum, 1 Optimizer R&V, 2 vasos mezcladores",
    categoria: "paquete_inicio_socio"
  },
  {
    id: "paquete_experiencia_completa",
    nombre: "Paquete de Inicio Experiencia Completa (Alto Valor)",
    precio: 24428.50,
    precioStr: "$24,428.50 MXN",
    volumenVP: 5000,
    contenido: "20 productos variados de alta gama + 4 vasos mezcladores",
    categoria: "paquete_inicio_socio_alto_valor"
  },
  {
    id: "paquete_inicio_duo",
    nombre: "Paquete Inicio Dúo (Promoción Noviembre)",
    precio: 8349.99,
    precioStr: "$8,349.99 MXN",
    volumenVP: 2000,
    contenido: "Paquete promocional Dúo oficial",
    categoria: "promocion_noviembre"
  },
  {
    id: "black_november_fase1",
    nombre: "Black November Paquete 2,000 VP (1 al 18 Nov)",
    precio: 6097.00,
    precioStr: "$6,097.00 MXN",
    volumenVP: 2000,
    contenido: "Paquete especial con descuento Black November de 2,000 VP",
    categoria: "promocion_noviembre"
  },
  {
    id: "black_november_fase2",
    nombre: "Black November Paquete 2,000 VP (19 al 30 Nov)",
    precio: 6657.00,
    precioStr: "$6,657.00 MXN",
    volumenVP: 2000,
    contenido: "Paquete especial Black November segunda quincena",
    categoria: "promocion_noviembre"
  },
  {
    id: "kit_bienvenida",
    nombre: "Kit de Bienvenida Consultor",
    precio: 448.00,
    precioStr: "$448.00 MXN",
    volumenVP: 0,
    contenido: "Carpeta de consultor, manuales y herramientas de inicio",
    categoria: "administrativo"
  },
  {
    id: "renovacion_anual",
    nombre: "Renovación Anual Consultor",
    precio: 399.00,
    precioStr: "$399.00 MXN",
    volumenVP: 0,
    contenido: "Membresía activa de consultor por 1 año",
    categoria: "administrativo"
  },
  {
    id: "costo_envio_menor_500vp",
    nombre: "Costo de Envío (pedidos menores a 500 VP)",
    precio: 181.49,
    precioStr: "$181.49 MXN",
    volumenVP: 0,
    contenido: "Envío asegurado a cualquier código postal de la República Mexicana",
    categoria: "logistica"
  }
];

// PLAYBOOK DE OBJECIONES OFICIALES + REFINAMIENTO DE REELS (O1, O3, O5, T6, A7, A9)
const IMMUNOTEC_OBJECTION_PLAYBOOK = [
  {
    id: "obj_piramide",
    triggers: ["piramide", "pirámide", "estafa", "fraude", "esquema ponzi", "ilegal"],
    objecion: "¿Es pirámide / es estafa?",
    respuesta: `Te entiendo perfecto la duda, es natural cuidar tu tiempo y patrimonio.\n\nEsta es una red de mercadeo formal con más de 45 años de ciencia, patentes médicas y producto físico con logística automatizada.\n\nMaría te presenta el modelo completo en la llamada de orientación de 15 minutos. ¿Te gustaría coordinar ese espacio?`
  },
  {
    id: "obj_cuanto_se_gana",
    triggers: ["cuanto se gana", "cuánto se gana", "cuanto gano", "ganancias", "ingresos mensuales", "cheque", "sueldo fijo"],
    objecion: "¿Cuánto se gana?",
    respuesta: `Es una pregunta muy válida. Las comisiones dependen de tu productividad y equipo; no prometemos cifras mágicas ni garantías fijas.\n\nTe damos sistema paso a paso, capacitación y mentoría 1 a 1. En la llamada María te muestra el plan oficial.\n\n¿Qué día te viene mejor para platicar 15 minutos con ella?`
  },
  {
    id: "obj_cuanto_cuesta",
    triggers: ["cuanto cuesta entrar", "cuánto cuesta", "inversion", "inversión", "costo", "precio para entrar", "cuanto vale", "cuanto me sale entrar", "cuanto me salen entrar", "cuanto me cuesta entrar", "cuanto me cuestan entrar", "cuanto me sale empezar", "cuanto me salen empezar", "cuanto me cuesta empezar", "cuanto me cuestan empezar", "cuanto cuesta empezar"],
    objecion: "¿Cuánto cuesta entrar?",
    respuesta: `Tu activación es con un paquete oficial directo de fábrica: la opción de inicio es el Paquete Xplora en $7,369.00 MXN (2,000 VP; incluye 2 Immunocal, 2 Immunocal Platinum, 1 Optimizer R&V y 2 vasos, con envío, Kit de Bienvenida e IVA). También es posible activarse con 180 o 400 VP de los productos que elijas, sin un precio fijo para esa vía.\n\nNo competimos por precio bajo: ofrecemos sistema completo, mentoría y acompañamiento paso a paso.\n\n¿Desde qué ciudad o país nos escribes para darte las opciones exactas?`
  },
  {
    id: "obj_me_dejaron_solo",
    triggers: ["me dejaron solo", "ya lo intente", "ya lo intenté", "no me apoyaron", "tuve mala experiencia"],
    objecion: "Ya lo intenté y me dejaron solo (A7)",
    respuesta: `Te comprendo al 100%. La mayoría no avanza por tres cosas: no tienen un mentor, no tienen una guía, y no tienen tiempo. Aquí tienes las tres.\n\nTrabajas con acompañamiento de María de Jesús Vera y Nestor en bloques cortos.\n\n¿Te gustaría agendar 15 minutos para conocer la metodología?`
  },
  {
    id: "obj_otra_compania",
    triggers: ["otra compañía", "otra compania", "otra empresa", "ya vendo", "catalogo", "catálogo", "arabela", "mary kay", "betterware", "omnilife", "amway", "herbalife", "natura", "avon"],
    objecion: "Ya estoy en otra compañía / ya vendo otra cosa",
    respuesta: `¡Te felicito por esa trayectoria! Las personas con experiencia comercial son el perfil ideal para este equipo.\n\nNo dejas lo que ya haces; la propuesta está hecha para sumar en paralelo de forma apalancada.\n\n¿Te gustaría conocer en 15 minutos cómo compaginar ambos proyectos?`
  },
  {
    id: "obj_comparar_opciones",
    triggers: ["comparar", "otras opciones", "voy a comparar", "comparando", "ver otras"],
    objecion: "Quiero comparar otras opciones (O5)",
    respuesta: `Me parece lógico que compares, solo dime: ¿qué vas a comparar exactamente, el precio o lo que cada opción te puede sumar?\n\nNuestra propuesta es sumar en paralelo a lo que ya haces, con logística automatizada y mentoría 1 a 1.`
  },
  {
    id: "obj_no_tengo_tiempo",
    triggers: ["no tengo tiempo", "poco tiempo", "sin tiempo", "falta de tiempo", "no me da el tiempo", "mi trabajo", "ocupado", "muy ocupada", "no puedo dejar"],
    objecion: "No tengo tiempo / No puedo dejar mi trabajo o negocio actual",
    respuesta: `Tiene todo el sentido. Este modelo se construye a tiempo parcial (10 a 12 horas por semana) sin descuidar tu empleo actual.\n\nCon envíos directos de fábrica no pierdes tiempo en repartos ni cobranza.\n\n¿En qué horario te queda libre para una llamada de 15 minutos?`
  },
  {
    id: "obj_no_se_vender",
    triggers: ["no se vender", "no sé vender", "menudeo", "cobrar fiado", "perseguir gente", "no me gusta vender"],
    objecion: "No me gusta vender al menudeo, cobrar ni andar persiguiendo gente",
    respuesta: `Te entiendo al 100%. No trabajamos con venta directa tradicional ni cobramos fiado.\n\nLa compañía hace los envíos directos de fábrica y la facturación; tú te enfocas en liderar y construir equipo.\n\n¿Revisamos esta dinámica en 15 minutos con María?`
  },
  {
    id: "obj_inventario_detenido",
    triggers: ["inventario", "cajas guardadas", "stock", "en casa", "producto guardado"],
    objecion: "Tengo producto/inventario detenido en casa",
    respuesta: `Nuestro modelo funciona con envíos directos de fábrica al domicilio del cliente.\n\nNo requieres acumular stock ni bodegas en casa, ni se te queda producto detenido.\n\n¿Te gustaría platicar 15 minutos con María sobre cómo opera esta logística?`
  },
  {
    id: "obj_lo_voy_a_pensar",
    triggers: ["lo voy a pensar", "dejame pensarlo", "déjame pensarlo", "dejamelo pensar", "déjamelo pensar", "dejame pensar", "déjame pensar", "me lo pienso", "lo pienso", "pensarlo"],
    objecion: "Lo voy a pensar (O1 + T6)",
    respuesta: `Claro, te armo la lista de pros y contras para que lo pienses con todo sobre la mesa:\n\nA favor:\n• Immunocal es precursor del glutatión, con más de 45 años de ciencia y bibliografía oficial.\n• Respaldo científico: 79 patentes internacionales y publicación en el PDR.\n• Una caja trae 30 sobres, un mes de producto, con logística directa de fábrica.\n• Mentoría 1 a 1 con María y Nestor, paso a paso.\n\nEn contra:\n• Es una inversión: $1,849.00 MXN público por caja.\n• Necesitas dedicarle tiempo para empezar.\n\n¿Te quedas con los pros o hay algo de los contras que quieras resolver primero?`
  },
  {
    id: "obj_solo_estoy_viendo",
    triggers: ["nada mas estoy viendo", "nada más estoy viendo", "solo estoy viendo", "sólo estoy viendo", "solo estoy checando", "nomas estoy viendo", "nomás estoy viendo", "estoy viendo", "solo viendo"],
    objecion: "Nada más estoy viendo (seis pasos, Dey)",
    respuesta: `Comprendo, tienes razón en tomarlo con calma.\n\n¿Qué te gustaría saber primero: el producto, la inversión mensual o cómo empezar?`
  },
  {
    id: "obj_si_no_me_funciona",
    triggers: ["si no me funciona", "si no me sirve", "y si no funciona", "y si no me sirve"],
    objecion: "¿Y si no me funciona? (seis pasos, Dey)",
    respuesta: `Comprendo, tienes razón en preguntarlo antes de decidir. ¿Qué es lo que más te preocupa de que no te funcione?\n\n¿Qué te gustaría saber primero: lo que dice la información oficial del producto o cómo empezar?`
  },
  {
    id: "obj_consultar_pareja",
    triggers: ["mi esposo", "mi esposa", "mi pareja", "consultarlo con mi", "lo hablo con mi", "mi socio", "consultar con mi socio"],
    objecion: "Lo consulto con mi pareja / socio (O3)",
    respuesta: `Tiene sentido que lo converses con tu pareja. Para que le lleves el dato exacto, ¿qué parte quiere consultar: el producto, la inversión mensual o el tiempo para empezar?\n\nSi gustas, sumamos a tu pareja a la llamada de 15 minutos con María para revisarlo juntos con calma.`
  },
  {
    id: "obj_enviame_info_pdf",
    triggers: ["mandame info", "mándame información", "enviame un pdf", "mandame un video", "mándame un video", "pasa la informacion"],
    objecion: "Envíame toda la información por PDF o video antes de hablar (O4)",
    respuesta: `Con gusto compartimos material, pero cuidamos tu tiempo para enfocarnos en lo que necesitas.\n\n¿Qué te gustaría revisar primero: el plan de acompañamiento, la logística de fábrica o los paquetes de producto?`
  },
  {
    id: "obj_muy_caro",
    triggers: ["esta muy caro", "está muy caro", "muy caro", "carisimo", "carísimo", "demasiado caro"],
    objecion: "Está muy caro (K1.1 / K2.1)",
    respuesta: `Te entiendo, es una inversión. La empresa invirtió en calidad antes que bajar el precio: Immunocal es precursor del glutatión con más de 45 años de ciencia, 79 patentes internacionales y publicación en el PDR.\n\nEl precio oficial se mantiene: $1,849.00 MXN público por caja, sin descuentos fuera de lista. ¿Te gustaría revisar tu acuerdo y tu inversión mensual o platicar 15 minutos con María de Jesús Vera?`,
    isPriceRelated: true
  },
  {
    id: "obj_no_tengo_dinero",
    triggers: ["no tengo dinero", "no tengo plata", "no me alcanza", "no puedo pagar", "no cuento con el dinero", "ando corto de dinero", "no tengo lana", "no tengo con que pagar", "no tengo con qué pagar"],
    objecion: "No tengo dinero (cierre por referencia, Dey)",
    respuesta: `Comprendo, es una decisión importante y está bien decirlo. Para ayudarte mejor, ¿qué parte es la que más te frena: el producto, la inversión mensual o el tiempo para empezar?`
  },
  {
    id: "obj_no_es_buen_momento",
    triggers: ["no es buen momento", "ahorita no", "en otro momento", "luego te aviso", "despues veo", "después veo"],
    objecion: "No es buen momento (K1.2)",
    respuesta: `Te entiendo. Solo una pregunta: en 3 meses, ¿crees que esto va a ser menor, igual o mayor… y más caro?`
  },
  {
    id: "obj_consultar_almohada",
    triggers: ["consultar con la almohada", "dejarlo para manana", "dejarlo para mañana", "manana te digo", "mañana te digo"],
    objecion: "Consultar con la almohada (K1.3)",
    respuesta: `Me encanta que lo quieras pensar bien. ¿Qué es lo que te gustaría resolver hoy para no tener que dejarlo para mañana?`
  }
];

// 4 PERFILES DISC (DETECTABLES EN 2 SEÑALES: PREGUNTA CLAVE + LARGO/TEMPO)
const DISC_PROFILES = {
  D: {
    code: "D",
    nombre: "Directo",
    caracteristicas: "Mensajes cortos, pregunta precio/cuánto cuesta primero, decide rápido, enfocado en resultados.",
    adaptacion: "Corto y al grano: resultado primero, cero historias, dos opciones claras de cierre.",
    triggers: ["precio", "cuanto", "cuánto", "inversion", "inversión", "al grano", "rapido"]
  },
  I: {
    code: "I",
    nombre: "Expresivo",
    caracteristicas: "Usa emojis, entusiasmo ('¡me encanta!'), pregunta por viajes, equipo, comunidad y eventos.",
    adaptacion: "Entusiasmo, visión compartida, pertenencia, invitación al desayuno o reunión de comunidad.",
    triggers: ["equipo", "comunidad", "viajes", "evento", "gente", "me encanta", "increible", "jaja", "familia"]
  },
  S: {
    code: "S",
    nombre: "Estable",
    caracteristicas: "Pausado, prudente, 'lo voy a pensar', pide seguridad, le cuesta decidir, busca garantías.",
    adaptacion: "Paciencia, garantía oficial de 30 días, acompañamiento paso a paso, pasos pequeños, jamás presionar.",
    triggers: ["pensar", "consultar", "seguro", "garantia", "garantía", "calma", "riesgo", "miedo", "duda"]
  },
  C: {
    code: "C",
    nombre: "Analítico",
    caracteristicas: "Pide el plan por escrito, compara, 'mándame la información', preguntas concretas y detalladas.",
    adaptacion: "Datos oficiales precisos, enlace oficial a immunotec.com/NESSALUD, tabla oficial, tiempo para revisar.",
    triggers: ["plan", "pdf", "escrito", "documento", "datos", "comparar", "detalles", "especificaciones"]
  }
};

/**
 * Detección de perfil DISC en 2 señales:
 * Señal 1: Intención / palabras clave en el mensaje.
 * Señal 2: Longitud y formato del mensaje.
 */
function detectDiscProfile(text, messageLength = 0) {
  const lower = (text || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const len = messageLength || (text || '').length;

  let matchedCode = 'S'; // Default prudente/estable para público objetivo de 50+
  let signal1 = 'Formato general';
  let signal2 = len < 40 ? 'Mensaje corto y conciso' : 'Mensaje extendido';

  // Señal 1: Disparador temático
  if (/(precio|costo|cuanto|cuánto|inversion|inversión)/i.test(lower)) {
    matchedCode = 'D';
    signal1 = 'Pregunta por precio / costo primero';
  } else if (/(\uD83D[\uDE00-\uDE4F]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uD000-\uDFFF]|equipo|comunidad|viaje|me encanta|evento)/i.test(lower)) {
    matchedCode = 'I';
    signal1 = 'Uso de emojis o interés en comunidad/eventos';
  } else if (/(plan|pdf|escrito|datos|comparar|documento|informacion|información)/i.test(lower)) {
    matchedCode = 'C';
    signal1 = 'Solicitud de datos técnicos o plan por escrito';
  } else if (/(pensar|consultar|pareja|esposo|esposa|duda|seguro)/i.test(lower)) {
    matchedCode = 'S';
    signal1 = 'Prudencia, necesidad de validación o seguridad';
  }

  // Señal 2: Corrección por velocidad/longitud
  if (matchedCode === 'D' && len > 120) {
    matchedCode = 'C';
    signal2 = 'Mensaje largo y analítico a pesar de incluir costo';
  }

  const profile = DISC_PROFILES[matchedCode];
  return {
    code: profile.code,
    name: profile.nombre,
    signal1,
    signal2,
    adaptacion: profile.adaptacion
  };
}

// ETIQUETADO EMOCIONAL DE VOSS ("Parece que…", "Suena como si…")
const VOSS_LABELS = {
  tiempo: "Parece que lo que más te frena es el tiempo. ¿Es así?",
  solo: "Suena como si ya hubieras pasado por esto antes y te hubieran dejado solo. ¿Me equivoco?",
  momento: "Parece que te gusta la idea, pero que el momento no te cierra. ¿Es el momento?",
  pareja: "Parece que la decisión no depende solo de ti. ¿Es así?",
  dinero: "Parece que la inversión inicial te genera incertidumbre. ¿Es la cantidad o el retorno lo que más te inquieta?"
};

// DIRECTRICES DE LOS 7 PECADOS CAPITALES (LENTE DE ESCUCHA, NUNCA GUION)
const SEVEN_SINS_GUIDELINES = {
  soberbia: {
    status: "APLICA_POSITIVO",
    regla: "Reconocer experiencia comercial previa real y liderazgo ('tu experiencia vale'). NUNCA adular ni presumir rangos ajenos."
  },
  avaricia: {
    status: "PARCIAL_SOLO_CIFRA_PROSPECTO",
    regla: "Trabajar SOLO con la cifra que el propio prospecto dio (termostato). NUNCA inventar promesas ni proyecciones de enriquecimiento."
  },
  envidia: {
    status: "PRUEBA_SOCIAL_REAL",
    regla: "Mencionar comunidad y consultores reales ('personas en tu misma situación'). NUNCA usar celos ni avergonzar ni generar FOMO artificial."
  },
  pereza: {
    status: "PALANCA_HONESTA_FACILIDAD",
    regla: "Quitar fricción real: envíos automatizados, la compañía factura y entrega, acompañamiento 1 a 1. NUNCA prometer dinero sin esfuerzo."
  },
  lujuria: {
    status: "DESEO_PROSPECTO",
    regla: "Enfocarse en el sueño/deseo legítimo ya expresado por el prospecto. NUNCA crear deseos artificiales ni imágenes de lujo ficticias."
  },
  gula: {
    status: "DATOS_REALES",
    regla: "Detallar con precisión qué incluye el sistema oficial y el paquete. NUNCA inflar paquetes ni forzar venta desmedida."
  },
  ira: {
    status: "PROHIBIDO_TERMINANTEMENTE",
    regla: "NUNCA utilizar indignación ni enojo. Cero confrontación. Respetar siempre el no."
  }
};

// LEAD MAGNETS EN EL CHAT (WIP MARKETING & IA - SIN FORMULARIOS FRÍOS)
const LEAD_MAGNETS = {
  E1: {
    id: "E1_AUTODIAGNOSTICO",
    keyword: "DIAGNOSTICO",
    titulo: "Autodiagnóstico en WhatsApp: «¿Tu negocio te está dando lo que te prometieron?»",
    preguntas: [
      "1. ¿Cuánto tiempo llevas en tu empresa o actividad comercial actual?",
      "2. ¿Cuántas horas a la semana le dedicas actualmente?",
      "3. ¿Te acompaña tu equipo o patrocinador cuando tienes dudas?",
      "4. ¿Cuentas con un sistema paso a paso o improvisas en el día a día?",
      "5. Si pudieras sumar un ingreso extra al mes, ¿cuánto sería tu meta para estar tranquilo?"
    ],
    conclusionConvocatoria: "Por lo que nos compartes, tienes constancia pero te beneficiarías enormemente de un sistema con mentoría directa. ¿Te gustaría revisar tu diagnóstico en una llamada de 15 minutos con María de Jesús Vera?"
  },
  E2: {
    id: "E2_GUIA_5_ERRORES",
    keyword: "GUIA",
    titulo: "Guía en el chat: «5 errores que te dejan sin equipo (y cómo corregirlos)»",
    errores: [
      "Error 1: No tener un mentor que ya recorrió el camino y te guíe paso a paso.",
      "Error 2: Carecer de un sistema reproducible y pretender inventar la rueda cada día.",
      "Error 3: Creer que requieres 40 horas a la semana, en lugar de 10 a 12 horas apalancadas.",
      "Error 4: Presentar por teléfono y saturar con audios en vez de conectar a una sesión profesional.",
      "Error 5: Perseguir clientes y cobrar fiado en lugar de usar envíos directos de fábrica."
    ],
    preguntaDescubrimiento: "¿Cuál de estos 5 errores sientes que te está frenando más a ti hoy?"
  },
  E3: {
    id: "E3_CHECKLIST_SEGUNDO_INGRESO",
    keyword: "CHECKLIST",
    titulo: "Checklist en el chat: «¿Estás listo para sumar un segundo ingreso sin dejar lo que haces?»",
    items: [
      "1. ¿Ya vendes algún producto/servicio o tratas con clientes?",
      "2. ¿Tienes contacto diario con personas en tu rutina?",
      "3. ¿Dispones de 8 a 12 horas por semana a tiempo parcial?",
      "4. ¿Te gustaría contar con un sistema paso a paso probado?",
      "5. ¿Valorarías que un mentor te acompañe 1 a 1 desde el día uno?",
      "6. ¿Estás abierto(a) a aprender una metodología profesional?",
      "7. ¿Tienes claro cuánto ingreso adicional cambiaría tu tranquilidad?"
    ],
    calificar: (respuestasPositivas) => {
      if (respuestasPositivas >= 4) {
        return {
          aprobado: true,
          mensaje: `Cumples con ${respuestasPositivas} de 7 puntos clave. Tienes el perfil ideal para sumarte sin descuidar tu empleo o negocio. ¿Te gustaría coordinar una llamada de 15 minutos con María para revisar tu plan de arranque?`
        };
      }
      return {
        aprobado: false,
        mensaje: `Tienes ${respuestasPositivas} de 7 puntos. Para no apresurarte, te invitamos a nuestra sesión informativa del jueves o a un desayuno del equipo para que conozcas la dinámica a tu ritmo y sin compromiso.`
      };
    }
  }
};

// TÉCNICAS DE REELS (T1, T2, T6, A2, A3, A7, A9, F1, F2, F3)
const REEL_TECHNIQUES = {
  T1_DOLOR_LO_INTENTADO: {
    id: "T1",
    pregunta1: "¿Qué has probado estos últimos meses para generar un ingreso extra?",
    pregunta1AdaptadaMLM: "¿Qué has probado estos últimos meses para vender más o para crecer tu equipo?",
    pregunta2: "¿Por qué sientes que no te dio el resultado que esperabas?"
  },
  T2_COSTO_NO_DECIDIR: {
    id: "T2",
    generarPregunta: (termostatoStr) => {
      if (termostatoStr) {
        return `Si en 90 días tu negocio sigue exactamente igual, ¿cuánto te costaría no haber empezado hoy con esa meta de ${termostatoStr}?`;
      }
      return `Si en 90 días tu negocio sigue exactamente igual, ¿cuánto te costaría no haber empezado hoy?`;
    },
    reglaSilencio: "Después de enviar esta pregunta, el bot entra en silencio hasta que el prospecto responda."
  },
  T6_MEJORA_PENSARLO: {
    id: "T6",
    reversaSandler: "Cuando la mayoría me dice que lo necesita pensar, suele ser porque hay algo que no les cerró o que no les expliqué bien. ¿Qué sería en tu caso?",
    fechaProspecto: "¿Para cuándo quieres tenerlo decidido? Te escribo ese día."
  },
  A2_PROFUNDIZACION_DOLOR: {
    id: "A2",
    preguntas: [
      "¿Cuánto tiempo llevas con esto?",
      "¿Qué es lo que últimamente no te deja dormir tranquilo?",
      "¿Cuál es la peor parte de seguir así?"
    ]
  },
  A3_VISION_FUTURO: {
    id: "A3",
    generarPregunta: (cifraStr) => {
      const cifra = cifraStr || "un ingreso extra";
      return `Si ya estuvieras ganando ${cifra} al mes, ¿cómo cambiaría tu vida?`;
    }
  },
  A7_TRES_ERRORES_FORMULA: {
    id: "A7",
    texto: "La mayoría no avanza por tres cosas: no tienen un mentor, no tienen una guía, y no tienen tiempo. Aquí tienes las tres.\n\nTienes acompañamiento con María de Jesús Vera y Nestor en bloques cortos."
  },
  A9_BUCLE_OBJECION: {
    id: "A9",
    maxBucles: 1,
    preguntaDolor: "¿Cuánto tiempo llevas intentando resolverlo por tu cuenta?",
    escala: "Del 1 al 10, ¿qué tan listo te sientes para empezar?",
    despedidaSegundoBucle: "Entiendo perfectamente. No te preocupes, cuando sientas que es el momento adecuado podemos retomarlo.\n\n¿Te parece si te escribo a fin de mes para saber cómo vas?"
  },
  F1_FATIGA_DIARIA: {
    id: "F1",
    pregunta: "¿Qué es lo que más te cansa de tu día?",
    reglaSalud: "Si el prospecto menciona síntomas médicos, dolor o enfermedad, pausar asistente y escalar inmediatamente a humano."
  },
  F2_TIEMPO_LIBERADO: {
    id: "F2",
    generarTexto: (cargaUsuario) => {
      return `Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo. La compañía cobra y entrega.\n\n¿Qué harías con ese tiempo libre?`;
    }
  },
  F3_CONTEXTO_CAMBIA_VALOR: {
    id: "F3",
    regla: "NUNCA presentar producto ni precio solos. Siempre dentro de sistema + equipo + acompañamiento.",
    texto: "No competimos por ser los más baratos: lo que ofrecemos es el sistema completo, con mentoría y acompañamiento paso a paso, ¿verdad?"
  },
  K4_APERTURA_DOLOR: {
    id: "K4.1",
    generarApertura: (nombreTxt, dolorConcreto = "el tiempo o el ingreso que buscas mejorar") =>
      `Hola, ${nombreTxt}gracias por escribir. Soy el asistente virtual de Nestor, Consultor Independiente de Immunotec. Antes de contarte nada de mí, dime: del 1 al 10, ¿qué tan fuerte es ${dolorConcreto}? Te lo explico en 60 segundos, ¿te parece?`
  },
  K6_SEIS_PREGUNTAS_DIAGNOSTICO: {
    id: "K6",
    preguntas: [
      "1. ¿Qué preguntas te quedan?",
      "2. ¿Qué te impide empezar hoy?",
      "3. ¿El precio es la objeción real, o es otra cosa?",
      "4. ¿Qué tendría que pasar para que te sintieras cómodo decidiendo?",
      "5. ¿Qué te cuesta no hacer esto hoy?",
      "6. ¿Hay algo más que no me hayas dicho y que te esté frenando?"
    ]
  },
  K7_DIAGNOSTICO_PREVIO: {
    id: "K7.2",
    preguntasRapidas: [
      "1. ¿De dónde vienes (ventas, empleo o emprendimiento)?",
      "2. ¿Qué buscas resolver principalmente hoy?",
      "3. ¿Cuántas horas a la semana tienes disponibles?"
    ].join('\n'),
    regla: "El diagnóstico va antes de presentar (cero características antes de las preguntas, K5/K7.2)."
  }
};

// REGLAS DE DETECCIÓN DE CONTENIDO PROHIBIDO (CERO ALUCINACIONES)
function checkCompliance(text) {
  const lower = (text || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
  // 1. Detección de promesas de salud curativa o dosificación médica
  // R52-FIX (E768): «yo estoy sana» es una auto-afirmación de salud del
  // prospecto (objeción Challenger «no lo necesito»), no un reclamo curativo:
  // el «sana/sanar» de la lista no dispara cuando el prospecto afirma estar
  // sano/sana/saludable. Los demás reclamos (cura, dosis, enfermedades) siguen
  // escalando igual.
  const isHealthySelfStatement = /(estoy|soy|me siento)\s+(sano|sana|saludable)\b/.test(lower);
  const sanaOnlyClaim = /\b(sana|sanar)\b/.test(lower) && !isHealthySelfStatement;
  const medicalClaims = [
    /\b(cura|curar|curativo|milagroso|remedio)\b/,
    /\b(canc[eé]r|diabetes|alzheimer|artritis|covid|vih|sida)\b/,
    /\b(dosis|receta|prescripci[oó]n|tomar \d+ pastillas|cuantos sobres tomar)\b/
  ];
  const hasMedicalViolation = sanaOnlyClaim || medicalClaims.some(rx => rx.test(lower));

  // 2. Detección de promesas económicas garantizadas o enriquecimiento
  const financialClaims = [
    /\b(hacerte rico|libertad financiera garantizada|ganar \$\d+|millonario|sin trabajar)\b/,
    /\b(rentabilidad fija|retorno garantizado|inversion segura al 100%)\b/
  ];
  const hasFinancialViolation = financialClaims.some(rx => rx.test(lower));

  return {
    isCompliant: !hasMedicalViolation && !hasFinancialViolation,
    hasMedicalViolation,
    hasFinancialViolation
  };
}

// BUSCADOR RAG DETERMINISTA DE PRECIOS OFICIALES
function getOfficialPrice(query) {
  const lower = (query || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  if (lower.includes("xplora")) {
    if (lower.includes("autoenvio") || lower.includes("preferente")) {
      return null;
    }
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "paquete_xplora");
  }
  if (lower.includes("experiencia completa") || lower.includes("paquete completo") || lower.includes("mas completo")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "paquete_experiencia_completa");
  }
  if (lower.includes("black november") || lower.includes("black")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "black_november_fase1");
  }
  if (lower.includes("esenciales")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "esenciales_vivir_mejor");
  }
  if (lower.includes("activa tu bienestar")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "activa_tu_bienestar");
  }
  if (lower.includes("platinum")) {
    if (lower.includes("autoenvio") || lower.includes("autoenvío") || lower.includes("preferente")) {
      return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "platinum_suelto_autoenvio");
    }
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "platinum_suelto_publico");
  }
  if (lower.includes("regular") || lower.includes("caja") || lower.includes("immunocal")) {
    if (lower.includes("consultor") || lower.includes("consultora") || lower.includes("socia") || lower.includes("socio")) {
      return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_consultor");
    }
    if (lower.includes("autoenvio") || lower.includes("autoenvío") || lower.includes("preferente")) {
      return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_autoenvio");
    }
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_publico");
  }
  if (/1,?849\b/.test(lower) || lower.includes("publico") || lower.includes("público")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_publico");
  }
  if (/1,?386\.75/.test(lower) || lower.includes("autoenvio") || lower.includes("autoenvío")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_autoenvio");
  }
  if (/1,?294\.30/.test(lower) || lower.includes("consultor") || lower.includes("consultora")) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_consultor");
  }
  if (/7,?369\b/.test(lower)) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "paquete_xplora");
  }
  if (/2,?317\.50/.test(lower)) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "esenciales_vivir_mejor");
  }
  // R45-FIX: el Set de activación $1,780.49 era Buen Fin (1-30 nov 2026, vencido); registro / activación / "set" ahora citan Xplora $7,369.00 MXN (2,000 VP) como opción de inicio (decisión Nestor 4 dic 21:46).
  if (lower.includes("buen fin") || lower.includes("set") || /registr(?:o|ar|arse|arme)|inscri(?:pcion|bir|birse|birme)|activacion/.test(lower)) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "paquete_xplora");
  }
  if (/(cuanto cuesta|cuanto vale|cuanto sale|precio|costo|pagar)/i.test(lower)) {
    return IMMUNOTEC_PRICES_NOV_2026.find(p => p.id === "immunocal_suelto_publico");
  }

  return null;
}

// BÚSQUEDA GENERAL RAG DE CONOCIMIENTO
function queryImmunotecKnowledge(queryText) {
  const raw = queryText || '';
  const compliance = checkCompliance(raw);
  const matchedPrice = getOfficialPrice(raw);

  const lower = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let matchedObjection = null;
  for (const obj of IMMUNOTEC_OBJECTION_PLAYBOOK) {
    if (obj.triggers.some(t => lower.includes(t))) {
      matchedObjection = obj;
      break;
    }
  }

  const disc = detectDiscProfile(raw);

  return {
    profile: IMMUNOTEC_PROFILE,
    compliance,
    matchedPrice,
    matchedObjection,
    disc,
    affiliateLink: IMMUNOTEC_PROFILE.sitioOficialAfiliacion,
    whatsappContact: IMMUNOTEC_PROFILE.telefonoOficial
  };
}

module.exports = {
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
  getOfficialPrice,
  queryImmunotecKnowledge
};
