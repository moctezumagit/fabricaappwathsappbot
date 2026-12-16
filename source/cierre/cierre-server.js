/**
 * source/cierre/cierre-server.js
 * Servidor Webhook Meta WhatsApp Cloud API y Simulador para Fábrica de Cierre Immunotec
 * CommonJS, Node.js nativo http, 0 dependencias externas.
 * 
 * Reglas de Negocio y Seguridad:
 * 1. GET /webhook: Handshake con validación estricta de hub.verify_token y retorno de hub.challenge.
 * 2. POST /webhook: Verificación criptográfica HMAC-SHA256 con X-Hub-Signature-256 en tiempo constante.
 * 3. ACK Inmediato: Retorna 200 OK en <100ms para cumplir SLA de Meta.
 * 4. Deduplicación por wamid y procesamiento con ImmunotecOrchestrator.
 * 5. POST /api/cierre/chat: Endpoint para el simulador web local.
 * 6. GET /api/cierre/status: Estado, cuota, teléfono oficial (+52 244 123 5715) y link de afiliación.
 */

const http = require('http');
const { URL } = require('url');
const { verifyWebhookSignature, handleVerifyToken } = require('../webhook/verifier');
const { ImmunotecOrchestrator } = require('./immunotec-orchestrator');
const { IMMUNOTEC_PROFILE } = require('./immunotec-knowledge');

function createCierreWebhookServer(options = {}) {
  const verifyToken = options.verifyToken || process.env.META_VERIFY_TOKEN || 'TU_VERIFY_TOKEN_AQUI';
  const appSecret = options.appSecret || process.env.META_APP_SECRET || 'TU_META_APP_SECRET_AQUI';
  const orchestrator = options.orchestrator || new ImmunotecOrchestrator();

  const processedEvents = [];

  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // CORS Headers para simulador web
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Hub-Signature-256');

    if (method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    // 1. Health Check & Status
    if (method === 'GET' && (pathname === '/health' || pathname === '/' || pathname === '/api/cierre/status')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        status: 'OK',
        service: 'Fábrica de Cierre Immunotec - WhatsApp Webhook & Orchestrator',
        tenant: 'tenant_cierre_immunotec',
        officialPhone: IMMUNOTEC_PROFILE.telefonoOficial,
        affiliateSite: IMMUNOTEC_PROFILE.sitioOficialAfiliacion,
        quota: orchestrator.guardian.canSendResponse({ phoneNumber: orchestrator.officialPhone })
      }));
      return;
    }

    // 2. Handshake GET /webhook (Suscripción de Meta)
    if (method === 'GET' && pathname === '/webhook') {
      const mode = parsedUrl.searchParams.get('hub.mode');
      const token = parsedUrl.searchParams.get('hub.verify_token');
      const challenge = parsedUrl.searchParams.get('hub.challenge');

      const result = handleVerifyToken(mode, token, challenge, verifyToken);
      res.writeHead(result.statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(result.body);
      return;
    }

    // 3. Eventos Entrantes POST /webhook (Mensajes WhatsApp Meta Cloud API)
    if (method === 'POST' && pathname === '/webhook') {
      const signatureHeader = req.headers['x-hub-signature-256'];
      let bodyChunks = [];

      req.on('data', chunk => bodyChunks.push(chunk));
      req.on('end', async () => {
        const rawBody = Buffer.concat(bodyChunks).toString('utf8');

        // Verificación de firma criptográfica HMAC-SHA256
        const isValid = verifyWebhookSignature(rawBody, signatureHeader, appSecret);
        if (!isValid) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Firma HMAC SHA-256 inválida o no proporcionada' }));
          return;
        }

        // ACK Inmediato a Meta (<3s SLA)
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'EVENT_RECEIVED' }));

        // Procesamiento asíncrono
        try {
          const payload = JSON.parse(rawBody);
          if (payload.entry && Array.isArray(payload.entry)) {
            for (const entry of payload.entry) {
              const changes = entry.changes || [];
              for (const change of changes) {
                const value = change.value || {};
                const messages = value.messages || [];
                const contacts = value.contacts || [];

                for (const msg of messages) {
                  const customerPhone = msg.from;
                  const wamid = msg.id;
                  const messageText = msg.text ? msg.text.body : '';
                  const customerName = (contacts[0] && contacts[0].profile) ? contacts[0].profile.name : null;

                  const result = await orchestrator.processInboundMessage({
                    customerPhone,
                    messageText,
                    wamid,
                    customerName
                  });

                  processedEvents.push({
                    wamid,
                    phone: customerPhone,
                    text: messageText,
                    result,
                    timestamp: new Date().toISOString()
                  });
                }
              }
            }
          }
        } catch (err) {
          // Log de error interno asíncrono
          processedEvents.push({
            error: err.message,
            timestamp: new Date().toISOString()
          });
        }
      });
      return;
    }

    // 4. Endpoint Simulador Web Local: POST /api/cierre/chat
    if (method === 'POST' && pathname === '/api/cierre/chat') {
      let bodyChunks = [];
      req.on('data', chunk => bodyChunks.push(chunk));
      req.on('end', async () => {
        try {
          const data = JSON.parse(Buffer.concat(bodyChunks).toString('utf8'));
          const customerPhone = data.customerPhone || '+522441235715_sim';
          const messageText = data.messageText || '';
          const customerName = data.customerName || null;
          const wamid = data.wamid || `sim_wamid_${Date.now()}`;

          const result = await orchestrator.processInboundMessage({
            customerPhone,
            messageText,
            wamid,
            customerName
          });

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 5. Consulta de Leads: GET /api/cierre/leads
    if (method === 'GET' && pathname === '/api/cierre/leads') {
      const leads = Array.from(orchestrator.db.tables.leads.values())
        .filter(l => l.tenant_id === orchestrator.tenantId);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ leads, total: leads.length }));
      return;
    }

    // Ruta no encontrada
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
  });

  return {
    server,
    orchestrator,
    processedEvents,
    listen: (port, callback) => server.listen(port, callback),
    close: (callback) => server.close(callback)
  };
}

module.exports = {
  createCierreWebhookServer
};
