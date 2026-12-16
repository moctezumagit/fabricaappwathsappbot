const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const outDir = path.resolve('presentacion-t17');

function buildVideo(clientKey, audioFile, segments, outputFile) {
  console.log(`\n========================================`);
  console.log(`Iniciando compilación de ${outputFile}...`);
  console.log(`========================================`);

  // Build concat file or filter_complex
  // Using concat demuxer with images is extremely robust and fast in FFmpeg!
  const concatList = [];
  for (const seg of segments) {
    const absPath = path.resolve(seg.image).replace(/\\/g, '/');
    concatList.push(`file '${absPath}'`);
    concatList.push(`duration ${seg.duration}`);
  }
  // FFmpeg concat demuxer requires the last file to be repeated without duration
  const lastAbs = path.resolve(segments[segments.length - 1].image).replace(/\\/g, '/');
  concatList.push(`file '${lastAbs}'`);

  const concatPath = path.resolve(outDir, `${clientKey}_concat.txt`);
  fs.writeFileSync(concatPath, concatList.join('\n'));

  // Video banner filter for demo data compliance
  const drawtextFilter = "drawtext=text='DEMOSTRACIÓN INTERACTIVA • DATOS DE DEMOSTRACIÓN':fontcolor=white:fontsize=24:box=1:boxcolor=black@0.7:boxborderw=10:x=(w-text_w)/2:y=h-60";

  const args = [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', concatPath,
    '-i', path.resolve(outDir, audioFile),
    '-vf', `scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p,${drawtextFilter}`,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '20',
    '-r', '30',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-t', '90',
    '-movflags', '+faststart',
    path.resolve(outDir, outputFile)
  ];

  console.log('Ejecutando ffmpeg con concat demuxer...');
  const res = spawnSync('ffmpeg', args, { stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`FFmpeg falló al generar ${outputFile}`);
  }
  console.log(`¡${outputFile} generado exitosamente!`);
}

async function run() {
  // 1. PIMA
  buildVideo('pima', 'audio-pima-90s.wav', [
    { image: 'presentacion-t17/slides/pima-dolor.png', duration: 15 },
    { image: 'presentacion-t17/capturas/pima-01.png', duration: 10 },
    { image: 'presentacion-t17/capturas/pima-02.png', duration: 15 },
    { image: 'presentacion-t17/capturas/pima-03.png', duration: 15 },
    { image: 'presentacion-t17/capturas/pima-04.png', duration: 15 },
    { image: 'presentacion-t17/slides/pima-cta.png', duration: 20 }
  ], 'video-pima-90s.mp4');

  // 2. DENTAL
  buildVideo('dental', 'audio-dental-90s.wav', [
    { image: 'presentacion-t17/slides/dental-dolor.png', duration: 15 },
    { image: 'presentacion-t17/capturas/dental-01.png', duration: 15 },
    { image: 'presentacion-t17/capturas/dental-02.png', duration: 20 },
    { image: 'presentacion-t17/capturas/dental-03.png', duration: 20 },
    { image: 'presentacion-t17/slides/dental-cta.png', duration: 20 }
  ], 'video-dental-90s.mp4');

  // 3. SHUKRAN
  buildVideo('shukran', 'audio-shukran-90s.wav', [
    { image: 'presentacion-t17/slides/shukran-dolor.png', duration: 15 },
    { image: 'presentacion-t17/capturas/shukran-01.png', duration: 15 },
    { image: 'presentacion-t17/capturas/shukran-02.png', duration: 20 },
    { image: 'presentacion-t17/capturas/shukran-03.png', duration: 20 },
    { image: 'presentacion-t17/slides/shukran-cta.png', duration: 20 }
  ], 'video-shukran-90s.mp4');

  console.log('\n======================================================');
  console.log('¡LOS 3 VIDEOS DE PRESENTACIÓN SE HAN COMPILADO CON ÉXITO!');
  console.log('======================================================');
}

run().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
