const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = path.resolve('temp/cdp_capture_sim_dir');
const TARGET_URL = 'http://localhost:3333';
const PORT = 9229;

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
  const outDir = path.resolve('presentacion-t17/capturas');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  console.log(`[Simulator Capture] Iniciando Chrome en puerto ${PORT}...`);
  const chromeProc = spawn(CHROME_PATH, [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--window-size=1920,1080',
    TARGET_URL
  ], { stdio: 'ignore' });

  let targets = null;
  for (let i = 0; i < 30; i++) {
    await sleep(400);
    try {
      targets = await fetchJson(`http://127.0.0.1:${PORT}/json`);
      if (targets && targets.length > 0) break;
    } catch (e) {}
  }

  if (!targets || targets.length === 0) {
    console.error('No se pudo conectar a Chrome CDP');
    chromeProc.kill();
    process.exit(1);
  }

  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  let reqId = 1;
  const pendingRequests = new Map();
  function send(method, params = {}) {
    const id = reqId++;
    return new Promise(resolve => {
      pendingRequests.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.id && pendingRequests.has(msg.id)) {
        const resolve = pendingRequests.get(msg.id);
        pendingRequests.delete(msg.id);
        resolve(msg.result);
      }
    } catch (e) {
      console.error('Error parsing ws msg:', e);
    }
  };

  async function takeScreenshot(fileName) {
    const filePath = path.join(outDir, fileName);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot && shot.data) {
      fs.writeFileSync(filePath, Buffer.from(shot.data, 'base64'));
      console.log(`[Screenshot OK] ${fileName}`);
    } else {
      console.error(`[Screenshot Failed] ${fileName}`);
    }
  }

  ws.onopen = async () => {
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false
    });
    await sleep(2000);

    // ==========================================
    // 1. TALLER PIMA
    // ==========================================
    console.log('\n--- 1. Capturando Taller PIMA ---');
    await send('Runtime.evaluate', { expression: `switchTenant('pima'); resetCurrentChat();` });
    await sleep(1500);
    await takeScreenshot('pima-01-inicio.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Sentra que vibra al frenar + Check Engine prendido. ¿Diagnóstico por escáner mañana?";
        handleUserSendMessage();
      `
    });
    await sleep(2500);
    await takeScreenshot('pima-02-consulta.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Pedro Ramírez, para las 10:00 AM";
        handleUserSendMessage();
      `
    });
    await sleep(2500);
    await takeScreenshot('pima-03-confirmacion.png');

    // ==========================================
    // 2. DENTAL ANGLO
    // ==========================================
    console.log('\n--- 2. Capturando Dental Anglo ---');
    await send('Runtime.evaluate', { expression: `switchTenant('dental'); resetCurrentChat();` });
    await sleep(1500);
    await takeScreenshot('dental-01-inicio.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Molestia en muela de abajo desde la tarde. ¿Pueden atenderme mañana para revisión urgente?";
        handleUserSendMessage();
      `
    });
    await sleep(2500);
    await takeScreenshot('dental-02-triaje.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Laura Morales, 9:30 AM por favor";
        handleUserSendMessage();
      `
    });
    await sleep(2500);
    await takeScreenshot('dental-03-confirmacion.png');

    // ==========================================
    // 3. SHUKRAN RESTAURANTE
    // ==========================================
    console.log('\n--- 3. Capturando Shukran ---');
    await send('Runtime.evaluate', { expression: `switchTenant('shukran'); resetCurrentChat();` });
    await sleep(1500);
    await takeScreenshot('shukran-01-inicio.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Reserva para 4 personas este fin de semana, celebración de cumpleaños. ¿Informes y horarios?";
        handleUserSendMessage();
      `
    });
    await sleep(2500);
    await takeScreenshot('shukran-02-consulta.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Carlos Ortiz, Sábado 8:30 PM en Terraza";
        handleUserSendMessage();
      `
    });
    await sleep(2500);
    await takeScreenshot('shukran-03-confirmacion.png');

    console.log('\n¡Todas las capturas del simulador listas!');
    ws.close();
    chromeProc.kill();
    process.exit(0);
  };
}

run().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
