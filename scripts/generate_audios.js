const fs = require('fs');
const path = require('path');
const http = require('http');

async function generateVoice(text, outputPath) {
  console.log(`[VoiceStudio] Iniciando generación para ${path.basename(outputPath)}...`);
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  
  const fields = [
    { name: 'text', value: text },
    { name: 'profile_id', value: '4b581155' },
    { name: 'num_step', value: '16' }
  ];

  let body = '';
  for (const f of fields) {
    body += `--${boundary}\r\n`;
    body += `Content-Disposition: form-data; name="${f.name}"\r\n\r\n`;
    body += `${f.value}\r\n`;
  }
  body += `--${boundary}--\r\n`;

  const payload = Buffer.from(body, 'utf8');

  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: 3900,
      path: '/generate',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': payload.length
      }
    }, (res) => {
      if (res.statusCode !== 200) {
        let errData = '';
        res.on('data', c => errData += c);
        res.on('end', () => reject(new Error(`VoiceStudio HTTP ${res.statusCode}: ${errData}`)));
        return;
      }
      const fileStream = fs.createWriteStream(outputPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`[VoiceStudio] Audio generado exitosamente en ${outputPath}`);
        resolve(outputPath);
      });
      fileStream.on('error', reject);
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function run() {
  if (!fs.existsSync('presentacion-t17')) fs.mkdirSync('presentacion-t17', { recursive: true });

  const pimaText = fs.readFileSync('presentacion-t17/guiones/guion-pima.md', 'utf8')
    .split('### Texto Completo para Locución (Lectura continua por lote)')[1].trim();

  const dentalText = fs.readFileSync('presentacion-t17/guiones/guion-dental.md', 'utf8')
    .split('### Texto Completo para Locución (Lectura continua por lote)')[1].trim();

  const shukranText = fs.readFileSync('presentacion-t17/guiones/guion-shukran.md', 'utf8')
    .split('### Texto Completo para Locución (Lectura continua por lote)')[1].trim();

  console.log('1/3 Generando audio PIMA...');
  await generateVoice(pimaText, 'presentacion-t17/audio-pima.wav');

  console.log('2/3 Generando audio Dental Anglo...');
  await generateVoice(dentalText, 'presentacion-t17/audio-dental.wav');

  console.log('3/3 Generando audio Shukran...');
  await generateVoice(shukranText, 'presentacion-t17/audio-shukran.wav');

  console.log('¡Todos los audios generados exitosamente!');
}

run().catch(err => {
  console.error('[VoiceStudio Error]:', err);
  process.exit(1);
});
