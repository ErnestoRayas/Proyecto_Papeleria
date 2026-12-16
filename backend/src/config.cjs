// Startup configuration: fail fast on a deployment that would silently misbehave.
function loadConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const port = Number(env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un número de puerto válido.');
  }
  const origin = env.APP_ORIGIN || (production ? '' : 'http://localhost:3000');
  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    throw new Error(
      'Define APP_ORIGIN con el origen público exacto, por ejemplo https://tu-dominio.com.'
    );
  }
  if (parsed.origin !== origin) {
    throw new Error(
      `APP_ORIGIN debe ser solo el origen, sin ruta ni barra final: ${parsed.origin}`
    );
  }
  // Session cookies are Secure in production, so anything but HTTPS (or a local test) cannot log in.
  const local = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  if (production && parsed.protocol !== 'https:' && !local) {
    throw new Error('En producción APP_ORIGIN debe usar https://.');
  }
  return { production, port, origin };
}
module.exports = { loadConfig };
