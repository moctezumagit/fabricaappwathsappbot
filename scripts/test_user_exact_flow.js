const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA_DIR = path.resolve('temp/cdp_test_user_profile');
const SCREENSHOT_PATH = path.resolve('temp/user_flow_screen.png');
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
  console.log(`[Test User Flow] Iniciando Chrome en puerto ${PORT}...`);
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
  for (let i = 0; i < 25; i++) {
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

    // 1. Mensaje 1: "escaner"
    console.log('\n--- 1. Enviando: "escaner" ---');
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "escaner";
        handleUserSendMessage();
      `
    });

    await sleep(2200);
    let msgs = await send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('#chat-box > div')).map(d => d.innerText)`,
      returnByValue: true
    });
    console.log('[Bot Msg 1]:\n', msgs.result.value[msgs.result.value.length - 1]);

    // 2. Mensaje 2: "pedro"
    console.log('\n--- 2. Enviando: "pedro" ---');
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "pedro";
        handleUserSendMessage();
      `
    });

    await sleep(2200);
    msgs = await send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('#chat-box > div')).map(d => d.innerText)`,
      returnByValue: true
    });
    console.log('[Bot Msg 2 (Confirmación Cita)]:\n', msgs.result.value[msgs.result.value.length - 1]);

    // 3. Mensaje 3: "'Quiero agendar para mañana 10am'"
    console.log("\n--- 3. Enviando: 'Quiero agendar para mañana 10am' ---");
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "'Quiero agendar para mañana 10am'";
        handleUserSendMessage();
      `
    });

    await sleep(1500);
    msgs = await send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('#chat-box > div')).map(d => d.innerText)`,
      returnByValue: true
    });
    console.log('[Bot Msg 3 (Reagendamiento)]:\n', msgs.result.value[msgs.result.value.length - 1]);

    // 4. Mensaje 4: "dame el precio"
    console.log('\n--- 4. Enviando: "dame el precio" ---');
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "dame el precio";
        handleUserSendMessage();
      `
    });

    await sleep(1500);
    msgs = await send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('#chat-box > div')).map(d => d.innerText)`,
      returnByValue: true
    });
    console.log('[Bot Msg 4 (Precio)]: \n', msgs.result.value[msgs.result.value.length - 1]);

    // 5. Mensaje 5: "costo de Diagnóstico por Escáner"
    console.log('\n--- 5. Enviando: "costo de Diagnóstico por Escáner" ---');
    await send('Runtime.evaluate', {
      expression: `
        document.getElementById('user-input').value = "costo de Diagnóstico por Escáner";
        handleUserSendMessage();
      `
    });

    await sleep(1500);
    msgs = await send('Runtime.evaluate', {
      expression: `Array.from(document.querySelectorAll('#chat-box > div')).map(d => d.innerText)`,
      returnByValue: true
    });
    console.log('[Bot Msg 5 (Costo Escaneo)]: \n', msgs.result.value[msgs.result.value.length - 1]);

    // Capture screenshot
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot && shot.data) {
      fs.writeFileSync(SCREENSHOT_PATH, Buffer.from(shot.data, 'base64'));
      console.log(`\n[Test User Flow] Captura final guardada en: ${SCREENSHOT_PATH}`);
    }

    // Check Kanban final state
    const kanbanState = await send('Runtime.evaluate', {
      expression: `({
        inbound: document.getElementById('count-inbound').innerText,
        qualified: document.getElementById('count-qualified').innerText,
        booked: document.getElementById('count-booked').innerText,
        bookedCard: document.querySelector('#column-booked')?.innerText.trim()
      })`,
      returnByValue: true
    });
    console.log('\n[Kanban State Final]:', kanbanState.result.value);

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
  console.error('[Test User Flow] Error:', e);
  process.exit(1);
});

