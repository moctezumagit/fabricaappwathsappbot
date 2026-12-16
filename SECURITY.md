# Seguridad

Políticas y lineamientos de seguridad para el repositorio y la plataforma de la Fábrica de Agentes ARM para WhatsApp.

---

### (a) Repositorio Público y Manejo de Credenciales
Este repositorio es público. **Jamás se sube un secreto ni credencial al control de versiones.** Toda variable sensible, token de API o contraseña vive exclusivamente en el archivo `.env` local o en las variables de entorno del servidor VPS, nunca en git. El archivo `.env` se encuentra explícitamente ignorado en `.gitignore`.

### (b) Protocolo ante Filtración de Llaves
En caso de que una llave o credencial sea expuesta o sospechosa de filtración accidental:
1. Se rota e invalida la credencial inmediatamente en el panel del proveedor (Meta, Supabase, Google Cloud, Telegram, etc.).
2. Se reescribe y purga el historial de git (usando herramientas como `git-filter-repo` o `bfg`) para eliminar cualquier rastro.
3. Se actualizan las variables de entorno en local y en el VPS con los nuevos valores.

### (c) Aislamiento por Tenant
Se utiliza una aplicación de WhatsApp Business y un número de teléfono exclusivo e independiente por cada tenant (cliente). Está estrictamente prohibido mezclar números, tokens o IDs de WhatsApp entre diferentes empresas.

### (d) Verificación Criptográfica del Webhook
Todo evento entrante de WhatsApp recibido a través del webhook de Meta debe validar obligatoriamente la firma HMAC SHA-256 (`x-hub-signature-256`) utilizando el `META_APP_SECRET` del tenant correspondiente antes de procesar el payload.

### (e) Row Level Security (RLS) en Base de Datos
Todas las tablas de la base de datos en Supabase / PostgreSQL (`tenants`, `leads`, `conversations`, `appointments`, etc.) deben tener habilitado Row Level Security (RLS) con políticas estrictas que impidan la lectura o escritura cruzada entre tenants.

### (f) Principio de Mínimo Privilegio en Google Cloud
La Service Account de Google utilizada para la sincronización con Google Calendar API debe configurarse con el principio de mínimo privilegio estricto, limitando sus permisos únicamente a la lectura y creación de eventos en los calendarios autorizados por cada tenant.

### (g) Datos del Demostrador y Simulación
No se deben usar datos reales ni información privada de clientes en los entornos de demostración. Los números de teléfono, nombres y tarifas del simulador local (`source/demo/index.html`) son completamente ficticios y orientativos.

### (h) Registro de Auditoría
Toda acción administrativa, agendamiento de cita, modificación de estado en el CRM o despacho de notificaciones debe generar un registro de auditoría con trazabilidad de: quién ejecutó la acción, cuándo se realizó (timestamp ISO 8601) y qué cambio específico se aplicó.

### (i) Escaneo Pre-Commit Automatizado
Para prevenir fugas accidentales antes de que ocurran:
- El script `scripts/check-secrets.js` escanea el repositorio en busca de patrones de secretos, llaves privadas y credenciales no parametrizadas.
- El script `scripts/install-hook.js` configura el hook nativo de git en `.git/hooks/pre-commit`, el cual ejecuta automáticamente `node scripts/check-secrets.js` antes de cada commit.
- Para activar el hook localmente, ejecute: `node scripts/install-hook.js`.

### (j) Plantilla .env.example
El archivo `.env.example` versionado en el repositorio contiene exclusivamente placeholders de muestra (`TU_..._AQUI`). Jamás debe incluir llaves de producción, tokens de prueba o secretos reales.
