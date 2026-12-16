const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = path.resolve('temp/cdp_capture_profile');
const TARGET_URL = 'http://localhost:3333';
const PORT = 9225;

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

  console.log(`[Capture All] Iniciando Chrome en puerto ${PORT}...`);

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
    } catch (e) {}
  };

  async function takeScreenshot(fileName) {
    const filePath = path.join(outDir, fileName);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot && shot.data) {
      fs.writeFileSync(filePath, Buffer.from(shot.data, 'base64'));
      console.log(`[OK] Guardado: ${fileName}`);
    } else {
      console.error(`[Error] Falló: ${fileName}`);
    }
  }

  ws.onopen = async () => {
    await send('Runtime.enable');
    await send('Page.enable');
    await sleep(1500);

    // ==========================================
    // 1. TALLER PIMA
    // ==========================================
    console.log('\n--- 1. PIMA ---');
    await send('Runtime.evaluate', { expression: `switchTenant('pima'); resetCurrentChat();` });
    await sleep(1200);
    await takeScreenshot('pima-01.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "escaner";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('pima-02.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "pedro";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('pima-03.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Quiero agendar para mañana 10am";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('pima-04.png');

    // ==========================================
    // 2. DENTAL ANGLO
    // ==========================================
    console.log('\n--- 2. DENTAL ANGLO ---');
    await send('Runtime.evaluate', { expression: `switchTenant('dental'); resetCurrentChat();` });
    await sleep(1200);
    await takeScreenshot('dental-01.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Me duele una muela del juicio";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('dental-02.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "laura morales";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('dental-03.png');

    // ==========================================
    // 3. SHUKRAN
    // ==========================================
    console.log('\n--- 3. SHUKRAN ---');
    await send('Runtime.evaluate', { expression: `switchTenant('shukran'); resetCurrentChat();` });
    await sleep(1200);
    await takeScreenshot('shukran-01.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Reservar mesa para 4 personas hoy";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('shukran-02.png');

    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "carlos ortiz";
        handleUserSendMessage();
      `
    });
    await sleep(2200);
    await takeScreenshot('shukran-03.png');

    console.log('\n¡Todas las capturas se guardaron exitosamente!');
    ws.close();
    chromeProc.kill();
    process.exit(0);
  };
}

run().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
