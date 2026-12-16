/**
 * tests/quota-guardian.test.js
 * 
 * SUITE DE PRUEBAS AUTOMATIZADAS DEL GUARDIÁN DE CUOTA (WHATSAPP BUSINESS)
 * 
 * Verificaciones:
 * 1. Contador persistente en archivo JSON local por número y mes calendario.
 * 2. Validador determinístico: bloqueo de envíos al llegar a 1.000 mensajes.
 * 3. Supervisor de alertas preventivas en 800 (80%), 950 (95%) y 1.000 (100%).
 * 4. Generación de avisos oficiales para Nestor y para el Dueño del negocio al llegar a 1.000.
 * 5. Bloqueo estricto de campañas de marketing durante la prueba de cuota gratuita.
 * 6. Reinicio automático de cuota el día 1 del siguiente mes calendario.
 * 7. Reanudación mediante autorización expresa (override de Nestor o dueño).
 * 8. Envoltorio guardAndSend: cancelación determinística de envío antes de Meta API.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { QuotaGuardian } = require('../source/guardian/quota-guardian');

// Ruta temporal aislada para pruebas
const TEST_STORE_PATH = path.join(__dirname, 'temp-quota-test.json');

// Helper para limpiar entorno de prueba
function cleanTestStore() {
  if (fs.existsSync(TEST_STORE_PATH)) {
    fs.unlinkSync(TEST_STORE_PATH);
  }
}

async function runAllTests() {
  console.log('\n=============================================================');
  console.log('🛡️  INICIANDO SUITE DE PRUEBAS: GUARDIÁN DE CUOTA WHATSAPP');
  console.log('=============================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function runTest(name, fn) {
    totalTests++;
    try {
      fn();
      passedTests++;
      console.log(`  ✅ [PASS ${passedTests}/${totalTests}] ${name}`);
    } catch (err) {
      console.error(`  ❌ [FAIL ${totalTests}] ${name}`);
      console.error(`     Error: ${err.message}`);
      throw err;
    }
  }

  async function runAsyncTest(name, fn) {
    totalTests++;
    try {
      await fn();
      passedTests++;
      console.log(`  ✅ [PASS ${passedTests}/${totalTests}] ${name}`);
    } catch (err) {
      console.error(`  ❌ [FAIL ${totalTests}] ${name}`);
      console.error(`     Error: ${err.message}`);
      throw err;
    }
  }

  // Pre-test cleanup
  cleanTestStore();
  process.env.NODE_ENV = 'test-quiet';

  try {
    // -------------------------------------------------------------
    // PRUEBA 1: Inicialización y persistencia en archivo JSON local
    // -------------------------------------------------------------
    runTest('1. Inicializa el archivo JSON local de persistencia con estructura correcta', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      assert.strictEqual(fs.existsSync(TEST_STORE_PATH), true, 'El archivo JSON debe existir en disco');
      
      const content = JSON.parse(fs.readFileSync(TEST_STORE_PATH, 'utf8'));
      assert.ok(content.tenants, 'Debe contener la clave tenants');
      assert.ok(content._meta, 'Debe contener metadatos');
      assert.strictEqual(content._meta.version, '1.0.0');
    });

    // -------------------------------------------------------------
    // PRUEBA 2: Contador de respuestas de servicio y persistencia
    // -------------------------------------------------------------
    runTest('2. Incrementa el contador persistente de respuestas de servicio', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212431002001';
      const period = '2026-11';
      const testDate = new Date('2026-11-13T10:00:00Z');

      const checkInitial = guardian.canSendResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(checkInitial.allowed, true);
      assert.strictEqual(checkInitial.currentCount, 0);
      assert.strictEqual(checkInitial.remaining, 1000);

      // Registrar 3 respuestas
      guardian.recordSentResponse({ phoneNumber: phone, date: testDate });
      guardian.recordSentResponse({ phoneNumber: phone, date: testDate });
      const result3 = guardian.recordSentResponse({ phoneNumber: phone, date: testDate });

      assert.strictEqual(result3.currentCount, 3);
      assert.strictEqual(result3.remaining, 997);

      // Comprobar persistencia directa en el JSON físico
      const raw = JSON.parse(fs.readFileSync(TEST_STORE_PATH, 'utf8'));
      const rec = raw.tenants[phone][period];
      assert.strictEqual(rec.serviceResponsesCount, 3, 'El contador debe persistirse en el archivo JSON');
    });

    // -------------------------------------------------------------
    // PRUEBA 3: Aislamiento estricto por número de WhatsApp
    // -------------------------------------------------------------
    runTest('3. Aislamiento por número de WhatsApp (número A no afecta a número B)', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phoneA = '5212431002001';
      const phoneB = '5212439998888';
      const testDate = new Date('2026-11-13T10:00:00Z');

      const checkA = guardian.canSendResponse({ phoneNumber: phoneA, date: testDate });
      const checkB = guardian.canSendResponse({ phoneNumber: phoneB, date: testDate });

      assert.strictEqual(checkA.currentCount, 3, 'Teléfono A tiene 3 mensajes registrados');
      assert.strictEqual(checkB.currentCount, 0, 'Teléfono B debe estar en 0');
      assert.strictEqual(checkB.remaining, 1000);
    });

    // -------------------------------------------------------------
    // PRUEBA 4: Bloqueo inquebrantable de campañas de marketing
    // -------------------------------------------------------------
    runTest('4. Bloqueo estricto de campañas de marketing durante la prueba de cuota gratuita', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH, allowMarketing: false });
      const phone = '5212431002001';
      const testDate = new Date('2026-11-13T10:00:00Z');

      const checkMarketing = guardian.canSendResponse({
        phoneNumber: phone,
        category: 'marketing',
        date: testDate
      });

      assert.strictEqual(checkMarketing.allowed, false, 'Las campañas de marketing no deben ser permitidas');
      assert.strictEqual(checkMarketing.reason, 'MARKETING_MESSAGES_PROHIBITED_IN_TRIAL');

      // Registrar intento y verificar que no aumenta serviceResponsesCount
      const attempt = guardian.recordSentResponse({
        phoneNumber: phone,
        category: 'marketing',
        date: testDate
      });
      assert.strictEqual(attempt.success, false);
      assert.strictEqual(attempt.blocked, true);

      const checkService = guardian.canSendResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(checkService.currentCount, 3, 'El contador de servicio no debe incrementarse');
    });

    // -------------------------------------------------------------
    // PRUEBA 5: Supervisor - Alerta preventiva en 800 mensajes (80%)
    // -------------------------------------------------------------
    runTest('5. Supervisor detecta y emite alerta preventiva al alcanzar 800 mensajes (80%)', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212438000000';
      const testDate = new Date('2026-11-13T12:00:00Z');

      // Simular conteo en 799
      const data = guardian._loadData();
      guardian.getQuotaRecord(phone, '2026-11');
      const store = guardian._loadData();
      store.tenants[phone]['2026-11'].serviceResponsesCount = 799;
      guardian._saveData(store);

      // Enviar mensaje 800
      const res = guardian.recordSentResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(res.currentCount, 800);
      assert.ok(res.alertTriggered, 'Debe detonar alerta al llegar a 800');
      assert.strictEqual(res.alertTriggered.threshold, 800);
      assert.strictEqual(res.alertTriggered.level, 'WARNING');
      assert.strictEqual(res.alertTriggered.percentage, 80);

      // Comprobar que en mensaje 801 no re-emite la alerta ya disparada
      const res801 = guardian.recordSentResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(res801.currentCount, 801);
      assert.strictEqual(res801.alertTriggered, null, 'No debe re-emitir alerta 800 duplicada');
    });

    // -------------------------------------------------------------
    // PRUEBA 6: Supervisor - Alerta crítica en 950 mensajes (95%)
    // -------------------------------------------------------------
    runTest('6. Supervisor detecta y emite alerta crítica al alcanzar 950 mensajes (95%)', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212438000000';
      const testDate = new Date('2026-11-13T13:00:00Z');

      // Avanzar conteo a 949
      const store = guardian._loadData();
      store.tenants[phone]['2026-11'].serviceResponsesCount = 949;
      guardian._saveData(store);

      // Mensaje 950
      const res950 = guardian.recordSentResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(res950.currentCount, 950);
      assert.ok(res950.alertTriggered, 'Debe detonar alerta al llegar a 950');
      assert.strictEqual(res950.alertTriggered.threshold, 950);
      assert.strictEqual(res950.alertTriggered.level, 'CRITICAL');
      assert.strictEqual(res950.alertTriggered.percentage, 95);
    });

    // -------------------------------------------------------------
    // PRUEBA 7: Límite 1.000 mensajes, bloqueo y generación de avisos
    // -------------------------------------------------------------
    runTest('7. Al llegar a 1.000 mensajes, bloquea respuestas y genera avisos para Nestor y el Dueño', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212438000000';
      const testDate = new Date('2026-11-13T14:00:00Z');

      // Avanzar conteo a 999
      const store = guardian._loadData();
      store.tenants[phone]['2026-11'].serviceResponsesCount = 999;
      guardian._saveData(store);

      // Enviar mensaje 1.000
      const res1000 = guardian.recordSentResponse({
        phoneNumber: phone,
        date: testDate,
        ownerName: 'Dr. Roberto Anglo'
      });

      assert.strictEqual(res1000.currentCount, 1000);
      assert.strictEqual(res1000.isBlocked, true, 'El bot debe marcarse como bloqueado al llegar a 1.000');
      assert.strictEqual(res1000.remaining, 0);
      assert.ok(res1000.notices, 'Debe generar el paquete de avisos');
      assert.ok(res1000.notices.noticeForNestor.includes('NESTOR'), 'El aviso debe contener mensaje para Nestor');
      assert.ok(res1000.notices.noticeForNestor.includes('1000'), 'El aviso debe indicar los 1000 mensajes');
      assert.ok(res1000.notices.noticeForOwner.includes('Dr. Roberto Anglo'), 'El aviso para el dueño debe ser personalizado');
      assert.ok(res1000.notices.noticeForOwner.includes('1.000 respuestas de servicio gratuitas'));
    });

    // -------------------------------------------------------------
    // PRUEBA 8: Validador bloquea mensaje 1.001+ (canSendResponse = false)
    // -------------------------------------------------------------
    runTest('8. Validador rechaza estrictamente respuestas automáticas posteriores al límite de 1.000', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212438000000';
      const testDate = new Date('2026-11-13T14:05:00Z');

      const check = guardian.canSendResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(check.allowed, false, 'No debe permitir enviar más respuestas');
      assert.strictEqual(check.reason, 'QUOTA_EXCEEDED');
      assert.strictEqual(check.isBlocked, true);
      assert.strictEqual(check.remaining, 0);

      // Intentar forzar registro de mensaje 1.001
      const blockedAttempt = guardian.recordSentResponse({ phoneNumber: phone, date: testDate });
      assert.strictEqual(blockedAttempt.success, false);
      assert.strictEqual(blockedAttempt.blocked, true);
      assert.strictEqual(blockedAttempt.reason, 'QUOTA_EXCEEDED');

      // Verificar que el contador físico no supera 1.000
      const rec = guardian.getQuotaRecord(phone, '2026-11');
      assert.strictEqual(rec.serviceResponsesCount, 1000);
    });

    // -------------------------------------------------------------
    // PRUEBA 9: Reinicio automático de cuota el día 1 del siguiente mes
    // -------------------------------------------------------------
    runTest('9. El contador se reinicia automáticamente en 0 el día 1 del siguiente mes calendario', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212438000000';
      
      // Fecha en el mes siguiente: 1 de Diciembre de 2026
      const nextMonthDate = new Date('2026-12-01T08:00:00Z');

      // El mes actual (2026-11) sigue bloqueado
      const checkNov = guardian.canSendResponse({ phoneNumber: phone, date: new Date('2026-11-30T23:59:59Z') });
      assert.strictEqual(checkNov.allowed, false, 'Noviembre debe seguir bloqueado en 1000');

      // El nuevo mes (2026-12) inicia en 0 y está desbloqueado
      const checkDec = guardian.canSendResponse({ phoneNumber: phone, date: nextMonthDate });
      assert.strictEqual(checkDec.allowed, true, 'Diciembre debe permitir envíos automáticamente');
      assert.strictEqual(checkDec.currentCount, 0, 'Diciembre debe comenzar con contador en 0');
      assert.strictEqual(checkDec.remaining, 1000);
      assert.strictEqual(checkDec.period, '2026-12');

      // Registrar respuesta en Diciembre
      const resDec = guardian.recordSentResponse({ phoneNumber: phone, date: nextMonthDate });
      assert.strictEqual(resDec.currentCount, 1);
      assert.strictEqual(resDec.remaining, 999);
    });

    // -------------------------------------------------------------
    // PRUEBA 10: Reanudación con autorización expresa (Override de Nestor)
    // -------------------------------------------------------------
    runTest('10. Reanudación inmediata mediante autorización expresa (Override)', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212438000000';
      const novDate = new Date('2026-11-15T10:00:00Z');

      // Noviembre está bloqueado en 1.000
      const checkPre = guardian.canSendResponse({ phoneNumber: phone, date: novDate });
      assert.strictEqual(checkPre.allowed, false);

      // Nestor otorga autorización expresa
      const auth = guardian.authorizeOverride({
        phoneNumber: phone,
        authorizedBy: 'Nestor',
        reason: 'Ampliación autorizada para evento especial del cliente',
        period: '2026-11'
      });
      assert.strictEqual(auth.success, true);
      assert.strictEqual(auth.override.active, true);

      // Ahora canSendResponse debe permitir el envío
      const checkPost = guardian.canSendResponse({ phoneNumber: phone, date: novDate });
      assert.strictEqual(checkPost.allowed, true);
      assert.strictEqual(checkPost.reason, 'AUTHORIZED_OVERRIDE');

      // Se puede enviar un mensaje adicional
      const resOverride = guardian.recordSentResponse({ phoneNumber: phone, date: novDate });
      assert.strictEqual(resOverride.success, true);
      assert.strictEqual(resOverride.currentCount, 1001);

      // Revocar autorización
      guardian.revokeOverride({ phoneNumber: phone, period: '2026-11' });
      const checkRevoked = guardian.canSendResponse({ phoneNumber: phone, date: novDate });
      assert.strictEqual(checkRevoked.allowed, false, 'Tras revocar, debe volver a estar bloqueado');
    });

    // -------------------------------------------------------------
    // PRUEBA 11: Envoltorio determinístico guardAndSend cancela envío
    // -------------------------------------------------------------
    await runAsyncTest('11. guardAndSend cancela determinísticamente la ejecución de sendFn si no hay cuota', async () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212437777777';
      const testDate = new Date('2026-11-13T16:00:00Z');

      let sendFnCalled = false;
      const mockSendFn = async (msg) => {
        sendFnCalled = true;
        return { messageId: 'wamid.mock_123', status: 'sent' };
      };

      // Simular que el teléfono ya llegó a 1.000
      const store = guardian._loadData();
      guardian.getQuotaRecord(phone, '2026-11');
      const loaded = guardian._loadData();
      loaded.tenants[phone]['2026-11'].serviceResponsesCount = 1000;
      loaded.tenants[phone]['2026-11'].isBlocked = true;
      guardian._saveData(loaded);

      const result = await guardian.guardAndSend({
        phoneNumber: phone,
        category: 'service',
        message: 'Hola, confirmamos su cita',
        sendFn: mockSendFn,
        date: testDate
      });

      assert.strictEqual(result.sent, false, 'No debe haberse enviado');
      assert.strictEqual(result.blocked, true);
      assert.strictEqual(result.reason, 'QUOTA_EXCEEDED');
      assert.strictEqual(sendFnCalled, false, 'sendFn JAMÁS debió ser invocada');
    });

    // -------------------------------------------------------------
    // PRUEBA 12: guardAndSend ejecuta sendFn cuando hay cuota disponible
    // -------------------------------------------------------------
    await runAsyncTest('12. guardAndSend ejecuta sendFn con éxito cuando hay cuota disponible', async () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212435555555';
      const testDate = new Date('2026-11-13T16:30:00Z');

      let executedMessage = null;
      const mockSendFn = async (msg) => {
        executedMessage = msg;
        return { messageId: 'wamid.mock_456', status: 'delivered' };
      };

      const result = await guardian.guardAndSend({
        phoneNumber: phone,
        category: 'service',
        message: 'Su cita ha sido confirmada para las 10:00 AM',
        sendFn: mockSendFn,
        date: testDate
      });

      assert.strictEqual(result.sent, true);
      assert.strictEqual(result.blocked, false);
      assert.strictEqual(executedMessage, 'Su cita ha sido confirmada para las 10:00 AM');
      assert.strictEqual(result.quotaStatus.currentCount, 1);
      assert.strictEqual(result.quotaStatus.remaining, 999);
    });

    // -------------------------------------------------------------
    // PRUEBA 13: Registro de logs estructurado del supervisor
    // -------------------------------------------------------------
    runTest('13. Supervisor registra logs y eventos en historial interno estructurado', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      // Generar evento para el supervisor
      guardian.recordSentResponse({ phoneNumber: '5212431234567', category: 'marketing' });
      const logs = guardian.getLogs();
      assert.ok(Array.isArray(logs), 'Los logs deben ser un arreglo');
      assert.ok(logs.length > 0, 'Debe haber logs registrados por las operaciones del supervisor');
      const hasSecurityAlert = logs.some(l => l.level === 'SECURITY_ALERT' || l.level === 'WARNING' || l.level === 'QUOTA_EXHAUSTED');
      assert.strictEqual(hasSecurityAlert, true, 'Debe registrar niveles de severidad estructurados');
    });

    // -------------------------------------------------------------
    // PRUEBA 14: Reinicio manual mediante resetMonthlyQuota
    // -------------------------------------------------------------
    runTest('14. Función resetMonthlyQuota reinicia el registro de cuota a cero', () => {
      const guardian = new QuotaGuardian({ storePath: TEST_STORE_PATH });
      const phone = '5212435555555';
      const period = '2026-11';

      const resetRec = guardian.resetMonthlyQuota(phone, period);
      assert.strictEqual(resetRec.serviceResponsesCount, 0);
      assert.strictEqual(resetRec.isBlocked, false);
      assert.strictEqual(resetRec.alertsTriggered.length, 0);

      const check = guardian.canSendResponse({ phoneNumber: phone });
      assert.strictEqual(check.allowed, true);
      assert.strictEqual(check.currentCount, 0);
      assert.strictEqual(check.remaining, 1000);
    });

    console.log('\n=============================================================');
    console.log(`🎉 SUITE FINALIZADA: ${passedTests}/${totalTests} PRUEBAS EN VERDE (0 FALLOS)`);
    console.log('=============================================================\n');

  } finally {
    cleanTestStore();
  }
}

if (require.main === module) {
  runAllTests().catch((err) => {
    console.error('Fallo en la suite de pruebas del Guardián:', err);
    process.exit(1);
  });
}

module.exports = { runAllTests };
