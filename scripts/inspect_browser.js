const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = path.resolve('temp/cdp_profile');
const SCREENSHOT_PATH = path.resolve('temp/live_screen.png');
const TARGET_URL = 'http://localhost:3333';
const PORT = 9222;

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function run() {
  console.log(`[CDP] Iniciando Chrome en modo headless con depuración remota en puerto ${PORT}...`);
  
  if (!fs.existsSync('temp')) fs.mkdirSync('temp');

  const chromeProc = spawn(CHROME_PATH, [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1280,850',
    TARGET_URL
  ], { stdio: 'ignore' });

  // Wait for Chrome remote debugging port to become responsive
  let targets = null;
  for (let i = 0; i < 20; i++) {
    await sleep(400);
    try {
      targets = await fetchJson(`http://127.0.0.1:${PORT}/json`);
      if (targets && targets.length > 0) break;
    } catch (e) {}
  }

  if (!targets || targets.length === 0) {
    console.error('[CDP] No se pudo conectar a Chrome DevTools en puerto ' + PORT);
    chromeProc.kill();
    process.exit(1);
  }

  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  console.log(`[CDP] Página detectada: "${pageTarget.title}" (${pageTarget.url})`);
  console.log(`[CDP] Conectando WebSocket a DevTools: ${pageTarget.webSocketDebuggerUrl}`);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  const consoleLogs = [];
  const networkErrors = [];
  let reqId = 1;
  const pendingRequests = new Map();

  function send(method, params = {}) {
    const id = reqId++;
    return new Promise((resolve) => {
      pendingRequests.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  ws.onopen = async () => {
    console.log('[CDP] WebSocket conectado. Habilitando escuchas de consola y red...');
    await send('Runtime.enable');
    await send('Console.enable');
    await send('Network.enable');
    await send('Page.enable');

    // Wait 2 seconds for scripts and render to settle
    await sleep(2500);

    // Capture Screenshot
    console.log('[CDP] Capturando pantalla de la aplicación...');
    const result = await send('Page.captureScreenshot', { format: 'png' });
    if (result && result.data) {
      fs.writeFileSync(SCREENSHOT_PATH, Buffer.from(result.data, 'base64'));
      console.log(`[CDP] Captura guardada en: ${SCREENSHOT_PATH}`);
    }

    // Evaluate DOM state
    const domCheck = await send('Runtime.evaluate', {
      expression: `({
        title: document.title,
        chatMessagesCount: document.querySelectorAll('#chat-box > div').length,
        kanbanCardsCount: document.querySelectorAll('#column-inbound > div, #column-qualified > div, #column-booked > div').length,
        currentTenant: document.getElementById('tenant-namespace') ? document.getElementById('tenant-namespace').innerText : null
      })`,
      returnByValue: true
    });

    console.log('\n--- REPORTE DE INSPECCIÓN BROWSER (CDP) ---');
    console.log('Título:', domCheck.result?.value?.title);
    console.log('Tenant Activo:', domCheck.result?.value?.currentTenant);
    console.log('Mensajes de Chat Renderizados:', domCheck.result?.value?.chatMessagesCount);
    console.log('Tarjetas Kanban Renderizadas:', domCheck.result?.value?.kanbanCardsCount);

    console.log('\n--- REGISTRO DE CONSOLA / ERRORES ---');
    if (consoleLogs.length === 0) {
      console.log('✅ Consola limpia: No hay errores ni excepciones JavaScript.');
    } else {
      consoleLogs.forEach(log => console.log(`[${log.type.toUpperCase()}] ${log.text}`));
    }

    if (networkErrors.length > 0) {
      console.log('\n--- ERRORES DE RED (RECURSOS NO CARGADOS) ---');
      networkErrors.forEach(err => console.log(`⚠️ Falló recurso: ${err.url} (${err.errorText})`));
    } else {
      console.log('✅ Red limpia: Todos los recursos (Tailwind, Lucide, scripts) cargaron con éxito.');
    }

    ws.close();
    chromeProc.kill();
    process.exit(0);
  };

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pendingRequests.has(msg.id)) {
      const resolve = pendingRequests.get(msg.id);
      pendingRequests.delete(msg.id);
      resolve(msg.result);
      return;
    }

    // Console event
    if (msg.method === 'Runtime.consoleAPICalled') {
      const args = (msg.params.args || []).map(a => a.value || a.description || '').join(' ');
      consoleLogs.push({ type: msg.params.type, text: args });
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const desc = msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text;
      consoleLogs.push({ type: 'error', text: desc });
    }
    if (msg.method === 'Network.loadingFailed') {
      networkErrors.push({ url: msg.params.requestId, errorText: msg.params.errorText });
    }
  };

  ws.onerror = (err) => {
    console.error('[CDP] WebSocket error:', err.message);
    chromeProc.kill();
    process.exit(1);
  };
}

run().catch(err => {
  console.error('[CDP] Error general:', err);
  process.exit(1);
});

