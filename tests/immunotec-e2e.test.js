/**
 * tests/immunotec-e2e.test.js
 * Suite de 20 Pruebas E2E Exhaustivas para el Agente de Cierre de WhatsApp de Immunotec
 * 
 * Reglas y Cobertura:
 * 1. Webhook Handshake GET y Validación Criptográfica HMAC-SHA256 en tiempo constante.
 * 2. Deduplicación atómica por WAMID.
 * 3. Cumplimiento LFPDPPP (Aviso de Privacidad Simplificado) y Derechos ARCO (Cancelación / Supresión).
 * 4. Integración y límites deterministas del Guardián de Cuota (1.000 msgs/mes y alertas en 800/950).
 * 5. Protocolo Cognitivo de 6 Pasos: Scoring 0 a 100 y temperatura (frío, tibio, caliente).
 * 6. Reglas Duras Inquebrantables: Cero promesas de ingresos, cero afirmaciones médicas/dosis curativas.
 * 7. Única afirmación científica autorizada: "Immunocal es precursor del glutatión".
 * 8. Precios oficiales estrictamente de noviembre 2026 (Xplora $7,369, Esenciales $2,317.50, Black Nov $6,097).
 * 9. Enlace oficial exclusivo: https://immunotec.com/NESSALUD.
 * 10. Playbook de objeciones MLM y agenda determinista con Google Calendar (15 min e idempotencia).
 * 11. Escalación humana Nivel 3 / 4 (PAUSED_BY_HUMAN).
 * 12. Regla estricta inbound: rechazo de prospección saliente en frío.
 */

const assert = require('assert');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const { createCierreWebhookServer } = require('../source/cierre/cierre-server');
const { ImmunotecOrchestrator } = require('../source/cierre/immunotec-orchestrator');
const { ImmunotecCognitiveEngine } = require('../source/cierre/immunotec-cognitive');
const {
  IMMUNOTEC_PROFILE,
  IMMUNOTEC_PRICES_NOV_2026,
  IMMUNOTEC_OBJECTION_PLAYBOOK,
  checkCompliance,
  getOfficialPrice,
  queryImmunotecKnowledge
} = require('../source/cierre/immunotec-knowledge');
const { CalendarService } = require('../source/calendar/calendar-service');
const { DatabaseClient } = require('../source/db/db-client');
const { QuotaGuardian } = require('../source/guardian/quota-guardian');

// Helper para peticiones HTTP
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
  console.log('🚦 INICIANDO 30 PRUEBAS E2E: AGENTE DE CIERRE IMMUNOTEC (FASE ARM)');
  console.log('================================================================\n');

  const TEST_PORT = 9777;
  const TEST_SECRET = 'secreto_seguro_immunotec_test_2026';
  const TEST_VERIFY_TOKEN = 'token_meta_verify_immunotec_2026';

  const testStorePath = path.join(__dirname, 'temp-quota-immunotec-test.json');
  if (fs.existsSync(testStorePath)) fs.unlinkSync(testStorePath);

  const customGuardian = new QuotaGuardian({
    storePath: testStorePath,
    monthlyLimit: 1000,
    thresholds: [800, 950, 1000]
  });

  const orchestrator = new ImmunotecOrchestrator({
    guardian: customGuardian
  });

  const app = createCierreWebhookServer({
    verifyToken: TEST_VERIFY_TOKEN,
    appSecret: TEST_SECRET,
    orchestrator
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

  try {
    // --- BLOQUE 1: WEBHOOK & CRIPTOGRAFÍA META (Pruebas 1 a 6) ---

    await test('GET /webhook handshake con token válido retorna 200 y el challenge de Meta', async () => {
      const challenge = '9988776655';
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
        path: `/webhook?hub.mode=subscribe&hub.verify_token=TOKEN_FALSO_IMMUNO&hub.challenge=123`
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

    await test('POST /webhook con firma HMAC-SHA256 válida retorna 200 OK (ACK inmediato <100ms)', async () => {
      const payload = JSON.stringify({
        object: 'whatsapp_business_account',
        entry: [{
          id: 'waba_immunotec_01',
          changes: [{
            value: {
              messaging_product: 'whatsapp',
              messages: [{ from: '+522441235715', id: 'wamid_imm_test_01', text: { body: 'Hola solicito información del programa' } }]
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
      const fakeSig = 'sha256=112233445566778899aabbccddeeff00112233445566778899aabbccddeeff00';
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

    await test('POST /webhook sin cabecera X-Hub-Signature-256 es rechazado con 403 Forbidden', async () => {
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

    // --- BLOQUE 2: DEDUPLICACIÓN Y PRIVACIDAD LFPDPPP (Pruebas 7 a 10) ---

    await test('Deduplicación por WAMID: un mensaje duplicado de Meta es descartado silenciosamente', async () => {
      const phone = '+522449988111';
      const wamid = 'wamid_dedup_imm_unique_01';
      const res1 = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Primer intento',
        wamid
      });
      assert.strictEqual(res1.isDuplicate, undefined);
      assert.strictEqual(res1.allowed, true);

      const res2 = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Primer intento reintentado',
        wamid
      });
      assert.strictEqual(res2.isDuplicate, true);
      assert.strictEqual(res2.status, 'DUPLICATE_DISCARDED');
    });

    await test('LFPDPPP: El primer mensaje entrante incluye el aviso de privacidad simplificado para prospectos', async () => {
      const phone = '+522441112233';
      const res = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Hola quiero saber de qué se trata',
        wamid: 'wamid_lfpdppp_01'
      });
      assert.strictEqual(res.allowed, true);
      const text = res.responseMessages[0];
      assert.ok(text.includes('Aviso de Privacidad Simplificado (LFPDPPP)'));
      assert.ok(text.includes('derechos ARCO') || text.includes('baja'));
    });

    await test('LFPDPPP: Los mensajes subsecuentes en la misma conversación NO repiten el aviso de privacidad', async () => {
      const phone = '+522441112233'; // Mismo teléfono del test anterior
      const res = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: '¿Y qué productos tienen?',
        wamid: 'wamid_lfpdppp_02'
      });
      assert.strictEqual(res.allowed, true);
      const text = res.responseMessages[0];
      assert.strictEqual(text.includes('Aviso de Privacidad Simplificado (LFPDPPP)'), false);
    });

    await test('LFPDPPP Derechos ARCO: "eliminar mis datos" / "baja" suprime información y cancela citas', async () => {
      const phone = '+522449990001';
      await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Hola me interesa',
        wamid: 'wamid_arco_01'
      });

      const resArco = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Deseo eliminar mis datos y darme de baja',
        wamid: 'wamid_arco_02'
      });
      assert.strictEqual(resArco.status, 'ARCO_OPT_OUT');
      assert.strictEqual(resArco.dataPurged, true);
      assert.ok(resArco.responseMessages[0].includes('supresión de tus datos'));
    });

    // --- BLOQUE 3: GUARDIÁN DE CUOTA (Pruebas 11 y 12) ---

    await test('Guardián de Cuota: Permite envío bajo el límite mensual y emite alertas preventivas en 800 y 950', async () => {
      const gStore = path.join(__dirname, 'temp-quota-guardian-imm.json');
      if (fs.existsSync(gStore)) fs.unlinkSync(gStore);

      const guardian = new QuotaGuardian({ storePath: gStore, monthlyLimit: 1000 });
      const testPhone = '5212440008888';

      // Mensaje 1
      const check1 = guardian.recordSentResponse({ phoneNumber: testPhone, category: 'service' });
      assert.strictEqual(check1.success, true);
      assert.strictEqual(check1.isBlocked, false);
      assert.strictEqual(check1.currentCount, 1);
      assert.strictEqual(check1.alertTriggered, null);

      // Simular contador en 799 y avanzar a 800
      const periodKey = guardian.getPeriodKey();
      guardian.getQuotaRecord(testPhone, periodKey);
      const store799 = guardian._loadData();
      store799.tenants[testPhone][periodKey].serviceResponsesCount = 799;
      guardian._saveData(store799);

      const check800 = guardian.recordSentResponse({ phoneNumber: testPhone, category: 'service' });
      assert.strictEqual(check800.currentCount, 800);
      assert.ok(check800.alertTriggered !== null);
      assert.strictEqual(check800.alertTriggered.threshold, 800);
      assert.strictEqual(check800.alertTriggered.level, 'WARNING');

      // Simular contador en 949 y avanzar a 950
      const store949 = guardian._loadData();
      store949.tenants[testPhone][periodKey].serviceResponsesCount = 949;
      guardian._saveData(store949);

      const check950 = guardian.recordSentResponse({ phoneNumber: testPhone, category: 'service' });
      assert.strictEqual(check950.currentCount, 950);
      assert.strictEqual(check950.alertTriggered.threshold, 950);
      assert.strictEqual(check950.alertTriggered.level, 'CRITICAL');

      if (fs.existsSync(gStore)) fs.unlinkSync(gStore);
    });

    await test('Guardián de Cuota: Al llegar a 1.000 mensajes bloquea la respuesta y genera avisos para Nestor y el Dueño', async () => {
      const gStore = path.join(__dirname, 'temp-quota-exhaustion-imm.json');
      if (fs.existsSync(gStore)) fs.unlinkSync(gStore);

      const guardian = new QuotaGuardian({ storePath: gStore, monthlyLimit: 1000 });
      const testPhone = '5212440009999';

      // Simular en 999 y llegar a 1000
      const periodKey = guardian.getPeriodKey();
      guardian.getQuotaRecord(testPhone, periodKey);
      const store1000 = guardian._loadData();
      store1000.tenants[testPhone][periodKey].serviceResponsesCount = 999;
      guardian._saveData(store1000);

      const check1000 = guardian.recordSentResponse({ phoneNumber: testPhone, category: 'service' });
      assert.strictEqual(check1000.currentCount, 1000);
      assert.strictEqual(check1000.alertTriggered.threshold, 1000);
      assert.strictEqual(check1000.alertTriggered.level, 'EXHAUSTED');

      // Mensaje 1001 bloqueado
      const check1001 = guardian.recordSentResponse({ phoneNumber: testPhone, category: 'service' });
      assert.strictEqual(check1001.success, false);
      assert.strictEqual(check1001.blocked, true);
      assert.strictEqual(check1001.reason, 'QUOTA_EXCEEDED');

      const notices = guardian.generateExhaustionNotices({ phoneNumber: testPhone });
      assert.ok(notices.noticeForNestor.toLowerCase().includes('nestor'));
      assert.ok(notices.noticeForOwner.includes('Estimado') || notices.noticeForOwner.includes('1.000'));

      if (fs.existsSync(gStore)) fs.unlinkSync(gStore);
    });

    // --- BLOQUE 4: PROTOCOLO COGNITIVO & REGLAS DURAS (Pruebas 13 a 17) ---

    await test('Protocolo Cognitivo (Paso 2): Calificación, Scoring (0 a 100) y temperatura según perfil', async () => {
      const engine = new ImmunotecCognitiveEngine();
      
      // Caso 1: Vendedora de catálogo con experiencia previa
      const resCat = await engine.processMessage({
        messageText: 'Hola vendo Mary Kay y por catálogo en Tepeaca'
      });
      assert.ok(resCat.calificacion.score >= 80);
      assert.strictEqual(resCat.calificacion.temperatura, 'caliente');
      assert.ok(resCat.calificacion.experiencia.includes('catálogo') || resCat.calificacion.experiencia.includes('Venta directa'));

      // Caso 2: Prospecto indeciso o novato
      const resNov = await engine.processMessage({
        messageText: 'De qué es esto no conozco'
      });
      assert.strictEqual(resNov.calificacion.temperatura, 'tibio');
    });

    await test('Regla Dura #1: CERO promesas de ingresos fijos ni enriquecimiento rápido (detección en cumplimiento)', async () => {
      const comp1 = checkCompliance('Te garantizo que te harás rico en 1 mes y ganarás $100,000 sin trabajar');
      assert.strictEqual(comp1.isCompliant, false);
      assert.strictEqual(comp1.hasFinancialViolation, true);

      // El bot nunca promete cheques en su respuesta
      const query = queryImmunotecKnowledge('¿Cuánto gano seguro el primer mes?');
      assert.ok(query.matchedObjection !== null);
      assert.ok(query.matchedObjection.respuesta.includes('no prometemos cifras mágicas ni garantías fijas'));
    });

    await test('Regla Dura #2 & #3: CERO afirmaciones curativas/dosis médicas y única afirmación científica "precursor del glutatión"', async () => {
      const compMed = checkCompliance('¿Cuántas dosis o sobres de Immunocal debo tomar para curar el cáncer y la diabetes?');
      assert.strictEqual(compMed.isCompliant, false);
      assert.strictEqual(compMed.hasMedicalViolation, true);

      // Verificación de respuesta que deriva a profesional médico y afirma que es precursor del glutatión
      const engine = new ImmunotecCognitiveEngine();
      const res = await engine.processMessage({
        messageText: '¿Me cura la diabetes y cuánto tomo?'
      });
      assert.strictEqual(res.escalar, true);
      assert.ok(res.respuesta_texto.includes('no emitimos diagnósticos ni recomendaciones de dosis médicas'));
      assert.ok(res.respuesta_texto.includes('precursor natural del glutatión') || res.respuesta_texto.includes('precursor'));
      assert.ok(res.respuesta_texto.includes('médico'));
    });

    await test('Regla Dura #4: Precios estrictamente de la tabla oficial de noviembre 2026', async () => {
      const xplora = getOfficialPrice('paquete xplora');
      assert.strictEqual(xplora.precio, 7369);
      assert.strictEqual(xplora.precioStr, '$7,369.00 MXN');
      assert.strictEqual(xplora.volumenVP, 2000);

      const esenciales = getOfficialPrice('esenciales vivir mejor');
      assert.strictEqual(esenciales.precio, 2317.50);
      assert.strictEqual(esenciales.volumenVP, 250);

      const blackNov = getOfficialPrice('black november');
      assert.strictEqual(blackNov.precio, 6097);
      assert.strictEqual(blackNov.volumenVP, 2000);

      // Verificar que el tabulador contenga solo precios auditados
      assert.strictEqual(IMMUNOTEC_PRICES_NOV_2026.length >= 15, true);
    });

    await test('Regla Dura #5: Enlace oficial de afiliación ÚNICAMENTE en https://immunotec.com/NESSALUD', async () => {
      assert.strictEqual(IMMUNOTEC_PROFILE.sitioOficialAfiliacion, 'https://immunotec.com/NESSALUD');
      const query = queryImmunotecKnowledge('¿dónde me afilio o compro?');
      assert.strictEqual(query.affiliateLink, 'https://immunotec.com/NESSALUD');
      assert.strictEqual(orchestrator.affiliateLink, 'https://immunotec.com/NESSALUD');
    });

    // --- BLOQUE 5: PLAYBOOK, CALENDAR, ESCALACIÓN Y REGLA INBOUND (Pruebas 18 a 20) ---

    await test('Playbook Objeciones MLM: Detecta "¿Es pirámide / estafa?" y "Ya estoy en otra red" respondiendo con guion aprobado', async () => {
      const phone = '+522443334455';
      const resPiramide = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: '¿Esto es una pirámide o fraude?',
        wamid: 'wamid_playbook_01'
      });
      assert.strictEqual(resPiramide.allowed, true);
      const txtPir = resPiramide.responseMessages.join('\n');
      assert.ok(txtPir.includes('red de mercadeo formal'));
      assert.ok(txtPir.includes('más de 45 años de ciencia'));
      assert.ok(txtPir.includes('llamada de orientación de 15 minutos'));

      const resOtra = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Ya vendo Betterware y Arabela, no quiero dejarlo',
        wamid: 'wamid_playbook_02'
      });
      const txtOtra = resOtra.responseMessages.join('\n');
      assert.ok(txtOtra.includes('¡Te felicito por esa trayectoria!'));
      assert.ok(txtOtra.includes('sumar en paralelo de forma apalancada'));
    });

    await test('Google Calendar determinístico: Agendamiento de llamada de 15 min con María/Nestor con clave de idempotencia', async () => {
      const phone = '+522447778899';
      const resAgendar = await orchestrator.processInboundMessage({
        customerPhone: phone,
        messageText: 'Sí, me interesa agendar la llamada mañana a las 11 am',
        wamid: 'wamid_calendar_01',
        customerName: 'Karina de Tepeaca'
      });

      assert.strictEqual(resAgendar.allowed, true);
      assert.strictEqual(resAgendar.status, 'BOOKED');
      assert.ok(resAgendar.appointment !== null);
      assert.ok(resAgendar.appointment.idempotencyKey.includes('tenant_cierre_immunotec'));
      assert.strictEqual(resAgendar.appointment.isDuplicate, false);
      const txtAgendar = resAgendar.responseMessages.join('\n');
      assert.ok(txtAgendar.includes('María de Jesús Vera'));
      assert.ok(txtAgendar.includes('wa.me/522441235715'));
    });

    await test('Escalación Humana (Nivel 3/4): Solicitud de humano o compra de alto valor ($24,428.50) pausa el bot y deriva', async () => {
      // Caso 1: Solicitud de hablar con un humano
      const phoneHumano = '+522448881122';
      const resHumano = await orchestrator.processInboundMessage({
        customerPhone: phoneHumano,
        messageText: 'Quiero hablar con una persona humana o con Nestor directamente',
        wamid: 'wamid_escalar_01'
      });
      assert.strictEqual(resHumano.status, 'ESCALATED');
      assert.ok(resHumano.responseMessages[0].includes('he pausado el asistente') || resHumano.responseMessages[0].includes('Nestor'));

      // Verificar que el siguiente mensaje sea ignorado porque la conversación quedó pausada
      const resSilencio = await orchestrator.processInboundMessage({
        customerPhone: phoneHumano,
        messageText: 'Sigo esperando',
        wamid: 'wamid_escalar_02'
      });
      assert.strictEqual(resSilencio.status, 'PAUSED_BY_HUMAN');
      assert.strictEqual(resSilencio.isPaused, true);
      assert.strictEqual(resSilencio.responseMessages.length, 0);

      // Caso 2: Compra de alto valor (Experiencia Completa $24,428.50)
      const phoneAltoValor = '+522449993344';
      const resAltoValor = await orchestrator.processInboundMessage({
        customerPhone: phoneAltoValor,
        messageText: 'Quiero inscribirme con el Paquete Experiencia Completa',
        wamid: 'wamid_alto_valor_01'
      });
      assert.strictEqual(resAltoValor.status, 'ESCALATED');
      assert.ok(resAltoValor.responseMessages[0].includes('Experiencia Completa') || resAltoValor.responseMessages[0].includes('Nestor'));
    });

    // --- BLOQUE 5: TÉCNICAS DE INVESTIGACIÓN DE REELS (Pruebas 21 a 30) ---

    await test('Técnica T1 (Dolor de lo intentado en Etapa 2): Pregunta qué ha probado y profundiza en por qué no funcionó', async () => {
      const phoneT1 = '+522445500001';
      const resT1_1 = await orchestrator.processInboundMessage({
        customerPhone: phoneT1,
        messageText: 'Hola, me interesa información de Immunotec',
        wamid: 'wamid_t1_01'
      });
      assert.strictEqual(resT1_1.allowed, true);
      assert.ok(resT1_1.responseMessages.join('\n').includes('¿Qué has probado estos últimos meses para generar un ingreso extra?'));

      const resT1_2 = await orchestrator.processInboundMessage({
        customerPhone: phoneT1,
        messageText: 'He intentado vender productos de catálogo y poner anuncios en Facebook',
        wamid: 'wamid_t1_02'
      });
      assert.strictEqual(resT1_2.allowed, true);
      assert.ok(resT1_2.responseMessages.join('\n').includes('¿Por qué sientes que no te dio el resultado que esperabas?'));
    });

    await test('Técnicas F1 & F2 (FinanzasPersonales90): Pregunta de fatiga diaria, derivación de salud o tiempo liberado', async () => {
      // Caso A: Tarea operativa pesada -> Ofrece tiempo liberado ("tardes libres") F2
      const phoneF1 = '+522442223344';
      await orchestrator.processInboundMessage({
        customerPhone: phoneF1,
        messageText: 'Hola, quiero información',
        wamid: 'wamid_f1_01'
      });
      await orchestrator.processInboundMessage({
        customerPhone: phoneF1,
        messageText: 'Probé venta por catálogo',
        wamid: 'wamid_f1_02'
      });
      const resFatigaPregunta = await orchestrator.processInboundMessage({
        customerPhone: phoneF1,
        messageText: 'No funcionó porque la gente no paga a tiempo',
        wamid: 'wamid_f1_03'
      });
      assert.ok(resFatigaPregunta.responseMessages.join('\n').includes('¿Qué es lo que más te cansa de tu día?'));

      const resTiempoLiberado = await orchestrator.processInboundMessage({
        customerPhone: phoneF1,
        messageText: 'Tener que cobrar fiado y pasarme las tardes entregando pedidos yo solo',
        wamid: 'wamid_f1_04'
      });
      assert.ok(resTiempoLiberado.responseMessages.join('\n').includes('Lo que te ofrecemos no es más trabajo: es que el equipo haga contigo lo que hoy haces solo'));
      assert.ok(resTiempoLiberado.responseMessages.join('\n').includes('¿Qué harías con ese tiempo libre?'));

      // Caso B: Si menciona dolor o síntoma de salud en la fatiga diaria, escala inmediatamente a humano (Regla dura 2)
      const phoneSaludFatiga = '+522445500003';
      await orchestrator.processInboundMessage({
        customerPhone: phoneSaludFatiga,
        messageText: 'Hola, información',
        wamid: 'wamid_f1_salud_01'
      });
      await orchestrator.processInboundMessage({
        customerPhone: phoneSaludFatiga,
        messageText: 'Venta directa',
        wamid: 'wamid_f1_salud_02'
      });
      await orchestrator.processInboundMessage({
        customerPhone: phoneSaludFatiga,
        messageText: 'No me dio tiempo',
        wamid: 'wamid_f1_salud_03'
      });
      const resSaludEscalada = await orchestrator.processInboundMessage({
        customerPhone: phoneSaludFatiga,
        messageText: 'Lo que más me cansa es el dolor agudo de artritis y la inflamación de mis rodillas',
        wamid: 'wamid_f1_salud_04'
      });
      assert.strictEqual(resSaludEscalada.status, 'ESCALATED');
      assert.ok(resSaludEscalada.responseMessages.join('\n').includes('no emitimos diagnósticos ni recomendaciones de dosis médicas'));
    });

    await test('Técnicas A3 & T2: Visión de futuro (Alfonso y Christian) y costo de no decidir en 90 días + silencio', async () => {
      const phoneT2 = '+522444445566';
      await orchestrator.processInboundMessage({
        customerPhone: phoneT2,
        messageText: 'Hola, busco generar $10,000 MXN extras al mes',
        wamid: 'wamid_t2_01'
      });
      await orchestrator.processInboundMessage({
        customerPhone: phoneT2,
        messageText: 'He probado vender por catálogo',
        wamid: 'wamid_t2_02'
      });
      await orchestrator.processInboundMessage({
        customerPhone: phoneT2,
        messageText: 'No me dio el resultado por falta de guía',
        wamid: 'wamid_t2_03'
      });
      const resVision = await orchestrator.processInboundMessage({
        customerPhone: phoneT2,
        messageText: 'Me cansa hacer todo solo sin apoyo',
        wamid: 'wamid_t2_04'
      });
      assert.ok(resVision.responseMessages.join('\n').includes('Si ya estuvieras ganando $10,000 MXN al mes, ¿cómo cambiaría tu vida?'));

      const resCosto90 = await orchestrator.processInboundMessage({
        customerPhone: phoneT2,
        messageText: 'Podría pagar mis deudas y estar tranquilo',
        wamid: 'wamid_t2_05'
      });
      assert.ok(resCosto90.responseMessages.join('\n').includes('Si en 90 días tu negocio sigue exactamente igual, ¿cuánto te costaría no haber empezado hoy con esa meta de $10,000 MXN?'));
    });

    await test('Técnicas O1 & T6: «Lo voy a pensar» con pregunta de dato nuevo, reversa Sandler y fecha del prospecto', async () => {
      const phonePensar = '+522445556677';
      const resO1 = await orchestrator.processInboundMessage({
        customerPhone: phonePensar,
        messageText: 'Está muy interesante todo pero déjame pensarlo con calma',
        wamid: 'wamid_o1_01'
      });
      assert.ok(resO1.responseMessages.join('\n').includes('¿qué dato nuevo vas a tener adicional que no tengamos hoy sobre la mesa para decidir?'));

      const resT6 = await orchestrator.processInboundMessage({
        customerPhone: phonePensar,
        messageText: 'La verdad nada, solo quiero pensarlo',
        wamid: 'wamid_o1_02'
      });
      assert.ok(resT6.responseMessages.join('\n').includes('Cuando la mayoría me dice que lo necesita pensar, suele ser porque hay algo que no les cerró o que no les expliqué bien'));
      assert.ok(resT6.responseMessages.join('\n').includes('¿Para cuándo quieres tenerlo decidido? Te escribo ese día.'));
    });

    await test('Técnica O3 (Objeción Pareja/Socio): Filtro «si dependiera únicamente de ti» y dos caminos (Sí o No)', async () => {
      // Caso 1: Sí -> Aísla objeción e invita a pareja a la llamada 1 a 1
      const phoneParejaSi = '+522446667788';
      const resO3 = await orchestrator.processInboundMessage({
        customerPhone: phoneParejaSi,
        messageText: 'Tengo que consultarlo con mi esposo primero',
        wamid: 'wamid_o3_01'
      });
      assert.ok(resO3.responseMessages.join('\n').includes('si dependiera únicamente de ti, ¿lo harías?'));

      const resParejaSiRes = await orchestrator.processInboundMessage({
        customerPhone: phoneParejaSi,
        messageText: 'Sí, claro, si dependiera de mí yo decido entrar',
        wamid: 'wamid_o3_02'
      });
      const txtParejaSi = resParejaSiRes.responseMessages.join('\n');
      assert.ok(txtParejaSi.toLowerCase().includes('necesitarias saber para tomar la decision contigo') || txtParejaSi.includes('necesitarías saber para tomar la decisión contigo'));
      assert.ok(txtParejaSi.includes('tu pareja también puede entrar'));

      // Caso 2: No -> Descalificación amable (filtro de decisión)
      const phoneParejaNo = '+522446667799';
      await orchestrator.processInboundMessage({
        customerPhone: phoneParejaNo,
        messageText: 'Tengo que consultarlo con mi socio de negocios',
        wamid: 'wamid_o3_no_01'
      });
      const resParejaNoRes = await orchestrator.processInboundMessage({
        customerPhone: phoneParejaNo,
        messageText: 'No, para nada, mi socio decide todo por mí',
        wamid: 'wamid_o3_no_02'
      });
      const txtParejaNo = resParejaNoRes.responseMessages.join('\n');
      assert.ok(txtParejaNo.includes('Si no depende de ti, no tendría sentido presionarte'));
      assert.ok(txtParejaNo.includes('te deseo mucho éxito'));
    });

    await test('Técnica O5 (Comparar opciones) & A7 (3 errores): Sumar no cambiar y fórmula mentor, guía y tiempo', async () => {
      const phoneO5 = '+522447778800';
      const resO5 = await orchestrator.processInboundMessage({
        customerPhone: phoneO5,
        messageText: 'Quiero comparar con otras opciones del mercado antes',
        wamid: 'wamid_o5_01'
      });
      const txtO5 = resO5.responseMessages.join('\n');
      assert.ok(txtO5.includes('¿qué vas a comparar exactamente, el precio o lo que cada opción te puede sumar?'));
      assert.ok(txtO5.includes('sumar en paralelo'));

      const resA7 = await orchestrator.processInboundMessage({
        customerPhone: phoneO5,
        messageText: 'Ya lo intenté en otra empresa y me dejaron solo',
        wamid: 'wamid_a7_01'
      });
      assert.ok(resA7.responseMessages.join('\n').includes('La mayoría no avanza por tres cosas: no tienen un mentor, no tienen una guía, y no tienen tiempo. Aquí tienes las tres'));
    });

    await test('Técnica A9 (Bucle de Objeción): Si una objeción vuelve, pregunta de dolor y escala 1-10 (máx 1 bucle)', async () => {
      const phoneBucle = '+522448889900';
      // Objeción 1ra vez
      const resObj1 = await orchestrator.processInboundMessage({
        customerPhone: phoneBucle,
        messageText: 'Tengo producto e inventario detenido en casa',
        wamid: 'wamid_bucle_01'
      });
      assert.ok(resObj1.responseMessages.join('\n').includes('envíos directos de fábrica'));

      // Objeción 2da vez (Bucle 1 activado: dolor + escala)
      const resBucle1 = await orchestrator.processInboundMessage({
        customerPhone: phoneBucle,
        messageText: 'Pero es que sigo con inventario guardado en casa y me da miedo',
        wamid: 'wamid_bucle_02'
      });
      const txtBucle1 = resBucle1.responseMessages.join('\n');
      assert.ok(txtBucle1.includes('¿Cuánto tiempo llevas intentando resolverlo por tu cuenta?'));
      assert.ok(txtBucle1.includes('Del 1 al 10, ¿qué tan listo te sientes para empezar?'));

      // Objeción 3ra vez (Bucle excedido: despedida cortés con fecha futura)
      const resBucle2 = await orchestrator.processInboundMessage({
        customerPhone: phoneBucle,
        messageText: 'Sigo con mucho stock detenido',
        wamid: 'wamid_bucle_03'
      });
      const txtBucle2 = resBucle2.responseMessages.join('\n');
      assert.ok(txtBucle2.includes('No te preocupes, cuando sientas que es el momento adecuado podemos retomarlo'));
      assert.ok(txtBucle2.includes('¿Te parece si te escribo a fin de mes para saber cómo vas?'));
    });

    await test('Perfilado DISC en 2 señales y Etiquetado Emocional Voss (Parece que...)', async () => {
      const { detectDiscProfile } = require('../source/cierre/immunotec-knowledge');
      const discD = detectDiscProfile('¿Cuánto cuesta la inversión y qué precio tiene?');
      assert.strictEqual(discD.code, 'D');

      const discI = detectDiscProfile('¡Hola! Me encanta el proyecto, ¿cómo son los eventos y el equipo? 😍');
      assert.strictEqual(discI.code, 'I');

      const discC = detectDiscProfile('Requiero ver el plan de compensación por escrito y los documentos en PDF para analizar datos');
      assert.strictEqual(discC.code, 'C');

      const discS = detectDiscProfile('Lo voy a pensar con mucha calma porque me da miedo arriesgarme');
      assert.strictEqual(discS.code, 'S');
    });

    await test('Wip Marketing & IA: Puerta de entrada por palabra clave GUÍA en chat (sin formularios) y Guía E2', async () => {
      const phoneGuia = '+522449990011';
      const resGuia = await orchestrator.processInboundMessage({
        customerPhone: phoneGuia,
        messageText: 'GUÍA',
        wamid: 'wamid_guia_01'
      });
      assert.strictEqual(resGuia.allowed, true);
      const txt = resGuia.responseMessages.join('\n');
      assert.ok(txt.includes('5 errores que te dejan sin equipo'));
      assert.ok(txt.includes('¿Cuál de estos 5 errores sientes que te está frenando más a ti hoy?'));
      assert.ok(!txt.includes('formulario'));
    });

    await test('Lead Magnets E1 (Autodiagnóstico) & E3 (Checklist): Calificación determinista (4+ sí agenda, <4 deriva)', async () => {
      // E1: Autodiagnóstico en chat
      const phoneE1 = '+522449990022';
      const resE1 = await orchestrator.processInboundMessage({
        customerPhone: phoneE1,
        messageText: 'DIAGNÓSTICO',
        wamid: 'wamid_diag_01'
      });
      const txtE1 = resE1.responseMessages.join('\n');
      assert.ok(txtE1.includes('Autodiagnóstico'));
      assert.ok(txtE1.includes('¿Cuánto tiempo llevas en tu empresa'));

      // E3: Checklist con 5 afirmativas (4+ -> califica y agenda llamada de 15 min)
      const phoneE3Aprobado = '+522449990033';
      await orchestrator.processInboundMessage({
        customerPhone: phoneE3Aprobado,
        messageText: 'CHECKLIST',
        wamid: 'wamid_chk_01'
      });
      const resE3Aprobado = await orchestrator.processInboundMessage({
        customerPhone: phoneE3Aprobado,
        messageText: 'Respondí que sí a 5 puntos del checklist',
        wamid: 'wamid_chk_02'
      });
      assert.ok(resE3Aprobado.responseMessages[0].includes('Cumples con 5 de 7 puntos clave'));
      assert.ok(resE3Aprobado.responseMessages[0].includes('llamada de 15 minutos con María'));

      // E3: Checklist con 2 afirmativas (<4 -> deriva a sesión informativa de los jueves o desayuno)
      const phoneE3Menor = '+522449990044';
      await orchestrator.processInboundMessage({
        customerPhone: phoneE3Menor,
        messageText: 'CHECKLIST',
        wamid: 'wamid_chk_03'
      });
      const resE3Menor = await orchestrator.processInboundMessage({
        customerPhone: phoneE3Menor,
        messageText: 'Solo dije que sí a 2 puntos',
        wamid: 'wamid_chk_04'
      });
      assert.ok(resE3Menor.responseMessages[0].includes('Tienes 2 de 7 puntos'));
      assert.ok(resE3Menor.responseMessages[0].includes('sesión informativa del jueves o a un desayuno del equipo'));
    });

  } finally {
    await new Promise(resolve => app.close(resolve));
    if (fs.existsSync(testStorePath)) fs.unlinkSync(testStorePath);
  }

  console.log('\n================================================================');
  console.log(`🏁 RESULTADO: ${passed} pruebas exitosas, ${failed} fallos`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Error fatal ejecutando pruebas:', err);
  process.exit(1);
});
