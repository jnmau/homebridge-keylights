// Takes about 70 seconds: failing registration, control, "No Response", reconnecting on another port and restarting while the light is off
import { check, finish, Homebridge, homebridgeInstallations, startLight, waitFor } from './helpers.mjs';

const NO_RESPONSE = -70402;
const port = 20000 + process.pid % 20000;
const homebridges = homebridgeInstallations().map((installation) => new Homebridge('reconnect', installation));
const [first] = homebridges;

let light = startLight(port, ['--fail-for', '9000']);
homebridges.forEach((homebridge) => homebridge.start());
await waitFor('registered after failed first attempt', homebridges, (homebridge) => homebridge.findLight(), 28000);

check('write is accepted', await first.write('on', true));
check('written value is read back', await first.read('on') === 1);
await waitFor('change is visible', homebridges, async (homebridge) => await homebridge.read('on') === 1, 13000);

light.kill('SIGKILL');
await waitFor('"No Response" is reported', homebridges, async (homebridge) => await homebridge.read('on') === NO_RESPONSE, 45000);

light = startLight(port + 1);
await waitFor('reconnected on new port', homebridges, async (homebridge) => await homebridge.read('on') === 0, 75000);

light.kill('SIGKILL');
await Promise.all(homebridges.map((homebridge) => homebridge.stop()));
homebridges.forEach((homebridge) => homebridge.start());
await waitFor('cached accessory shows "No Response"', homebridges,
  async (homebridge) => await homebridge.findLight() && await homebridge.read('on') === NO_RESPONSE, 12000);
finish();
