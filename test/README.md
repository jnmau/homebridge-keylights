# Tests

These scripts run the plugin against a fake light in real Homebridge instances. All network traffic stays on this machine, so real lights are neither needed nor affected. Every run uses its own temporary folder, so they can run in parallel.

Build the plugin first with `npm run build`.

| Script | Checks | Duration |
|---|---|---|
| `node test/stale-poll.mjs` | Outdated poll responses don't revert changes | 5 seconds |
| `node test/upgrade.mjs` | Upgrading from an older version keeps the accessory and corrects the colour temperature range | 10 seconds |
| `node test/reconnect.mjs` | Registration, control, "No Response", reconnecting and restarting | 70 seconds |
| `node test/memory.mjs [minutes]` | Prints memory usage with accelerated polling and rediscovery, which must level off | 4 minutes |

## Options

These are set as environment variables:

- `HOMEBRIDGE_DIRS`: additional Homebridge installations to test with, e.g. `/path/to/node_modules/homebridge`. The version in this repository is always used.
- `PLUGIN_DIR`: tests another copy of the plugin, e.g. an installed package. Defaults to this repository.
- `OLD_PLUGIN_DIR`: the older version for `upgrade.mjs`, e.g. from `npm install --prefix /tmp/old homebridge-keylights@1.3.3`
