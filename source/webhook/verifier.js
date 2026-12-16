/**
 * source/webhook/verifier.js
 * Verificación Criptográfica HMAC-SHA256 y Handshake del Webhook de Meta
 * 
 * Reglas de Seguridad (ANEXO-SEGURIDAD.md):
 * 1. Comparación en tiempo constante estricta (crypto.timingSafeEqual).
 * 2. Validación de prefijo 'sha256='.
 * 3. Handshake de suscripción 'hub.mode=subscribe'.
 */

const crypto = require('crypto');

/**
 * Valida la firma HMAC-SHA256 del cuerpo crudo (rawBody)
 * @param {string|Buffer} rawBody - Cuerpo sin parsear de la petición POST
 * @param {string} signatureHeader - Cabecera X-Hub-Signature-256 (ej: 'sha256=abcdef...')
 * @param {string} appSecret - Secreto de aplicación de Meta (META_APP_SECRET)
 * @returns {boolean} true si la firma es auténtica
 */
function verifyWebhookSignature(rawBody, signatureHeader, appSecret) {
  if (!signatureHeader || typeof signatureHeader !== 'string') {
    return false;
  }

  if (!signatureHeader.startsWith('sha256=')) {
    return false;
  }

  if (!appSecret) {
    return false;
  }

  const receivedSignatureHex = signatureHeader.substring(7).trim();
  if (!receivedSignatureHex) {
    return false;
  }

  const computedSignatureHex = crypto
    .createHmac('sha256', appSecret)
    .update(rawBody || '', 'utf8')
    .digest('hex');

  const receivedBuffer = Buffer.from(receivedSignatureHex, 'hex');
  const computedBuffer = Buffer.from(computedSignatureHex, 'hex');

  // Si las longitudes difieren, timingSafeEqual arroja excepción; verificamos antes
  if (receivedBuffer.length !== computedBuffer.length) {
    return false;
  }

  try {
    return crypto.timingSafeEqual(receivedBuffer, computedBuffer);
  } catch (err) {
    return false;
  }
}

/**
 * Valida el handshake de verificación de suscripción GET de Meta
 * @param {string} mode - hub.mode
 * @param {string} verifyToken - hub.verify_token
 * @param {string} challenge - hub.challenge
 * @param {string} expectedToken - META_VERIFY_TOKEN configurado
 * @returns {{ statusCode: number, body: string }}
 */
function handleVerifyToken(mode, verifyToken, challenge, expectedToken) {
  if (mode === 'subscribe' && verifyToken && verifyToken === expectedToken) {
    return {
      statusCode: 200,
      body: challenge || ''
    };
  }

  return {
    statusCode: 403,
    body: 'Forbidden: Verificación de token inválida'
  };
}

module.exports = {
  verifyWebhookSignature,
  handleVerifyToken
};
