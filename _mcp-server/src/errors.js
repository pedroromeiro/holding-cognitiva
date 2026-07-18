// ==================== ERRORS ====================
// Tratamento de erro centralizado e logging

const fs = require('fs');
const path = require('path');
const { VAULT_ROOT, timestamp } = require('./utils');

const LOG_DIR = path.join(VAULT_ROOT, '_Logs');
const ERROR_LOG = path.join(LOG_DIR, 'error.log');
const MAX_LOG_SIZE = 1024 * 1024; // 1MB

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
}

function rotateLog() {
  if (!fs.existsSync(ERROR_LOG)) return;
  const stat = fs.statSync(ERROR_LOG);
  if (stat.size > MAX_LOG_SIZE) {
    const rotated = ERROR_LOG.replace('.log', `-${Date.now()}.log`);
    fs.renameSync(ERROR_LOG, rotated);
  }
}

function logError(context, error) {
  ensureLogDir();
  rotateLog();
  const entry = `[${timestamp()}] [${context}] ${error.message}\n${error.stack || '(no stack)'}\n`;
  fs.appendFileSync(ERROR_LOG, entry, 'utf-8');
}

function safeHandler(fn, context) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      logError(context, error);
      return {
        status: 'error',
        erro: error.message,
        contexto: context,
        timestamp: timestamp(),
      };
    }
  };
}

function wrapAllHandlers(registry, context) {
  const wrapped = {};
  for (const [name, handler] of Object.entries(registry)) {
    wrapped[name] = safeHandler(handler, `${context}:${name}`);
  }
  return wrapped;
}

module.exports = {
  logError,
  safeHandler,
  wrapAllHandlers,
  ERROR_LOG,
};
