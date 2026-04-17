const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;

function emit(level, event, data) {
  if (LEVELS[level] < threshold) return;
  const entry = { ts: new Date().toISOString(), level, event, ...(data || {}) };
  const line = JSON.stringify(entry);
  (level === 'error' ? console.error : console.log)(line);
}

export const logger = {
  debug: (event, data) => emit('debug', event, data),
  info:  (event, data) => emit('info',  event, data),
  warn:  (event, data) => emit('warn',  event, data),
  error: (event, data) => emit('error', event, data),
};
