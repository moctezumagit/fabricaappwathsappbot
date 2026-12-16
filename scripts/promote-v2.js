const fs = require('fs');
const path = require('path');

const originalPath = path.join(__dirname, '..', 'cierre-immunotec-docs', 'GUIONES-CIERRE-WHATSAPP.md');
const originalContent = fs.readFileSync(originalPath, 'utf8');

// 1. Archivar el original intacto
const v1ArchivePath = path.join(__dirname, '..', 'cierre-immunotec', 'GUIONES-CIERRE-WHATSAPP-v1-APROBADO-2026-11-13.md');
fs.writeFileSync(v1ArchivePath, originalContent, 'utf8');
console.log('Archived v1 intact to:', v1ArchivePath, 'lines:', originalContent.split(/\r?\n/).length);

// 2. Leer la propuesta v2
const v2Path = path.join(__dirname, '..', 'cierre-immunotec', 'GUIONES-CIERRE-WHATSAPP-v2-PROPUESTA.md');
let v2Content = fs.readFileSync(v2Path, 'utf8');

// 3. Actualizar encabezados para reflejar aprobación oficial por Nestor
v2Content = v2Content.replace(
  '**Fecha:** 12 noviembre 2026 · **Estado:** APROBADO por Nestor el 13 nov 2026 (incluye Parte J, cursos 10 y 11)',
  '**Fecha:** 18 noviembre 2026 · **Estado:** VERSIÓN v2 APROBADA 18 nov 2026 (00:50) por Nestor (incluye Parte J y Parte K - técnicas de 4 reels)'
);

v2Content = v2Content.replace(
  '# PARTE K — TÉCNICAS DE REELS (PROPUESTA, PENDIENTE DE APROBACIÓN POR NESTOR)',
  '# PARTE K — TÉCNICAS DE REELS (APROBADA 18 NOV 2026 POR NESTOR)'
);

v2Content = v2Content.replace(
  '> **Estado del Documento:** PROPUESTA v2 — PENDIENTE DE REVISIÓN Y APROBACIÓN EXPRESA POR NESTOR ANTES DE SU APLICACIÓN EN CONVERSACIONES REALES.',
  '> **Estado del Documento:** VERSIÓN v2 VIGENTE — APROBADA 18 nov 2026 (00:50) por Nestor («queda bien»).'
);

// 4. Escribir como versión vigente
fs.writeFileSync(originalPath, v2Content, 'utf8');
console.log('Promoted v2 as vigente to:', originalPath, 'lines:', v2Content.split(/\r?\n/).length);
