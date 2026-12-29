import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const PIN = '031-45-154';
export const testDir = import.meta.dirname;
export const pluginDir = path.resolve(process.env.PLUGIN_DIR ?? path.join(testDir, '..'));
export const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'keylights-test-'));

const children = new Set();
process.on('exit', () => children.forEach((child) => child.kill('SIGKILL')));
['SIGINT', 'SIGTERM'].forEach((signal) => process.on(signal, () => process.exit(1)));

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const startedAt = Date.now();
export const log = (...args) => console.log(`${Math.round((Date.now() - startedAt) / 1000)}s`.padStart(4), ...args);

export const check = (label, passed) => {
  log(passed ? 'OK  ' : 'FAIL', label);
  if (!passed) {
    process.exitCode = 1;
  }
};

export function start(args, logName, env = {}) {
  const output = fs.openSync(path.join(workDir, `${logName}.log`), 'a');
  const child = spawn(process.execPath, ['--require', path.join(testDir, 'isolate-mdns.cjs'), ...args], {
    stdio: ['ignore', output, output],
    env: { ...process.env, MDNS_PORT: String(20000 + process.pid % 20000), ...env },
  });
  children.add(child);
  child.on('exit', () => children.delete(child));
  return child;
}

export const startLight = (port, args = [], env = {}) => start([path.join(testDir, 'fake-light.cjs'), String(port), ...args], 'light', env);

/** The Homebridge installations to test with: the development dependency and any listed in HOMEBRIDGE_DIRS */
export function homebridgeInstallations() {
  const extra = (process.env.HOMEBRIDGE_DIRS ?? '').split(path.delimiter).filter(Boolean);
  return [path.join(testDir, '..', 'node_modules', 'homebridge'), ...extra].map((dir) => {
    const { version, bin } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    return { version, bin: path.resolve(dir, typeof bin === 'string' ? bin : bin.homebridge) };
  });
}

let instances = 0;

/** A Homebridge instance that is controlled through its insecure HTTP API */
export class Homebridge {
  constructor(name, { version, bin }, { plugin = pluginDir, config = {}, env = {}, nodeArgs = [] } = {}) {
    const index = ++instances;
    this.name = `${name} (Homebridge ${version})`;
    this.port = 52000 + process.pid % 1000 * 10 + index;
    this.dir = path.join(workDir, `homebridge-${index}`);
    Object.assign(this, { bin, plugin, env, nodeArgs });
    fs.mkdirSync(this.dir);
    fs.writeFileSync(path.join(this.dir, 'config.json'), JSON.stringify({
      bridge: { name: `Test ${index}`, username: `0E:00:00:00:00:0${index}`, port: this.port, pin: PIN },
      platforms: [{ platform: 'ElgatoKeyLights', name: 'Key Lights', ...config }],
    }));
  }

  start() {
    const args = [...this.nodeArgs, this.bin, '-D', '-I', '-Q', '--strict-plugin-resolution', '-U', this.dir, '-P', this.plugin];
    this.process = start(args, path.basename(this.dir), this.env);
  }

  async stop() {
    const exited = new Promise((resolve) => this.process.once('exit', resolve));
    this.process.kill('SIGTERM');
    await exited;
  }

  request(method, url, body) {
    return new Promise((resolve) => {
      const headers = { authorization: PIN, 'content-type': 'application/json' };
      const options = { host: '127.0.0.1', port: this.port, path: url, method, agent: false, headers };
      const request = http.request(options, (response) => {
        let data = '';
        response.on('data', (chunk) => data += chunk).on('end', () => resolve({ status: response.statusCode, body: data && JSON.parse(data) }));
      });
      request.on('error', () => resolve({ status: 0 }));
      request.end(body && JSON.stringify(body));
    });
  }

  /** Looks up the characteristics of the light, returns false if it is not registered (yet) */
  async findLight() {
    const { status, body } = await this.request('GET', '/accessories');
    if (status !== 200) {
      return false;
    }
    const shortType = (type) => type.replace(/^0+/, '').split('-')[0];
    for (const accessory of body.accessories) {
      const service = accessory.services.find(({ type }) => shortType(type) === '43');
      if (service) {
        const find = (type) => service.characteristics.find((characteristic) => shortType(characteristic.type) === type);
        this.light = { aid: accessory.aid, on: find('25'), brightness: find('8'), temperature: find('CE') };
        return true;
      }
    }
    return false;
  }

  /** Returns the value of a characteristic, or the HAP status if it can't be read */
  async read(name) {
    const { body } = await this.request('GET', `/characteristics?id=${this.light.aid}.${this.light[name].iid}`);
    const result = body?.characteristics[0];
    return result?.status ? result.status : Number(result?.value);
  }

  async write(name, value) {
    const { status } = await this.request('PUT', '/characteristics', { characteristics: [{ aid: this.light.aid, iid: this.light[name].iid, value }] });
    return status === 204;
  }
}

/** Waits until the condition is met for all Homebridge instances */
export const waitFor = (label, homebridges, condition, timeout) => Promise.all(homebridges.map(async (homebridge) => {
  const end = Date.now() + timeout;
  let passed = false;
  while (!passed && Date.now() < end) {
    passed = await condition(homebridge);
    if (!passed) {
      await sleep(300);
    }
  }
  check(`${homebridge.name}: ${label}`, passed);
}));

export function finish() {
  log(process.exitCode ? 'Failed' : 'Passed', '- logs:', workDir);
  process.exit();
}
