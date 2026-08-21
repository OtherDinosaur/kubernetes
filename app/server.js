const http = require('node:http');

const port = Number(process.env.PORT || 3000);
const hostname = process.env.HOSTNAME || 'local';

function response(res, statusCode, body) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function createServer(environment = process.env) {
  return http.createServer((req, res) => {
    if (req.url === '/healthz') {
      return response(res, 200, { status: 'ok' });
    }

    if (req.url === '/' || req.url === '/api/message') {
      return response(res, 200, {
        message: environment.APP_MESSAGE || 'Kubernetes em funcionamento',
        environment: environment.APP_ENV || 'development',
        version: environment.APP_VERSION || '1.0.0',
        instance: hostname,
        secretConfigured: Boolean(environment.APP_TOKEN)
      });
    }

    return response(res, 404, { error: 'Rota não encontrada' });
  });
}

if (require.main === module) {
  createServer().listen(port, () => {
    console.log(`Servidor disponível em http://localhost:${port}`);
  });
}

module.exports = { createServer };
