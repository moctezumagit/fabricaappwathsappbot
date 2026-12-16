# ANEXO DE SEGURIDAD: POLÍTICAS Y ARQUITECTURA DE PROTECCIÓN

## Fábrica de Agentes ARM para WhatsApp

---

## 1. Gestión Segura de Secretos y Credenciales

* **Regla Inquebrantable:** Este repositorio es de naturaleza pública. Ninguna credencial, llave de API, secreto o token de acceso puede ser versionado en el historial de git bajo ninguna circunstancia.
* **Separación de Ambientes:**
  * **Ambiente de Desarrollo Local:** Toda variable de configuración sensible se almacena en el archivo `.env` en la raíz del proyecto. Este archivo está estrictamente ignorado por `.gitignore`.
  * **Ambiente de Producción (VPS):** En servidores VPS o contenedores de producción, las variables se inyectan a través del gestor de variables del sistema o mediante archivos `.env` protegidos con permisos Unix `0600` exclusivos para el usuario del servicio.
* **Plantilla Versionada (`.env.example`):**
  * El único archivo de configuración que reside en el repositorio es `.env.example`.
  * Contiene exclusivamente nombres de variables con valores placeholder (`TU_..._AQUI`). Jamás se incluyen llaves de prueba reales ni tokens caducados.

---

## 2. Escaneo Automatizado Pre-Commit

Para garantizar que ningún desarrollador o agente comprometa credenciales por error:
1. **Script de Verificación (`scripts/check-secrets.js`):**
   * Analiza de forma recursiva todo el código fuente excluyendo `.git`, `node_modules`, `temp` y `.env.example`.
   * Detecta patrones de riesgo: bloques de llaves privadas, tokens de GitHub, tokens de Slack, llaves de OpenAI y asignaciones de variables sensibles sin valor placeholder.
   * Si encuentra alguna coincidencia no autorizada, aborta con código de error `1`.
2. **Instalador de Hook Nativo (`scripts/install-hook.js`):**
   * Escribe el hook ejecutable en `.git/hooks/pre-commit`.
   * Invoca `node scripts/check-secrets.js` de forma automática antes de que git permita consolidar cualquier commit.
   * Comando de activación en nuevas estaciones: `node scripts/install-hook.js`.

---

## 3. Aislamiento Multi-Tenant con Row Level Security (RLS)

La arquitectura de datos en Supabase / PostgreSQL implementa aislamiento estricto por tenant. Ningún cliente puede leer, modificar ni listar datos pertenecientes a otra empresa.

### 3.1 Estándar de Columna `tenant_id`
Todas las tablas del dominio de negocio (`conversations`, `leads`, `appointments`, `audit_logs`) incluyen obligatoriamente la columna:
```sql
tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE
```

### 3.2 Políticas de Seguridad a Nivel de Fila (RLS)
Cada tabla tiene RLS habilitado y una política que compara el `tenant_id` con la variable de sesión activa de la conexión (`app.current_tenant_id`):

```sql
-- Habilitación obligatoria de RLS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Política de aislamiento estricto para leads
CREATE POLICY tenant_isolation_leads ON leads
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

-- Política de aislamiento estricto para citas
CREATE POLICY tenant_isolation_appointments ON appointments
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));
```

---

## 4. Cifrado en Reposo y en Tránsito

* **Cifrado en Tránsito (TLS 1.3):** Todas las comunicaciones entre Meta, el Webhook, Supabase y Google Calendar viajan cifradas bajo HTTPS con certificados TLS vigentes.
* **Cifrado en Reposo (Supabase):** Los discos y volúmenes de base de datos en Supabase operan con cifrado AES-256 nativo en almacenamiento. Datos especialmente sensibles como tokens de sincronización o números de Service Account se resguardan mediante columnas cifradas con extensión `pgcrypto` o mediante el gestor de secretos de Supabase Vault.

---

## 5. Validación Criptográfica del Webhook (HMAC SHA-256)

Para neutralizar ataques de falsificación de peticiones (spoofing) o inyección de eventos:
* Cada petición POST de Meta es autenticada contra el secreto de aplicación (`META_APP_SECRET`).
* La cabecera `X-Hub-Signature-256` contiene la firma generada por Meta.
* Se valida utilizando una función de comparación en tiempo constante:
  ```javascript
  const crypto = require('crypto');
  
  function verifyWebhookSignature(rawBody, signatureHeader, appSecret) {
    if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;
    const signature = signatureHeader.substring(7);
    const expectedSignature = crypto
      .createHmac('sha256', appSecret)
      .update(rawBody, 'utf8')
      .digest('hex');
    
    const sigBuffer = Buffer.from(signature, 'hex');
    const expBuffer = Buffer.from(expectedSignature, 'hex');
    if (sigBuffer.length !== expBuffer.length) return false;
    return crypto.timingSafeEqual(sigBuffer, expBuffer);
  }
  ```

---

## 6. Registro de Auditoría (Trazabilidad Quién / Cuándo / Qué)

Toda operación que modifique el estado de un lead, una cita o una configuración de tenant debe registrarse de forma inmutable:
* **Quién:** Identificador del actor (`agent_coordinator`, `agent_scheduler`, `operator_human`, o `system_webhook`).
* **Cuándo:** Marca temporal exacta en formato UTC ISO 8601 (`created_at`).
* **Qué:** Acción ejecutada (`APPOINTMENT_BOOKED`, `STATUS_CHANGED`, `LEAD_QUALIFIED`, `HANDOFF_TRIGGERED`), incluyendo estado previo y estado posterior en formato JSON.

---

## 7. Plan de Respuesta ante Incidentes de Seguridad

En el escenario de que una credencial sea expuesta o sospechosa de compromiso:
1. **Contención Inmediata:**
   * Invalidar y regenerar inmediatamente la llave afectada en la consola del proveedor (Meta Developer Console, Supabase Dashboard o Google Cloud IAM).
2. **Saneamiento del Historial:**
   * Purgar el commit o archivo comprometido del árbol de git utilizando herramientas como `git-filter-repo`.
   * Forzar la actualización del repositorio remoto para invalidar cualquier clon con el historial previo.
3. **Notificación y Registro:**
   * Documentar el vector de filtración en el registro de incidentes.
   * Notificar al dueño del negocio sobre el incidente y las medidas correctivas aplicadas en un plazo no mayor a 24 horas.

---

## 8. Privacidad en Entornos de Demostración y Simulación

* **Cero Datos Reales en el Prototipo:** El simulador navegable local (`source/demo/index.html`) opera únicamente con datos simulados y tarifas ficticias (ejemplo: escáner bonificable de \$450 MXN, limpiezas dentales orientativas).
* **Nombres y Teléfonos Ficticios:** Todo número de teléfono utilizado en pruebas de demostración emplea prefijos ficticios o números de prueba de WhatsApp Cloud API, evitando el uso de información de pacientes o clientes reales.
