const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../app/server');

async function request(server, path) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    http.get(`http://127.0.0.1:${address.port}${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    }).on('error', reject);
  });
}

const http = require('node:http');

test('expõe saúde e configuração sem revelar o segredo', async (t) => {
  const server = createServer({
    APP_MESSAGE: 'Ambiente de testes',
    APP_ENV: 'test',
    APP_VERSION: '1.2.3',
    APP_TOKEN: 'nao-expor'
  });
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());

  const health = await request(server, '/healthz');
  const message = await request(server, '/api/message');

  assert.deepEqual(health, { status: 200, body: { status: 'ok' } });
  assert.equal(message.status, 200);
  assert.equal(message.body.message, 'Ambiente de testes');
  assert.equal(message.body.environment, 'test');
  assert.equal(message.body.secretConfigured, true);
  assert.equal(JSON.stringify(message.body).includes('nao-expor'), false);
});

