/**
 * source/webhook/dental-server.js
 * Servidor Webhook de WhatsApp Meta Cloud API para Clínica Dental Anglo (CommonJS, Node.js nativo http)
 * 
 * Reglas de Negocio y Seguridad:
 * 1. GET /webhook: Handshake con validación estricta de hub.verify_token.
 * 2. POST /webhook: Verificación criptográfica HMAC-SHA256 con X-Hub-Signature-256.
 * 3. ACK Inmediato: Retorna 200 OK en <100ms para cumplir SLA de Meta.
 * 4. Procesamiento asíncrono con DentalOrchestrator y deduplicación por wamid.
 */

const http = require('http');
const url = require('url');
const { verifyWebhookSignature, handleVerifyToken } = require('./verifier');
const { DentalOrchestrator } = require('../orchestrator/dental-orchestrator');

function createDentalWebhookServer(options = {}) {
  const verifyToken = options.verifyToken || process.env.META_VERIFY_TOKEN || 'TU_VERIFY_TOKEN_AQUI';
  const appSecret = options.appSecret || process.env.META_APP_SECRET || 'TU_META_APP_SECRET_AQUI';
  const orchestrator = options.orchestrator || new DentalOrchestrator();

  // Historial de eventos procesados para inspección y pruebas
  const processedEvents = [];

  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // 1. Health Check
    if (method === 'GET' && (pathname === '/health' || pathname === '/')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'OK', service: 'Meta WhatsApp Webhook - Dental Anglo Pilot' }));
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

    // 3. Eventos Entrantes POST /webhook (Mensajes WhatsApp)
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
          processedEvents.push(payload);

          // Extraer mensaje estándar de Meta Cloud API
          if (payload.entry && Array.isArray(payload.entry)) {
            for (const entry of payload.entry) {
              const changes = entry.changes || [];
              for (const change of changes) {
                const value = change.value || {};
                const messages = value.messages || [];

                for (const msg of messages) {
                  const customerPhone = msg.from;
                  const messageText = msg.text ? msg.text.body : '';
                  const wamid = msg.id;

                  // Delegar al orquestador determinístico
                  await orchestrator.processInboundMessage({
                    customerPhone,
                    messageText,
                    wamid
                  });
                }
              }
            }
          }
        } catch (err) {
          // Errores de parseo o internos se capturan sin tirar el servidor
          console.error('[DENTAL WEBHOOK ERROR]', err.message);
        }
      });
      return;
    }

    // Ruta no encontrada
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  });

  return {
    server,
    orchestrator,
    processedEvents,
    listen: (port, cb) => server.listen(port, cb),
    close: (cb) => server.close(cb)
  };
}

if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  const app = createDentalWebhookServer();
  app.listen(PORT, () => {
    console.log(`[DENTAL ANGLO WEBHOOK] Servidor activo escuchando en puerto ${PORT}`);
  });
}

module.exports = {
  createDentalWebhookServer
};
