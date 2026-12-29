# TODO

Follow-ups after the 1.4.0 release.

## Rewrite to current Homebridge standards

Happens on the `next` branch, in small steps with the tests run after each one. References: [plugin template](https://github.com/homebridge/homebridge-plugin-template) and [certification checks](https://github.com/homebridge/plugins/blob/latest/CHECKS.md).

Existing accessories must keep their identity, so users don't lose rooms and automations. The reconnect behaviour from 1.4.0 should stay the same.

### To decide

- [ ] Drop Node.js 20 and release as 2.0.0? The template requires Node.js 22 or later, and Homebridge 2 doesn't support 20

### 1. Certification warnings

Could also be released on its own as 1.4.1.

- [ ] Add `homepage` to `package.json`
- [ ] Add the `supports-hap` keyword to `package.json`
- [ ] Turn `required` into a list in `config.schema.json`

### 2. Tooling

- [ ] Homebridge 2 as development dependency ([#856](https://github.com/jnmau/homebridge-keylights/pull/856)), also resolves the dismissed `semver` alert
- [ ] TypeScript 6 ([#812](https://github.com/jnmau/homebridge-keylights/pull/812))
- [ ] `@eslint/js` 10 ([#771](https://github.com/jnmau/homebridge-keylights/pull/771))
- [ ] Match `tsconfig.json`, the lint script and the build workflow with the template

### 3. Automated tests

- [x] Add a fake light and test scripts (see `test/README.md`)
- [ ] Run the tests in the build workflow on all supported Node.js versions
- [ ] Include the test scripts in linting

### 4. Accessory code

- [ ] Replace the callback handlers with `onGet`/`onSet`

### 5. Structure

- [ ] Separate the light's connection, state and HomeKit code
- [ ] Only save plain data with the accessory instead of the whole light object
- [ ] Fix the typo in the file name `keyLightsPlatfom.ts`

### 6. Settings

- [ ] Validate the settings and log a clear message for wrong values

## Dependabot

- [ ] Group updates into one weekly PR
- [ ] Ignore major updates of `@types/node`, as the types should match the oldest supported Node.js version

## Older issues

Ask for a retest with 1.4.0:

- [ ] [#6](https://github.com/jnmau/homebridge-keylights/issues/6): Keylights occasionally become unresponsive
- [ ] [#96](https://github.com/jnmau/homebridge-keylights/issues/96): "Could not register accessory, skipping…"
- [ ] [#122](https://github.com/jnmau/homebridge-keylights/issues/122): skipping Elgato Key Light Air
- [ ] [#206](https://github.com/jnmau/homebridge-keylights/issues/206): "Could not register accessory" homebridge in docker
- [ ] [#399](https://github.com/jnmau/homebridge-keylights/issues/399): Key Lights found by plugin, homekit says no response
- [ ] [#570](https://github.com/jnmau/homebridge-keylights/issues/570): Discovered but could not be registered

Close:

- [ ] [#530](https://github.com/jnmau/homebridge-keylights/issues/530): Homebridge 2.0, supported since 1.3.0

## Housekeeping

- [ ] Remove the old development bridge from Apple Home, if it's still paired
