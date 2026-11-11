const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = path.resolve('temp/cdp_flow2_profile');
const SCREENSHOT_PATH = path.resolve('temp/confirmed_screen.png');
const TARGET_URL = 'http://localhost:3333';
const PORT = 9224;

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
  console.log(`[CDP Flow] Iniciando Chrome en puerto ${PORT}...`);
  if (!fs.existsSync('temp')) fs.mkdirSync('temp');

  const chromeProc = spawn(CHROME_PATH, [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${USER_DATA_DIR}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--window-size=1280,850',
    TARGET_URL
  ], { stdio: 'ignore' });

  let targets = null;
  for (let i = 0; i < 20; i++) {
    await sleep(400);
    try {
      targets = await fetchJson(`http://127.0.0.1:${PORT}/json`);
      if (targets && targets.length > 0) break;
    } catch (e) {}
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

  ws.onopen = async () => {
    await send('Runtime.enable');
    await send('Page.enable');
    await sleep(1500);

    // Initial check: Kanban must be empty!
    const initCards = await send('Runtime.evaluate', {
      expression: `({
        inboundCount: document.getElementById('count-inbound').innerText,
        qualifiedCount: document.getElementById('count-qualified').innerText,
        bookedCount: document.getElementById('count-booked').innerText
      })`,
      returnByValue: true
    });
    console.log('[CDP Flow] Kanban inicial (debe estar en 0-0-0):', initCards.result?.value);

    // Step 1: Send quick prompt 1
    console.log('[CDP Flow] 1. Enviando consulta: "Ruido al frenar y Check Engine"...');
    await send('Runtime.evaluate', {
      expression: `sendQuickPrompt(1);`
    });

    // Check Kanban right after 100ms: Card should be in Inbound!
    await sleep(200);
    const inbCheck = await send('Runtime.evaluate', {
      expression: `document.getElementById('count-inbound').innerText`,
      returnByValue: true
    });
    console.log('[CDP Flow] Tarjetas en Inbound (a los 200ms):', inbCheck.result?.value);

    // Wait 2.2s for qualifier to move it to Qualified and ask name
    await sleep(2200);
    const qualCheck = await send('Runtime.evaluate', {
      expression: `({
        inbound: document.getElementById('count-inbound').innerText,
        qualified: document.getElementById('count-qualified').innerText
      })`,
      returnByValue: true
    });
    console.log('[CDP Flow] Tarjetas tras calificación (debe estar en Calificado):', qualCheck.result?.value);

    // Step 2: User responds with "Mi nombre es Poncho"
    console.log('[CDP Flow] 2. Respondiendo con nombre "Mi nombre es Poncho"...');
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Mi nombre es Poncho";
        handleUserSendMessage();
      `
    });

    // Wait 2.2s for booking confirmation and move to Booked
    await sleep(2200);
    const bookCheck = await send('Runtime.evaluate', {
      expression: `({
        qualified: document.getElementById('count-qualified').innerText,
        booked: document.getElementById('count-booked').innerText,
        bookedCardName: document.querySelector('#column-booked .font-bold')?.innerText
      })`,
      returnByValue: true
    });
    console.log('[CDP Flow] Tarjetas tras confirmación (debe estar en Booked):', bookCheck.result?.value);

    // Step 3: User sends another message: "Ruido al frenar y Check Engine"
    console.log('[CDP Flow] 3. Usuario ya agendado envía de nuevo: "Ruido al frenar y Check Engine"...');
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "Ruido al frenar y Check Engine";
        handleUserSendMessage();
      `
    });

    await sleep(1500);

    // Check last bot message
    const msgs = await send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('#chat-box > div')).map(d => d.innerText)`,
      returnByValue: true
    });

    console.log('\n--- MENSAJES FINALES DE LA CONVERSACIÓN ---');
    msgs.result?.value?.forEach((m, idx) => console.log(`[Msg ${idx+1}]:\n${m}\n`));

    // Capture screenshot
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot && shot.data) {
      fs.writeFileSync(SCREENSHOT_PATH, Buffer.from(shot.data, 'base64'));
      console.log(`[CDP Flow] Captura guardada en: ${SCREENSHOT_PATH}`);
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
    }
  };
}

run().catch(e => {
  console.error('[CDP Flow] Error:', e);
  process.exit(1);
});
