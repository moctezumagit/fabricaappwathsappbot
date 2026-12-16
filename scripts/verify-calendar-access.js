/**
 * scripts/verify-calendar-access.js
 * Verificador Determinístico de Conectividad y Permisos de Google Calendar
 * (Tenant: tenant_cierre_immunotec - 2e5989792e7fb4d7844094885f569ea5cc222895139fb4d70fe91256bb8885d7@group.calendar.google.com)
 */

const { CalendarService } = require('../source/calendar/calendar-service');

async function main() {
  console.log('================================================================');
  console.log('📅 VERIFICACIÓN GOOGLE CALENDAR: BOT DE CIERRE IMMUNOTEC');
  console.log('================================================================\n');

  const calendarService = new CalendarService({
    tenantId: 'tenant_cierre_immunotec',
    slotMinutes: 15,
    resourceName: 'Llamada Orientación 15m - María / Nestor'
  });

  console.log('1. Parámetros del Tenant:');
  console.log('   - Tenant ID:     ', calendarService.tenantId);
  console.log('   - Calendar ID:   ', calendarService.calendarId);
  console.log('   - Recurso:       ', calendarService.resourceName);
  console.log('   - Duración Slot: ', calendarService.slotMinutes, 'minutos');
  console.log('   - Service Account:', calendarService.serviceAccount ? 'Encontrado' : 'NO configurado en entorno');

  console.log('\n2. Verificando Acceso / Lectura en Google Calendar API:');
  const result = await calendarService.verifyGoogleCalendarAccess();

  console.log('   - Conectado:       ', result.connected);
  console.log('   - Código / Razón:  ', result.reason || 'OK');
  console.log('   - Mensaje:         ', result.message);
  if (result.serviceAccountEmail) {
    console.log('   - Email SA:        ', result.serviceAccountEmail);
  }

  console.log('\n3. Prueba de Agendamiento Local Determinista (Idempotencia & Prevención de Colisiones):');
  const appt1 = await calendarService.createAppointment({
    leadId: 'lead_test_orientacion_01',
    customerName: 'Karina de Tepeaca',
    customerPhone: '+522441112233',
    serviceName: 'Llamada de Orientación 1 a 1 (15 min)',
    requestedTime: 'Mañana a las 11:00 AM'
  });
  console.log('   - Cita 1 agendada:', appt1.success, '| Event ID:', appt1.event?.id, '| Duración:', appt1.event?.durationMinutes, 'min');

  // Intento duplicado (Idempotente)
  const appt1Dup = await calendarService.createAppointment({
    leadId: 'lead_test_orientacion_01',
    customerName: 'Karina de Tepeaca',
    customerPhone: '+522441112233',
    serviceName: 'Llamada de Orientación 1 a 1 (15 min)',
    requestedTime: 'Mañana a las 11:00 AM'
  });
  console.log('   - Cita duplicada rechazada/idempotente:', appt1Dup.isDuplicate === true);

  // Intento de empalme en el mismo horario
  const apptCollision = await calendarService.createAppointment({
    leadId: 'lead_test_orientacion_02',
    customerName: 'Carlos Benítez',
    customerPhone: '+522449998877',
    serviceName: 'Llamada de Orientación 1 a 1 (15 min)',
    requestedTime: 'Mañana a las 11:00 AM'
  });
  console.log('   - Colisión prevenida exitosamente:', apptCollision.conflict === true);
  console.log('   - Sugerencia libre sugerida:', apptCollision.suggestedStart?.toISOString());

  console.log('\n================================================================');
  console.log('🏁 RESULTADO VERIFICACIÓN CALENDARIO:');
  if (result.connected) {
    console.log('   ✅ CONECTADO EN PRODUCCIÓN A GOOGLE CALENDAR');
  } else {
    console.log('   ⚠️  MODO DETERMINISTA LOCAL ACTIVO (Requiere acción de Nestor para vincular Google Cloud)');
    console.log('   Motivo:', result.reason);
  }
  console.log('================================================================\n');

  return result;
}

if (require.main === module) {
  main().catch(err => {
    console.error('Error fatal:', err);
    process.exit(1);
  });
}

module.exports = { main };
