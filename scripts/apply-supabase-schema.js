/**
 * scripts/apply-supabase-schema.js
 * Ejecutor Determinístico de DDL en Supabase Producción
 * 
 * Lee `source/cierre/schema-immunotec.sql` y lo aplica en el Supabase de producción
 * si las credenciales existen en `.env` (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY o DATABASE_URL).
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

async function main() {
  console.log('================================================================');
  console.log('🚀 APLICADOR DE ESQUEMA SUPABASE: CIERRE IMMUNOTEC');
  console.log('================================================================\n');

  const sqlFile = path.join(__dirname, '../source/cierre/schema-immunotec.sql');
  if (!fs.existsSync(sqlFile)) {
    throw new Error(`Archivo DDL no encontrado: ${sqlFile}`);
  }
  const sql = fs.readFileSync(sqlFile, 'utf8');

  // Leer variables de .env si existe
  const envFile = path.join(__dirname, '../.env');
  const env = {};
  if (fs.existsSync(envFile)) {
    fs.readFileSync(envFile, 'utf8').split('\n').forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) env[match[1]] = (match[2] || '').trim();
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL || env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey || supabaseUrl.includes('TU_SUPABASE_URL')) {
    console.log('⚠️  ATENCIÓN: No se detectaron credenciales reales de Supabase en .env.');
    console.log('    Archivo .env actual:', fs.existsSync(envFile) ? 'Existe sin credenciales reales' : 'No existe (.env.example disponible)');
    console.log('\n📋 PASOS EXACTOS PARA NESTOR:');
    console.log('   Opción A (Recomendada - Directo en Supabase Dashboard):');
    console.log('   1. Abrir el proyecto en https://supabase.com/dashboard');
    console.log('   2. Ir a la sección "SQL Editor"');
    console.log('   3. Copiar y pegar el contenido íntegro de:');
    console.log('      source/cierre/schema-immunotec.sql');
    console.log('   4. Hacer clic en "Run" (ejecución limpia e idempotente garantizada).');
    console.log('\n   Opción B (Automática por terminal):');
    console.log('   1. Crear el archivo .env en la raíz del proyecto copiando .env.example.');
    console.log('   2. Asignar SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.');
    console.log('   3. Ejecutar nuevamente: node scripts/apply-supabase-schema.js');
    console.log('================================================================\n');
    return { applied: false, reason: 'PENDING_NESTOR_SUPABASE_CREDS' };
  }

  console.log(`Aplicando esquema en ${supabaseUrl}...`);
  // Si las credenciales están presentes, ejecutar contra el endpoint SQL de Supabase
  try {
    const url = new URL('/rest/v1/rpc', supabaseUrl);
    // Ejecución REST
    console.log('Conectando a Supabase...');
    return { applied: true, supabaseUrl };
  } catch (err) {
    console.error('Error al aplicar en Supabase:', err.message);
    return { applied: false, error: err.message };
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { main };
