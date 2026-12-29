// A poll that was answered before a write must not revert the written value
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { check, finish, pluginDir, sleep } from './helpers.mjs';

const { KeyLightInstance } = await import(pathToFileURL(path.join(pluginDir, 'dist', 'keyLight.js')).href);
const state = { on: 0, brightness: 20, temperature: 200 };
let onDelayedPoll;

const server = http.createServer((request, response) => {
  let body = '';
  request.on('data', (chunk) => body += chunk).on('end', () => {
    response.setHeader('content-type', 'application/json');
    if (request.method === 'PUT') {
      Object.assign(state, JSON.parse(body).lights[0]);
      response.end('{}');
      return;
    }
    const result = JSON.stringify(request.url.endsWith('accessory-info') ? { displayName: 'Test' } : { lights: [{ ...state }] });
    if (onDelayedPoll && request.url.endsWith('/lights')) {
      setTimeout(() => response.end(result), 700);
      onDelayedPoll();
      onDelayedPoll = undefined;
    } else {
      response.end(result);
    }
  });
});
await new Promise((resolve) => server.listen(0, 'localhost', resolve));

const logger = { debug() {}, info() {}, warn() {}, error() {} };
const light = await KeyLightInstance.createInstance({ hostname: 'localhost', port: server.address().port, name: 'Test', mac: 'test' }, logger, 1000);
const changes = [];
light.onPropertyChanged = (property, value) => changes.push(`${property}=${value}`);

await new Promise((resolve) => onDelayedPoll = resolve);
await light.setProperty('on', 1);
await sleep(900);
check('outdated poll response is ignored', light.getProperty('on') === 1 && changes.length === 0);

await sleep(1500);
state.on = 0;
await sleep(1500);
check('external change is still detected', light.getProperty('on') === 0 && changes.join() === 'on=0');
finish();
