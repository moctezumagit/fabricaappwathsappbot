/**
 * scripts/install-hook.js
 * Instalador del hook pre-commit de git para escaneo de secretos (CommonJS, sin dependencias).
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const GIT_DIR = path.join(ROOT_DIR, '.git');
const HOOKS_DIR = path.join(GIT_DIR, 'hooks');
const PRE_COMMIT_PATH = path.join(HOOKS_DIR, 'pre-commit');

const HOOK_CONTENT = '#!/bin/sh\nnode scripts/check-secrets.js\n';

if (!fs.existsSync(GIT_DIR)) {
  console.error('ERROR: No se encontró el directorio .git. Este script solo debe ejecutarse en la raíz de un repositorio git.');
  process.exit(1);
}

try {
  if (!fs.existsSync(HOOKS_DIR)) {
    fs.mkdirSync(HOOKS_DIR, { recursive: true });
  }

  fs.writeFileSync(PRE_COMMIT_PATH, HOOK_CONTENT, { encoding: 'utf8', mode: 0o755 });

  try {
    fs.chmodSync(PRE_COMMIT_PATH, 0o755);
  } catch (chmodErr) {
    // En Windows chmodSync puede ser no operativo, se ignora silenciosamente
  }

  console.log(`OK: Hook pre-commit instalado exitosamente en ${path.relative(ROOT_DIR, PRE_COMMIT_PATH)}`);
  process.exit(0);
} catch (err) {
  console.error(`ERROR al escribir el hook pre-commit: ${err.message}`);
  process.exit(1);
}
