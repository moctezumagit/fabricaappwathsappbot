const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { ImmunotecOrchestrator } = require('../cierre/immunotec-orchestrator');

const PORT = 3333;
const FILE_PATH = path.join(__dirname, 'index.html');
const orchestrator = new ImmunotecOrchestrator();

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // CORS Headers para simulador web
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Endpoint Simulador Web Local: POST /api/cierre/chat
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
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Servir index.html
  fs.readFile(FILE_PATH, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Error al cargar la página de demostración.');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`[ARM DEMO SERVER] Servidor navegable activo en http://localhost:${PORT}`);
});

module.exports = server;
