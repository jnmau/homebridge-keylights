// Preload (node --expose-gc --require) that records memory usage after garbage collection every 5 seconds.
// REDISCOVERY_MS speeds up the plugin's rediscovery interval of 60 seconds.
const fs = require('node:fs');

const { MEMORY_FILE, REDISCOVERY_MS } = process.env;
const { setInterval: originalSetInterval } = globalThis;
const startedAt = Date.now();
let rediscoveries = 0;

if (REDISCOVERY_MS) {
  globalThis.setInterval = (callback, delay, ...args) => {
    if (delay === 60000 && /browse/.test(String(callback))) {
      return originalSetInterval(() => {
        rediscoveries++;
        callback();
      }, Number(REDISCOVERY_MS));
    }
    return originalSetInterval(callback, delay, ...args);
  };
}

originalSetInterval(() => {
  globalThis.gc();
  globalThis.gc();
  const { rss, heapUsed } = process.memoryUsage();
  const toMiB = (bytes) => Number((bytes / 1024 / 1024).toFixed(1));
  const seconds = Math.round((Date.now() - startedAt) / 1000);
  fs.appendFileSync(MEMORY_FILE, JSON.stringify({ seconds, rss: toMiB(rss), heap: toMiB(heapUsed), rediscoveries }) + '\n');
}, 5000).unref();
