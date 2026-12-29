// Runs accelerated polling and rediscovery for some minutes (default: 4) and prints the memory usage, which must level off
import fs from 'node:fs';
import path from 'node:path';
import { finish, Homebridge, homebridgeInstallations, startLight, testDir, workDir } from './helpers.mjs';

const minutes = Number(process.argv[2] ?? 4);
const installation = homebridgeInstallations().at(-1);
const scenarios = [
  { name: 'polling, new connections', config: { pollingRate: 5 } },
  { name: 'polling, reused connection', config: { pollingRate: 1 }, lightArgs: ['--keep-alive'] },
  { name: 'rediscovery', env: { REDISCOVERY_MS: '50' } },
];

scenarios.forEach((scenario, index) => {
  scenario.memoryFile = path.join(workDir, `memory-${index}`);
  scenario.countFile = path.join(workDir, `polls-${index}`);
  const isolated = { MDNS_PORT: String(41000 + process.pid % 1000 * 3 + index) };
  startLight(20000 + process.pid % 20000 + index, [...scenario.lightArgs ?? [], '--count-file', scenario.countFile], isolated);
  new Homebridge(scenario.name, installation, {
    config: scenario.config,
    env: { ...isolated, ...scenario.env, MEMORY_FILE: scenario.memoryFile },
    nodeArgs: ['--expose-gc', '--require', path.join(testDir, 'memory-probe.cjs')],
  }).start();
});

setTimeout(() => {
  for (const { name, memoryFile, countFile } of scenarios) {
    const samples = fs.readFileSync(memoryFile, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    const step = Math.ceil(samples.length / 12);
    console.log(`\n${name}, ${fs.readFileSync(countFile, 'utf8')} polls (memory in MiB)`);
    console.table(samples.filter((_, index) => index % step === 0 || index === samples.length - 1));
  }
  finish();
}, minutes * 60000);
