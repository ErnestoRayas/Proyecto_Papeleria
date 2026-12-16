const { openDatabase } = require('./database/connection.cjs');
const { createSessionRepository } = require('./repositories/sessions.cjs');
const { loadConfig } = require('./config.cjs');
const { createApp } = require('./app.cjs');

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(`Configuración inválida: ${error.message}`);
  process.exit(1);
}

const db = openDatabase();
const sessions = createSessionRepository(db);
const server = createApp(db, { production: config.production, origin: config.origin }).listen(
  config.port,
  () => console.log(`Papelería Karen API: http://localhost:${config.port}`)
);

// Expired sessions and recovery codes are useless rows; remove them hourly.
const cleanup = setInterval(() => {
  try {
    sessions.clearExpired(Date.now());
    sessions.clearExpiredResets(Date.now());
  } catch (error) {
    console.error(error);
  }
}, 3600000);
cleanup.unref();

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  clearInterval(cleanup);
  // Stop accepting connections, let in-flight requests finish, then close SQLite cleanly.
  const force = setTimeout(() => process.exit(1), 10000);
  force.unref();
  server.close(() => {
    db.close();
    process.exit(0);
  });
  server.closeIdleConnections?.();
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, shutdown);
