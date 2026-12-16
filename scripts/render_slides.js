const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const slidesDir = path.resolve('presentacion-t17/slides');
if (!fs.existsSync(slidesDir)) fs.mkdirSync(slidesDir, { recursive: true });

function createHtml(title, subtitle, badge, contentHtml, footerText) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  body { width: 1920px; height: 1080px; background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; padding: 70px 100px; overflow: hidden; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; }
  .logo-box { display: flex; align-items: center; gap: 20px; }
  .logo-icon { width: 64px; height: 64px; background: linear-gradient(135deg, #10b981, #06b6d4); border-radius: 18px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 28px; color: white; shadow: 0 10px 25px rgba(16,185,129,0.3); }
  .logo-text h1 { font-size: 32px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
  .logo-text p { font-size: 18px; color: #94a3b8; }
  .badge { background: rgba(239, 68, 68, 0.15); border: 2px solid rgba(239, 68, 68, 0.4); color: #f87171; padding: 10px 24px; border-radius: 9999px; font-size: 18px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .badge-success { background: rgba(16, 185, 129, 0.15); border: 2px solid rgba(16, 185, 129, 0.4); color: #34d399; }
  .content { flex: 1; display: flex; flex-direction: column; justify-content: center; margin: 40px 0; }
  .footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #1e293b; padding-top: 25px; color: #64748b; font-size: 18px; font-weight: 500; }
  .footer .tag { color: #38bdf8; font-weight: 600; }
</style>
</head>
<body>
  <div class="header">
    <div class="logo-box">
      <div class="logo-icon">ARM</div>
      <div class="logo-text">
        <h1>${title}</h1>
        <p>${subtitle}</p>
      </div>
    </div>
    <div class="badge ${badge.includes('EXITO') || badge.includes('SOLUCIÓN') || badge.includes('PILOTO') ? 'badge-success' : ''}">${badge}</div>
  </div>

  <div class="content">
    ${contentHtml}
  </div>

  <div class="footer">
    <div>${footerText}</div>
    <div class="tag">Fábrica de Agentes ARM para WhatsApp • Validación de Campo</div>
  </div>
</body>
</html>`;
}

// 1. PIMA DOLOR
const pimaDolor = createHtml(
  'Auditoría Mystery Shopper • Taller Mecánico PIMA',
  'Caso Real Detectado: 11 Noviembre 2026 — 20:54 hrs',
  '🚨 Fuga de Prospecto Detectada',
  `
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
    <div style="background: #1e293b; border-radius: 24px; padding: 36px; border: 1px solid #334155;">
      <div style="color: #38bdf8; font-size: 20px; font-weight: 700; margin-bottom: 16px;">📲 Mensaje del Conductor (20:54 hrs)</div>
      <div style="background: #0f172a; padding: 22px; border-radius: 16px; font-size: 22px; line-height: 1.5; color: #e2e8f0; border-left: 4px solid #38bdf8;">
        «Sentra que vibra al frenar + Check Engine prendido. ¿Diagnóstico por escáner mañana? ¿A qué hora llegar para no tardar?»
      </div>
      <div style="margin-top: 20px; color: #94a3b8; font-size: 18px;">
        👤 Prospecto calificado con falla mecánica urgente fuera de horario laboral.
      </div>
    </div>

    <div style="background: rgba(239,68,68,0.08); border-radius: 24px; padding: 36px; border: 1px solid rgba(239,68,68,0.3);">
      <div style="color: #f87171; font-size: 20px; font-weight: 700; margin-bottom: 16px;">❌ Respuestas Automáticas Recibidas (20:54 hrs - Mismo Minuto)</div>
      <div style="background: #0f172a; padding: 18px; border-radius: 14px; font-size: 20px; color: #fca5a5; margin-bottom: 12px; border-left: 4px solid #ef4444;">
        1) «Gracias por comunicarte con Taller Pima. ¿Cómo podemos ayudarte?»
      </div>
      <div style="background: #0f172a; padding: 18px; border-radius: 14px; font-size: 20px; color: #fca5a5; border-left: 4px solid #ef4444;">
        2) «Gracias por tu mensaje. En este momento no podemos responder, pero lo haremos lo antes posible.»
      </div>
      <div style="margin-top: 24px; padding: 16px; background: rgba(239,68,68,0.15); border-radius: 12px; color: #fecaca; font-size: 18px; font-weight: 600;">
        ⚠️ Contradicción directa • Sin confirmación de escáner • Sin propuesta de horario de llegada • Sin seguimiento tras 39 minutos.
      </div>
    </div>
  </div>
  `,
  'Auditoría realizada conforme al protocolo Mystery Shopper de la Fábrica ARM'
);
fs.writeFileSync(path.join(slidesDir, 'pima-dolor.html'), pimaDolor);

// 2. PIMA CTA
const pimaCta = createHtml(
  'Centro de Diagnóstico Automotriz PIMA',
  'Transformación Operativa con Agente Inteligente WhatsApp ARM',
  '🚀 Piloto Gratuito 7 Días',
  `
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
    <div style="background: #1e293b; border-radius: 24px; padding: 40px; border: 1px solid #334155;">
      <h2 style="font-size: 32px; font-weight: 800; color: #34d399; margin-bottom: 24px;">Resultados Inmediatos</h2>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">⚡</span> <b>Respuesta en &lt;10 segundos</b> las 24 horas del día.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">🎯</span> <b>Triaje de vehículo y falla</b> antes de recibir la unidad.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">📅</span> <b>Asignación escalonada de rampas</b> sin filas ni cuellos de botella.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">🔔</span> <b>Recordatorio automático 2h antes</b> para evitar inasistencias.
        </div>
      </div>
    </div>

    <div style="background: linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1)); border-radius: 24px; padding: 40px; border: 2px solid #10b981; text-align: center;">
      <h3 style="font-size: 30px; font-weight: 800; color: #ffffff; margin-bottom: 16px;">Active su Prueba Piloto Sin Costo</h3>
      <p style="font-size: 20px; color: #cbd5e1; line-height: 1.6; margin-bottom: 30px;">
        Conectamos el asistente a su WhatsApp comercial durante 7 días. Si no aumenta el número de servicios agendados, no paga absolutamente nada.
      </p>
      <div style="background: #10b981; color: #0f172a; padding: 20px 36px; border-radius: 16px; font-size: 24px; font-weight: 800; display: inline-block;">
        Hablemos por WhatsApp para Coordinar la Activación
      </div>
    </div>
  </div>
  `,
  'Fábrica de Agentes ARM • Garantía de Aislamiento y Seguridad Multi-Tenant'
);
fs.writeFileSync(path.join(slidesDir, 'pima-cta.html'), pimaCta);

// 3. DENTAL DOLOR
const dentalDolor = createHtml(
  'Auditoría Mystery Shopper • Clínica Dental Anglo',
  'Caso Real Detectado: 11 Noviembre 2026 — 21:01 hrs',
  '🚨 Fuga de Paciente Urgente',
  `
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
    <div style="background: #1e293b; border-radius: 24px; padding: 36px; border: 1px solid #334155;">
      <div style="color: #38bdf8; font-size: 20px; font-weight: 700; margin-bottom: 16px;">📲 Mensaje del Paciente (21:01 hrs)</div>
      <div style="background: #0f172a; padding: 22px; border-radius: 16px; font-size: 22px; line-height: 1.5; color: #e2e8f0; border-left: 4px solid #38bdf8;">
        «Molestia en muela de abajo desde la tarde. ¿Pueden atender para revisión? ¿Horarios y cuánto cuesta la consulta?»
      </div>
      <div style="margin-top: 20px; color: #94a3b8; font-size: 18px;">
        👤 Paciente con dolor dental agudo buscando atención de urgencia para el día siguiente.
      </div>
    </div>

    <div style="background: rgba(239,68,68,0.08); border-radius: 24px; padding: 36px; border: 1px solid rgba(239,68,68,0.3);">
      <div style="color: #f87171; font-size: 20px; font-weight: 700; margin-bottom: 16px;">❌ Respuesta Automática Recibida (21:01 hrs)</div>
      <div style="background: #0f172a; padding: 18px; border-radius: 14px; font-size: 20px; color: #fca5a5; margin-bottom: 12px; border-left: 4px solid #ef4444;">
        «Gracias por comunicarte con Clínica Dental Anglo. ¿Cómo podemos ayudarte?»
      </div>
      <div style="background: #0f172a; padding: 18px; border-radius: 14px; font-size: 18px; color: #cbd5e1;">
        * El paciente tuvo que REPETIR la pregunta a las 21:02. Sin respuesta posterior tras 30 minutos.
      </div>
      <div style="margin-top: 24px; padding: 16px; background: rgba(239,68,68,0.15); border-radius: 12px; color: #fecaca; font-size: 18px; font-weight: 600;">
        ⚠️ Ignoró el dolor reportado • No dio horarios ni costo de consulta • Un dolor de muela no espera: el paciente se va con otra clínica.
      </div>
    </div>
  </div>
  `,
  'Auditoría realizada conforme al protocolo Mystery Shopper de la Fábrica ARM'
);
fs.writeFileSync(path.join(slidesDir, 'dental-dolor.html'), dentalDolor);

// 4. DENTAL CTA
const dentalCta = createHtml(
  'Clínica Dental Anglo • Odontología Integral',
  'Recepción y Agendamiento Clínico Automatizado 24/7',
  '🚀 Piloto Gratuito 7 Días',
  `
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
    <div style="background: #1e293b; border-radius: 24px; padding: 40px; border: 1px solid #334155;">
      <h2 style="font-size: 32px; font-weight: 800; color: #34d399; margin-bottom: 24px;">Beneficios para su Clínica</h2>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">🩺</span> <b>Triaje clínico inicial</b> (evalúa inflamación y dolor agudo).
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">⚡</span> <b>Captación instantánea</b> del paciente que busca alivio nocturno.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">📅</span> <b>Bloqueo directo en Google Calendar</b> del consultorio.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">💊</span> <b>Envío de recomendaciones previas</b> a la cita odontológica.
        </div>
      </div>
    </div>

    <div style="background: linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1)); border-radius: 24px; padding: 40px; border: 2px solid #10b981; text-align: center;">
      <h3 style="font-size: 30px; font-weight: 800; color: #ffffff; margin-bottom: 16px;">Prueba Piloto de 7 Días Sin Costo</h3>
      <p style="font-size: 20px; color: #cbd5e1; line-height: 1.6; margin-bottom: 30px;">
        Compruebe cómo su agenda dental se llena de valoraciones y consultas en piloto automático, sin desgastar al personal de recepción.
      </p>
      <div style="background: #10b981; color: #0f172a; padding: 20px 36px; border-radius: 16px; font-size: 24px; font-weight: 800; display: inline-block;">
        Solicite la Activación de su Consultorio
      </div>
    </div>
  </div>
  `,
  'Fábrica de Agentes ARM • Garantía de Aislamiento y Cumplimiento Normativo LFPDPPP'
);
fs.writeFileSync(path.join(slidesDir, 'dental-cta.html'), dentalCta);

// 5. SHUKRAN DOLOR
const shukranDolor = createHtml(
  'Auditoría Mystery Shopper • Restaurante Shukran',
  'Caso Real Detectado: 11 Noviembre 2026 — 21:13 hrs',
  '🚨 Venta de Grupo Sin Atender',
  `
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
    <div style="background: #1e293b; border-radius: 24px; padding: 36px; border: 1px solid #334155;">
      <div style="color: #38bdf8; font-size: 20px; font-weight: 700; margin-bottom: 16px;">📲 Solicitud de Reserva (21:13 hrs)</div>
      <div style="background: #0f172a; padding: 22px; border-radius: 16px; font-size: 22px; line-height: 1.5; color: #e2e8f0; border-left: 4px solid #38bdf8;">
        «Reserva para 4 personas este fin de semana, cumpleaños. ¿Paquete o menú especial? Informes y horarios.»
      </div>
      <div style="margin-top: 20px; color: #94a3b8; font-size: 18px;">
        👤 Reserva de cumpleaños para 4 personas: una venta de alto ticket prácticamente cerrada.
      </div>
    </div>

    <div style="background: rgba(239,68,68,0.08); border-radius: 24px; padding: 36px; border: 1px solid rgba(239,68,68,0.3);">
      <div style="color: #f87171; font-size: 20px; font-weight: 700; margin-bottom: 16px;">❌ Única Respuesta Recibida (21:16 hrs - 3 min después)</div>
      <div style="background: #0f172a; padding: 22px; border-radius: 14px; font-size: 24px; font-weight: bold; color: #fca5a5; border-left: 4px solid #ef4444;">
        «Buenas noches»
      </div>
      <div style="margin-top: 24px; padding: 16px; background: rgba(239,68,68,0.15); border-radius: 12px; color: #fecaca; font-size: 18px; font-weight: 600;">
        ⚠️ No confirmó disponibilidad de mesas • No mencionó paquetes ni menú árabe • No dio horarios • Sin seguimiento posterior tras 16 minutos.
      </div>
    </div>
  </div>
  `,
  'Auditoría realizada conforme al protocolo Mystery Shopper de la Fábrica ARM'
);
fs.writeFileSync(path.join(slidesDir, 'shukran-dolor.html'), shukranDolor);

// 6. SHUKRAN CTA
const shukranCta = createHtml(
  'Restaurante Shukran Libanés • Banquetes & Terraza',
  'Concierge Digital y Reservas Automáticas por WhatsApp',
  '🚀 Piloto Gratuito 7 Días',
  `
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center;">
    <div style="background: #1e293b; border-radius: 24px; padding: 40px; border: 1px solid #334155;">
      <h2 style="font-size: 32px; font-weight: 800; color: #34d399; margin-bottom: 24px;">Ventajas para su Restaurante</h2>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">🍽️</span> <b>Reserva inmediata de mesas</b> en terraza o salón en segundos.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">🎉</span> <b>Calificación de eventos familiares</b> y paquetes de degustación.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">📋</span> <b>Gestión con código de reserva</b> y políticas de tolerancia.
        </div>
        <div style="display: flex; align-items: center; gap: 16px; font-size: 22px;">
          <span style="font-size: 28px;">📈</span> <b>Cero mesas vacías</b> por falta de respuesta en WhatsApp.
        </div>
      </div>
    </div>

    <div style="background: linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1)); border-radius: 24px; padding: 40px; border: 2px solid #10b981; text-align: center;">
      <h3 style="font-size: 30px; font-weight: 800; color: #ffffff; margin-bottom: 16px;">Prueba Piloto Sin Costo en Shukran</h3>
      <p style="font-size: 20px; color: #cbd5e1; line-height: 1.6; margin-bottom: 30px;">
        Active el Concierge en su WhatsApp este fin de semana y compruebe cómo se confirman reservas y eventos familiares automáticamente.
      </p>
      <div style="background: #10b981; color: #0f172a; padding: 20px 36px; border-radius: 16px; font-size: 24px; font-weight: 800; display: inline-block;">
        Activación de Prueba Piloto en 24 Horas
      </div>
    </div>
  </div>
  `,
  'Fábrica de Agentes ARM • Garantía de Aislamiento y Seguridad Multi-Tenant'
);
fs.writeFileSync(path.join(slidesDir, 'shukran-cta.html'), shukranCta);

console.log('Todos los HTML de slides creados.');

// Render slides to PNG
const slides = ['pima-dolor', 'pima-cta', 'dental-dolor', 'dental-cta', 'shukran-dolor', 'shukran-cta'];
for (const s of slides) {
  const htmlPath = path.join(slidesDir, `${s}.html`);
  const pngPath = path.join(slidesDir, `${s}.png`);
  console.log(`Renderizando ${s}.png...`);
  spawnSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--window-size=1920,1080',
    `--screenshot=${pngPath}`,
    `file://${htmlPath}`
  ]);
}
console.log('¡Todas las diapositivas renderizadas a 1920x1080 PNG!');
