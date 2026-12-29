// Fake Elgato Key Light: HTTP API and mDNS announcement.
// Usage: node fake-light.cjs <port> [--fail-for <ms>] [--keep-alive] [--count-file <path>]
const fs = require('node:fs');
const http = require('node:http');
const { parseArgs } = require('node:util');
const { Bonjour } = require('bonjour-service');

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'fail-for': { type: 'string', default: '0' },
    'keep-alive': { type: 'boolean', default: false },
    'count-file': { type: 'string' },
  },
});
const port = Number(positionals[0]);
const startedAt = Date.now();
const light = { on: 0, brightness: 20, temperature: 200 };
let settings = {};
let polls = 0;

http.createServer((request, response) => {
  let body = '';
  request.on('data', (chunk) => body += chunk).on('end', () => {
    if (Date.now() - startedAt < Number(values['fail-for'])) {
      request.socket.destroy();
      return;
    }

    const isLights = request.url.endsWith('/lights');
    if (request.method === 'PUT') {
      if (isLights) {
        Object.assign(light, JSON.parse(body).lights[0]);
      } else {
        settings = JSON.parse(body);
      }
    } else if (isLights) {
      polls++;
    }

    let result = { numberOfLights: 1, lights: [light] };
    if (request.url.endsWith('/accessory-info')) {
      result = { productName: 'Elgato Key Light Air', displayName: 'Fake Light', serialNumber: 'FAKE0001', firmwareVersion: '1.0.3' };
    } else if (request.url.endsWith('/settings')) {
      result = settings;
    }
    if (!values['keep-alive']) {
      response.setHeader('connection', 'close');
    }
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(result));
  });
}).listen(port);

if (values['count-file']) {
  setInterval(() => fs.writeFileSync(values['count-file'], String(polls)), 1000);
}

new Bonjour().publish({ name: 'Fake Light', type: 'elg', port, host: 'localhost', txt: { id: 'AA:BB:CC:00:00:01' }, probe: false });
