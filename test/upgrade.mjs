// Upgrades from another version of the plugin (OLD_PLUGIN_DIR) with a cached accessory and checks the colour temperature range
import { check, finish, Homebridge, homebridgeInstallations, pluginDir, startLight, waitFor } from './helpers.mjs';

if (!process.env.OLD_PLUGIN_DIR) {
  throw new Error('OLD_PLUGIN_DIR must be set to an installed older version of the plugin');
}

async function checkRange(homebridge) {
  const { minValue, maxValue } = homebridge.light.temperature;
  check(`${homebridge.name}: advertises 143-344 (${minValue}-${maxValue})`, minValue === 143 && maxValue === 344);
  for (const value of [143, 250, 344]) {
    check(`${homebridge.name}: accepts ${value}`, await homebridge.write('temperature', value));
  }
}

startLight(20000 + process.pid % 20000);
const homebridges = homebridgeInstallations().map((installation) => new Homebridge('upgrade', installation, { plugin: process.env.OLD_PLUGIN_DIR }));
homebridges.forEach((homebridge) => homebridge.start());
await waitFor('registered with old version', homebridges, (homebridge) => homebridge.findLight(), 28000);
const ids = homebridges.map(({ light }) => light.aid);

await Promise.all(homebridges.map((homebridge) => homebridge.stop()));
homebridges.forEach((homebridge) => {
  homebridge.plugin = pluginDir;
  homebridge.start();
});
await waitFor('restored with new version', homebridges, async (homebridge) => await homebridge.findLight() && await homebridge.read('on') === 0, 28000);
for (const [index, homebridge] of homebridges.entries()) {
  check(`${homebridge.name}: accessory is kept`, homebridge.light.aid === ids[index]);
  await checkRange(homebridge);
}
finish();
