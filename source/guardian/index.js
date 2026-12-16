/**
 * source/guardian/index.js
 * Exportación centralizada del Guardián de Cuota
 */

const { QuotaGuardian, DEFAULT_MONTHLY_LIMIT, DEFAULT_THRESHOLDS } = require('./quota-guardian');

module.exports = {
  QuotaGuardian,
  DEFAULT_MONTHLY_LIMIT,
  DEFAULT_THRESHOLDS
};
