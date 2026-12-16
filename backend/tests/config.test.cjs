const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../src/config.cjs');

test('la configuración usa valores locales en desarrollo', () => {
  assert.deepEqual(loadConfig({}), {
    production: false,
    port: 3001,
    origin: 'http://localhost:3000'
  });
});

test('producción exige un origen HTTPS exacto', () => {
  const production = { NODE_ENV: 'production' };
  assert.throws(() => loadConfig(production), /APP_ORIGIN/);
  assert.throws(() => loadConfig({ ...production, APP_ORIGIN: 'http://tienda.example' }), /https/);
  assert.throws(
    () => loadConfig({ ...production, APP_ORIGIN: 'https://tienda.example/' }),
    /origen/
  );
  assert.equal(
    loadConfig({ ...production, APP_ORIGIN: 'https://tienda.example', PORT: '8080' }).port,
    8080
  );
  // A local production smoke test keeps working without TLS.
  assert.equal(
    loadConfig({ ...production, APP_ORIGIN: 'http://localhost:3001' }).origin,
    'http://localhost:3001'
  );
});

test('se rechaza un puerto inválido', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT/);
});
