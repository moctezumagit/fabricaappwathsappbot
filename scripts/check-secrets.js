/**
 * scripts/check-secrets.js
 * Escáner estático de secretos pre-commit (CommonJS, sin dependencias externas).
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');

const EXCLUDE_DIRS = new Set(['.git', 'node_modules', 'temp', 'auditoria-cerrador', 'cierre-immunotec-docs']);
const EXCLUDE_FILES = new Set([
  '.env.example',
  'check-secrets.js',
  'install-hook.js',
  path.normalize('scripts/check-secrets.js'),
  path.normalize('scripts/install-hook.js')
]);

const GENERIC_PATTERNS = [
  { name: 'OpenAI Secret Key (sk-...)', regex: /sk-[a-zA-Z0-9]{16,}/ },
  { name: 'Private Key Block', regex: /BEGIN PRIVATE KEY/ },
  { name: 'Slack Bot Token (xoxb-...)', regex: /xoxb-/ },
  { name: 'GitHub Personal Access Token (ghp_...)', regex: /ghp_[a-zA-Z0-9]{20,}/ }
];

const ASSIGNMENT_REGEX = /(?:META_ACCESS_TOKEN|TELEGRAM_BOT_TOKEN|SUPABASE_SERVICE_ROLE_KEY)\s*=\s*(.+)/i;
const PLACEHOLDER_PREFIXES = /^(TU_|YOUR_|PLACEHOLDER|<TU_|<YOUR_|<PLACEHOLDER|\$|process\.env)/i;

const findings = [];

function isExcludedFile(relPath, fileName) {
  if (EXCLUDE_FILES.has(fileName) || EXCLUDE_FILES.has(relPath)) {
    return true;
  }
  const parts = relPath.split(path.sep);
  if (parts.some((p) => EXCLUDE_DIRS.has(p))) {
    return true;
  }
  return false;
}

function scanFile(filePath, relPath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    // Si no se puede leer como texto (binario o permisos), se omite
    return;
  }

  const lines = content.split(/\r?\n/);
  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // 1. Patrones genéricos de llaves
    for (const pat of GENERIC_PATTERNS) {
      if (pat.regex.test(line)) {
        findings.push({
          file: relPath,
          line: lineNum,
          description: pat.name
        });
        return;
      }
    }

    // 2. Asignaciones con valor real
    const match = line.match(ASSIGNMENT_REGEX);
    if (match) {
      const rawValue = match[1].trim().replace(/^['"]|['"]$/g, '');
      const isPlaceholder = rawValue === '' || PLACEHOLDER_PREFIXES.test(rawValue);
      if (!isPlaceholder) {
        findings.push({
          file: relPath,
          line: lineNum,
          description: 'Asignación de variable sensible con valor real (no placeholder)'
        });
      }
    }
  });
}

function getCandidateFiles() {
  try {
    const out = execFileSync(
      'git',
      ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
      { cwd: ROOT_DIR, encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 }
    );
    return out.split('\0').filter(Boolean);
  } catch (err) {
    return null;
  }
}

function walkDir(currentDir) {
  let entries;
  try {
    entries = fs.readdirSync(currentDir, { withFileTypes: true });
  } catch (err) {
    return;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) {
        continue;
      }
      walkDir(path.join(currentDir, entry.name));
    } else if (entry.isFile()) {
      const fullPath = path.join(currentDir, entry.name);
      const relPath = path.normalize(path.relative(ROOT_DIR, fullPath));
      if (isExcludedFile(relPath, entry.name)) {
        continue;
      }
      scanFile(fullPath, relPath);
    }
  }
}

// Ejecutar escaneo (priorizando archivos no ignorados por Git)
const gitFiles = getCandidateFiles();
if (gitFiles !== null) {
  for (const gf of gitFiles) {
    const fullPath = path.join(ROOT_DIR, gf);
    const relPath = path.normalize(gf);
    const fileName = path.basename(fullPath);
    if (isExcludedFile(relPath, fileName) || !fs.existsSync(fullPath)) {
      continue;
    }
    try {
      if (!fs.statSync(fullPath).isFile()) continue;
    } catch (err) {
      continue;
    }
    scanFile(fullPath, relPath);
  }
} else {
  walkDir(ROOT_DIR);
}

if (findings.length > 0) {
  console.error('\n🚨 ALERTA: Se detectaron posibles secretos en el repositorio:');
  findings.forEach((f) => {
    console.error(`  - ${f.file}:${f.line} [${f.description}] (valor oculto por seguridad)`);
  });
  console.error('\nPor favor remueve las credenciales o usa variables de entorno antes de continuar.\n');
  process.exit(1);
} else {
  console.log('OK: No se encontraron secretos en el repositorio.');
  process.exit(0);
}
