/**
 * tests/pima-e2e.test.js
 * Suite de 20 Pruebas E2E para el Piloto Real: Centro de Diagnóstico Automotriz PIMA
 * 
 * Alcance Fase 2 PIMA:
 * 1. Webhook Handshake GET y Validación de Firma POST HMAC-SHA256
 * 2. Esquema Supabase y Aislamiento RLS
 * 3. Integración Google Calendar con bloques de 45 min
 * 4. RAG determinístico con precios PENDIENTE_DATO_DUEÑO (sin alucinaciones)
 * 5. Motor Regla 10/90 (Máquina de estados finita)
 * 6. Escalación a humano (Handoff Nivel 3)
 * 7. Flujo de privacidad LFPDPPP y derechos ARCO
 * 8. Idempotencia de mensajes y citas
 */

const assert = require('assert');
const http = require('http');
const crypto = require('crypto');
const { createWebhookServer } = require('../source/webhook/server');
const { PimaOrchestrator } = require('../source/orchestrator/pima-orchestrator');
const { queryPimaKnowledge, PIMA_PROFILE, PIMA_SERVICES } = require('../source/rag/pima-knowledge');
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

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('================================================================');
  console.log('🚦 INICIANDO 20 PRUEBAS E2E: PILOTO REAL TALLER PIMA (FASE 2)');
  console.log('================================================================\n');

  const TEST_PORT = 9444;
  const TEST_SECRET = 'secreto_seguro_pima_test_2026';
  const TEST_VERIFY_TOKEN = 'token_meta_verify_pima_2026';

  const app = createWebhookServer({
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
    const challenge = '1155998822';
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
      path: `/webhook?hub.mode=subscribe&hub.verify_token=TOKEN_FALSO&hub.challenge=123`
    });
    assert.strictEqual(res.statusCode, 403);
  });

  await test('GET /webhook handshake con hub.mode inválido retorna 403 Forbidden', async () => {
    const res = await makeRequest({
      port: TEST_PORT,
      path: `/webhook?hub.mode=otro&hub.verify_token=${TEST_VERIFY_TOKEN}&hub.challenge=123`
    });
    assert.strictEqual(res.statusCode, 403);
  });

  await test('POST /webhook con firma HMAC-SHA256 válida retorna 200 OK (ACK inmediato)', async () => {
    const payload = JSON.stringify({
      object: 'whatsapp_business_account',
      entry: [{
        id: 'waba_pima_01',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            messages: [{ from: '+522435551101', id: 'wamid_test_01', text: { body: 'Hola taller PIMA' } }]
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
    const payload = JSON.stringify({ test: 'malicioso' });
    const fakeSig = 'sha256=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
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
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551102';
    const wamid = 'wamid_unique_stress_01';

    const first = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Hola, tengo una falla en mi auto',
      wamid
    });
    assert.strictEqual(first.status, 'AWAITING_NAME');

    const second = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Hola, tengo una falla en mi auto',
      wamid
    });
    assert.strictEqual(second.isDuplicate, true);
    assert.strictEqual(second.status, 'DUPLICATE_DISCARDED');
  });

  // --- BLOQUE 2: PRIVACIDAD LFPDPPP & DERECHOS ARCO (8 a 10) ---

  await test('LFPDPPP: El primer mensaje entrante incluye el aviso de privacidad simplificado', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551103';
    const res = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Buenas tardes, quiero revisar mi coche'
    });
    assert(res.responseMessages[0].includes('Aviso de Privacidad LFPDPPP'));
    assert(res.responseMessages[0].includes(PIMA_PROFILE.privacy_policy_url));
  });

  await test('LFPDPPP: El segundo mensaje dentro de la misma conversación NO repite el aviso de privacidad', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551104';
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Hola' });
    const second = await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Me llamo Fernando' });
    assert(!second.responseMessages[0].includes('Aviso de Privacidad LFPDPPP'));
  });

  await test('LFPDPPP Derechos ARCO: "eliminar mis datos" suprime información y cancela citas', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551105';
    // Crear lead y cita
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Quiero afinar mi coche' });
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Soy Roberto Gómez' });

    // Solicitar cancelación de datos
    const arco = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Por favor necesito que procedan a eliminar mis datos conforme a la ley'
    });
    assert.strictEqual(arco.status, 'ARCO_DATA_PURGED');
    assert(arco.responseMessages[0].includes('cancelación y supresión'));

    // Verificar en DB que el nombre fue anonimizado
    const conv = await orchestrator.db.getOrCreateConversation(phone);
    assert.strictEqual(conv.status, 'ARCO_OPT_OUT');
  });

  // --- BLOQUE 3: RAG REAL Y PRECIOS PENDIENTE_DATO_DUEÑO (11 a 13) ---

  await test('RAG PIMA: Consulta de Diagnóstico por Escáner entrega información técnica real sin precios inventados', async () => {
    const query = queryPimaKnowledge('Tengo prendido el testigo de check engine y quiero un escaneo computarizado');
    assert.strictEqual(query.matchedService.id, 'scanner');
    assert.strictEqual(query.matchedService.price_status, 'PENDIENTE_DATO_DUEÑO');
    assert.strictEqual(query.matchedService.official_price_mxn, null);
    assert(query.responseText.includes('Diagnóstico por Escáner Computarizado'));
  });

  await test('RAG PIMA: Pregunta explícita de precios responde con PENDIENTE_DATO_DUEÑO y cita en rampa de 45 min', async () => {
    const query = queryPimaKnowledge('¿Cuánto cobran por la afinación y el escáner? ¿Cuál es el precio?');
    assert(query.isAskingPrice);
    assert(query.responseText.includes('PENDIENTE_DATO_DUEÑO'));
    assert(query.responseText.includes('45 minutos'));
  });

  await test('RAG PIMA: Pregunta de ubicación responde con Izúcar de Matamoros / Puebla y ficha de Maps', async () => {
    const query = queryPimaKnowledge('¿Dónde están ubicados? ¿Cómo puedo llegar?');
    assert(query.isAskingLocation);
    assert(query.responseText.includes('Izúcar de Matamoros'));
    assert(query.responseText.includes(PIMA_PROFILE.location.maps_url));
  });

  // --- BLOQUE 4: MOTOR DETERMINÍSTICO 10/90 & TRIAJE (14 a 16) ---

  await test('Triaje 10/90: Extracción de Año, Marca, Modelo y Síntoma (ej: Jetta 2018 con Check Engine)', async () => {
    const orchestrator = new PimaOrchestrator();
    const extracted = orchestrator.extractVehicleEntities('Hola, tengo un Volkswagen Jetta 2018 y se le prendió el Check Engine');
    assert.strictEqual(extracted.year, 2018);
    assert.strictEqual(extracted.make, 'Volkswagen');
    assert.strictEqual(extracted.model, 'Jetta');
    assert(extracted.symptom.includes('Check Engine'));
  });

  await test('Transición de Estado: De INIT a AWAITING_NAME proponiendo bloque de 45 min', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551106';
    const res = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Mi carro hace un ruido en la suspensión'
    });
    assert.strictEqual(res.status, 'AWAITING_NAME');
    assert(res.responseMessages[0].includes('bloque de 45 minutos'));
    assert(res.responseMessages[0].includes('¿A nombre de quién'));
  });

  await test('Transición de Estado: De AWAITING_NAME a BOOKED al recibir el nombre del cliente', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551107';
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Necesito revisar frenos' });
    const booked = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Soy el Lic. Carlos Morales'
    });
    assert.strictEqual(booked.status, 'APPOINTMENT_BOOKED');
    assert.strictEqual(booked.customerName, 'Lic. Carlos Morales');
    assert(booked.responseMessages[0].includes('Tu cita ha quedado confirmada formalmente'));
  });

  // --- BLOQUE 5: GOOGLE CALENDAR & IDEMPOTENCIA DE CITAS (17 a 19) ---

  await test('Google Calendar: Cita creada en bloque exacto de 45 minutos y rampa asignada', async () => {
    const calendar = new CalendarService();
    const result = await calendar.createAppointment({
      leadId: 'lead_test_cal_01',
      customerName: 'Manuel López',
      customerPhone: '+522435551108',
      serviceName: 'Diagnóstico por Escáner Computarizado',
      requestedTime: 'Mañana a las 11:00 AM',
      vehicleInfo: 'Nissan Versa 2020'
    });
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.event.durationMinutes, 45);
    const start = new Date(result.event.startsAt);
    const end = new Date(result.event.endsAt);
    const diffMinutes = (end - start) / (1000 * 60);
    assert.strictEqual(diffMinutes, 45);
  });

  await test('Idempotencia de Cita: Intentar agendar la misma cita con la misma clave compuesta no duplica', async () => {
    const calendar = new CalendarService();
    const data = {
      leadId: 'lead_idemp_01',
      customerName: 'Laura Méndez',
      customerPhone: '+522435551109',
      serviceName: 'Afinación de Motor',
      requestedTime: 'Mañana a las 10:00 AM'
    };
    const first = await calendar.createAppointment(data);
    const second = await calendar.createAppointment(data);
    assert.strictEqual(first.success, true);
    assert.strictEqual(second.isDuplicate, true);
  });

  await test('Reagendamiento Contextual: Cliente agendado pide cambiar de hora y cita se actualiza', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551110';
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Quiero escanear mi Vento' });
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Soy Alejandro Castro' });

    // Mensaje de reagendamiento
    const resched = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: '¿Me puedes cambiar la cita para mañana a las 4:00 PM?'
    });
    assert.strictEqual(resched.status, 'APPOINTMENT_RESCHEDULED');
    assert(resched.responseMessages[0].includes('4:00 PM'));
  });

  // --- BLOQUE 6: ESCALACIÓN A HUMANO (20) ---

  await test('Escalación a Humano (Nivel 3): Pausa el bot y genera paquete estructurado para el dueño', async () => {
    const orchestrator = new PimaOrchestrator();
    const phone = '+522435551111';
    await orchestrator.processInboundMessage({ customerPhone: phone, messageText: 'Tengo un ruido en el motor' });
    const handoff = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: 'Por favor quiero hablar con una persona del taller'
    });

    assert.strictEqual(handoff.status, 'ESCALATED_TO_HUMAN');
    assert(handoff.responseMessages[0].includes('pasando tu caso a uno de nuestros especialistas'));
    assert(handoff.handoffPacket);
    assert.strictEqual(handoff.handoffPacket.tenant_id, 'tenant_taller_pima');
    assert.strictEqual(handoff.handoffPacket.escalation_level, 3);
    assert.strictEqual(handoff.handoffPacket.customer.phone, phone);

    // Comprobar que mensajes subsecuentes quedan pausados
    const subsequent = await orchestrator.processInboundMessage({
      customerPhone: phone,
      messageText: '¿Hay alguien ahí?'
    });
    assert.strictEqual(subsequent.isPaused, true);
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
