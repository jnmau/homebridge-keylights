# TODO

Follow-ups after the 1.4.0 release.

## Automated tests

Do this first, as it makes the major updates below safer to merge.

- [ ] Add a fake light (HTTP server and mDNS announcement) to test against
- [ ] Cover registration retries, polling, "No Response", reconnecting and outdated poll responses
- [ ] Run the tests in the build workflow on all supported Node.js versions

## Major development updates

- [ ] Homebridge 2 ([#856](https://github.com/jnmau/homebridge-keylights/pull/856)), also resolves the dismissed `semver` alert
- [ ] TypeScript 6 ([#812](https://github.com/jnmau/homebridge-keylights/pull/812))
- [ ] `@eslint/js` 10 ([#771](https://github.com/jnmau/homebridge-keylights/pull/771))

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
