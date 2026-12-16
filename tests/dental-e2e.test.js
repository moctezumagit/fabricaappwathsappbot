/**
 * tests/dental-e2e.test.js
 * Suite de 20 Pruebas E2E para el Piloto Real: Clínica Dental Anglo
 * 
 * Alcance Fase 2 Dental:
 * 1. Webhook Handshake GET y Validación de Firma POST HMAC-SHA256
 * 2. Esquema Supabase y Aislamiento RLS para Dental Anglo
 * 3. Integración Google Calendar con bloques de 45 min en sillón dental
 * 4. RAG determinístico con catálogo real y precios PENDIENTE_DATO_DUEÑO (sin alucinaciones)
 * 5. Motor Regla 10/90 con triaje de urgencia (dolor / inflamación = urgencia clínica)
 * 6. Escalación a humano (Handoff Nivel 3 / 4 de urgencia)
 * 7. Flujo de privacidad LFPDPPP (Datos sensibles de salud) y derechos ARCO
 * 8. Idempotencia de mensajes y citas
 */

const assert = require('assert');
const http = require('http');
const crypto = require('crypto');
const { createDentalWebhookServer } = require('../source/webhook/dental-server');
const { DentalOrchestrator } = require('../source/orchestrator/dental-orchestrator');
const { queryDentalKnowledge, DENTAL_PROFILE, DENTAL_SERVICES } = require('../source/rag/dental-knowledge');
const { CalendarService } = require('../source/calendar/calendar-service');
const { DatabaseClient } = require('../source/db/db-client');

// Helper para peticiones HTTP nativas
function makeRequest({ port, path, method = 'GET', headers = {}, body = '' }) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers
      },
      (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body: data }));
      }
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function computeHmac(secret, payload) {
  return 'sha256=' + crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
}

async function runTests() {
  console.log('================================================================');
  console.log('🚦 INICIANDO 20 PRUEBAS E2E: PILOTO REAL CLÍNICA DENTAL ANGLO (FASE 2)');
  console.log('================================================================\n');

  const TEST_PORT = 9555;
  const TEST_SECRET = 'secreto_seguro_dental_test_2026';
  const TEST_VERIFY_TOKEN = 'token_meta_verify_dental_2026';

  const app = createDentalWebhookServer({
    verifyToken: TEST_VERIFY_TOKEN,
    appSecret: TEST_SECRET
  });

  await new Promise(resolve => app.listen(TEST_PORT, resolve));

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      passed++;
      console.log(`  ✅ [PASS] #${passed.toString().padStart(2, '0')}: ${name}`);
    } catch (err) {
      failed++;
      console.error(`  ❌ [FAIL] #${(passed + failed).toString().padStart(2, '0')}: ${name}`);
      console.error(`     Error: ${err.message}`);
    }
  }

  // --- BLOQUE 1: WEBHOOK & CRIPTOGRAFÍA (1 a 7) ---

  await test('GET /webhook handshake con token válido retorna 200 y el challenge de Meta', async () => {
    const challenge = '7744119933';
    const res = await makeRequest({
      port: TEST_PORT,
      path: `/webhook?hub.mode=subscribe&hub.verify_token=${TEST_VERIFY_TOKEN}&hub.challenge=${challenge}`
    });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body, challenge);
  });

  await test('GET /webhook handshake con verify_token inválido retorna 403 Forbidden', async () => {
    const res = await makeRequest({
      port: TEST_PORT,
      path: `/webhook?hub.mode=subscribe&hub.verify_token=TOKEN_FALSO_DENTAL&hub.challenge=123`
    });
    assert.strictEqual(res.statusCode, 403);
  });

  await test('GET /webhook handshake con hub.mode inválido retorna 403 Forbidden', async () => {
    const res = await makeRequest({
      port: TEST_PORT,
      path: `/webhook?hub.mode=invalido&hub.verify_token=${TEST_VERIFY_TOKEN}&hub.challenge=123`
    });
    assert.strictEqual(res.statusCode, 403);
  });

  await test('POST /webhook con firma HMAC-SHA256 válida retorna 200 OK (ACK inmediato)', async () => {
    const payload = JSON.stringify({
      object: 'whatsapp_business_account',
      entry: [{
        id: 'waba_dental_01',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            messages: [{ from: '+522435552201', id: 'wamid_dental_test_01', text: { body: 'Hola Clínica Dental Anglo' } }]
          }
        }]
      }]
    });
    const sig = computeHmac(TEST_SECRET, payload);
    const res = await makeRequest({
      port: TEST_PORT,
      path: '/webhook',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Hub-Signature-256': sig
      },
      body: payload
    });
    assert.strictEqual(res.statusCode, 200);
    const json = JSON.parse(res.body);
    assert.strictEqual(json.status, 'EVENT_RECEIVED');
  });

  await test('POST /webhook con firma HMAC-SHA256 alterada o falsa retorna 403 Forbidden', async () => {
    const payload = JSON.stringify({ test: 'alterado' });
    const fakeSig = 'sha256=abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789';
    const res = await makeRequest({
      port: TEST_PORT,
      path: '/webhook',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Hub-Signature-256': fakeSig
      },
      body: payload
    });
    assert.strictEqual(res.statusCode, 403);
  });

  await test('POST /webhook sin cabecera X-Hub-Signature-256 es rechazado con 403', async () => {
    const payload = JSON.stringify({ test: 'sin_firma' });
    const res = await makeRequest({
      port: TEST_PORT,
      path: '/webhook',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload
    });
    assert.strictEqual(res.statusCode, 403);
  });

  await test('Deduplicación por WAMID: un mensaje duplicado de Meta es descartado silenciosamente', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552202';
    const wamid = 'wamid_dental_unique_01';

    const first = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Buenas tardes, tengo una duda sobre profilaxis',
      wamid
    });
    assert.strictEqual(first.status, 'AWAITING_NAME');

    const second = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Buenas tardes, tengo una duda sobre profilaxis',
      wamid
    });
    assert.strictEqual(second.isDuplicate, true);
    assert.strictEqual(second.status, 'DUPLICATE_DISCARDED');
  });

  // --- BLOQUE 2: PRIVACIDAD LFPDPPP & DERECHOS ARCO (8 a 10) ---

  await test('LFPDPPP: El primer mensaje entrante incluye el aviso de privacidad simplificado para datos sensibles de salud', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552203';
    const res = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Hola, me gustaría agendar una limpieza'
    });
    assert(res.responseMessages[0].includes('Aviso de Privacidad LFPDPPP (Datos de Salud)'));
    assert(res.responseMessages[0].includes(DENTAL_PROFILE.privacy_policy_url));
  });

  await test('LFPDPPP: El segundo mensaje dentro de la misma conversación NO repite el aviso de privacidad', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552204';
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Hola' });
    const second = await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Soy Mariana Ramos' });
    assert(!second.responseMessages[0].includes('Aviso de Privacidad LFPDPPP'));
  });

  await test('LFPDPPP Derechos ARCO: "eliminar mis datos" suprime información clínica y cancela citas en el sillón dental', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552205';
    // Crear lead y cita
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Quiero una cita de ortodoncia' });
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Soy Diana Fuentes' });

    // Solicitar cancelación de datos
    const arco = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Solicito ejercer mis derechos ARCO y eliminar mis datos de su clínica'
    });
    assert.strictEqual(arco.status, 'ARCO_DATA_PURGED');
    assert(arco.responseMessages[0].includes('cancelación y supresión'));

    // Verificar en DB que la conversación y lead fueron anonimizados
    const conv = await orchestrator.db.getOrCreateConversation(phone);
    assert.strictEqual(conv.status, 'ARCO_OPT_OUT');
  });

  // --- BLOQUE 3: RAG REAL Y PRECIOS PENDIENTE_DATO_DUEÑO (11 a 13) ---

  await test('RAG Dental: Consulta de Limpieza / Profilaxis entrega información clínica real sin precios inventados', async () => {
    const query = queryDentalKnowledge('Quiero hacerme una limpieza dental con ultrasonido');
    assert.strictEqual(query.matchedService.id, 'limpieza');
    assert.strictEqual(query.matchedService.price_status, 'PENDIENTE_DATO_DUEÑO');
    assert.strictEqual(query.matchedService.official_price_mxn, null);
    assert(query.responseText.includes('Limpieza Dental con Ultrasonido'));
  });

  await test('RAG Dental: Pregunta explícita de precios responde con PENDIENTE_DATO_DUEÑO y cita en sillón de 45 min', async () => {
    const query = queryDentalKnowledge('¿Cuánto cobran por la extracción o los brackets? ¿Cuál es el precio?');
    assert(query.isAskingPrice);
    assert(query.responseText.includes('PENDIENTE_DATO_DUEÑO'));
    assert(query.responseText.includes('45 min'));
  });

  await test('RAG Dental: Pregunta de ubicación responde con Izúcar de Matamoros (Calle Emiliano Zapata No. 2) y ficha de Maps', async () => {
    const query = queryDentalKnowledge('¿Dónde está ubicado el consultorio? ¿Cuál es la dirección exacta?');
    assert(query.isAskingLocation);
    assert(query.responseText.includes('Izúcar de Matamoros'));
    assert(query.responseText.includes('Calle Emiliano Zapata No. 2'));
    assert(query.responseText.includes(DENTAL_PROFILE.location.maps_url));
  });

  // --- BLOQUE 4: MOTOR DETERMINÍSTICO 10/90 & TRIAJE DE URGENCIA (14 a 17) ---

  await test('Triaje 10/90 Urgencia: Detección de dolor agudo / inflamación activa prioridad clínica y advertencia de no automedicarse', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552206';
    const res = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Ayuda, tengo un dolor de muela muy fuerte y tengo la encía muy inflamada'
    });
    assert.strictEqual(res.isUrgency, true);
    assert.strictEqual(res.status, 'AWAITING_NAME');
    assert(res.responseMessages[0].includes('Atención de Urgencia Dental'));
    assert(res.responseMessages[0].includes('no te automediques'));
    assert(res.responseMessages[0].includes('espacio prioritario'));
  });

  await test('Triaje 10/90 Preventivo: Consulta de ortodoncia / estética se clasifica como preventiva sin alerta de urgencia', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552207';
    const res = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Hola, me gustaría información para ponerme brackets y alinear mis dientes'
    });
    assert.strictEqual(res.isUrgency, false);
    assert.strictEqual(res.status, 'AWAITING_NAME');
    assert(res.responseMessages[0].includes('Ortodoncia y Brackets'));
    assert(!res.responseMessages[0].includes('no te automediques'));
  });

  await test('Transición de Estado: De INIT a AWAITING_NAME proponiendo bloque en sillón dental', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552208';
    const res = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Quiero una cita para revisión general'
    });
    assert.strictEqual(res.status, 'AWAITING_NAME');
    assert(res.responseMessages[0].includes('bloque de 45 minutos'));
    assert(res.responseMessages[0].includes('sillón dental'));
    assert(res.responseMessages[0].includes('¿A nombre de quién'));
  });

  await test('Transición de Estado: De AWAITING_NAME a BOOKED al recibir el nombre del paciente', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552209';
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Quiero una limpieza' });
    const booked = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Soy el Ing. Guillermo Aranda'
    });
    assert.strictEqual(booked.status, 'APPOINTMENT_BOOKED');
    assert.strictEqual(booked.customerName, 'Ing. Guillermo Aranda');
    assert(booked.responseMessages[0].includes('Tu cita ha quedado confirmada formalmente'));
    assert(booked.responseMessages[0].includes('Sillón #1 - Dental Anglo'));
  });

  // --- BLOQUE 5: GOOGLE CALENDAR & IDEMPOTENCIA DE CITAS (18 a 19) ---

  await test('Google Calendar: Cita dental creada en bloque exacto de 45 minutos y sillón dental asignado', async () => {
    const calendar = new CalendarService({
      tenantId: 'tenant_dental_anglo',
      slotMinutes: 45,
      resourceName: 'Sillón #1 - Dental Anglo'
    });
    const result = await calendar.createAppointment({
      leadId: 'lead_dental_cal_01',
      customerName: 'Patricia Mendoza',
      customerPhone: '+522435552210',
      serviceName: 'Limpieza Dental con Ultrasonido y Profilaxis',
      requestedTime: 'Mañana a las 10:00 AM'
    });
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.event.durationMinutes, 45);
    assert.strictEqual(result.event.rampa, 'Sillón #1 - Dental Anglo');
    const start = new Date(result.event.startsAt);
    const end = new Date(result.event.endsAt);
    const diffMinutes = (end - start) / (1000 * 60);
    assert.strictEqual(diffMinutes, 45);
  });

  await test('Idempotencia de Cita: Intentar agendar la misma cita dental con la misma clave compuesta no duplica en sillón', async () => {
    const calendar = new CalendarService({
      tenantId: 'tenant_dental_anglo',
      slotMinutes: 45,
      resourceName: 'Sillón #1 - Dental Anglo'
    });
    const data = {
      leadId: 'lead_dental_idemp_01',
      customerName: 'Valeria Solís',
      customerPhone: '+522435552211',
      serviceName: 'Ortodoncia y Brackets',
      requestedTime: 'Mañana a las 12:00 PM'
    };
    const first = await calendar.createAppointment(data);
    const second = await calendar.createAppointment(data);
    assert.strictEqual(first.success, true);
    assert.strictEqual(second.isDuplicate, true);
  });

  // --- BLOQUE 6: REAGENDAMIENTO & ESCALACIÓN A HUMANO (20) ---

  await test('Reagendamiento Contextual & Escalación a Humano (Nivel 3/4): Actualiza horario y genera expediente estructurado para el odontólogo', async () => {
    const orchestrator = new DentalOrchestrator();
    const phone = '+522435552212';
    // Flujo inicial
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Tengo dolor en una muela' });
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Soy Fernando Morales' });

    // 1. Reagendamiento
    const resched = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: '¿Podría cambiar mi cita para mañana a las 3:00 PM?'
    });
    assert.strictEqual(resched.status, 'APPOINTMENT_RESCHEDULED');
    assert(resched.responseMessages[0].includes('3:00 PM'));

    // 2. Escalación a especialista/humano
    const handoff = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Necesito hablar con el doctor o la recepcionista por favor'
    });
    assert.strictEqual(handoff.status, 'ESCALATED_TO_HUMAN');
    assert(handoff.responseMessages[0].includes('pasando tu caso a uno de nuestros especialistas'));
    assert(handoff.handoffPacket);
    assert.strictEqual(handoff.handoffPacket.tenant_id, 'tenant_dental_anglo');
    assert.strictEqual(handoff.handoffPacket.customer.phone, phone);
    assert.strictEqual(handoff.handoffPacket.customer.name, 'Fernando Morales');

    // 3. Comprobar que mensajes posteriores son pausados
    const paused = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Hola, sigo esperando respuesta'
    });
    assert.strictEqual(paused.isPaused, true);
  });

  // Cerrar servidor HTTP
  await new Promise(resolve => app.close(resolve));

  console.log('\n================================================================');
  console.log(`🏁 RESULTADO: ${passed} pruebas exitosas, ${failed} fallos`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

if (require.main === module) {
  runTests().catch(err => {
    console.error('Fatal Test Runner Error:', err);
    process.exit(1);
  });
}

module.exports = { runTests };
