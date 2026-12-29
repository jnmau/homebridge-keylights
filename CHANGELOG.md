## Changelog

#### [v1.4.0](https://github.com/derjayjay/homebridge-keylights/compare/d3c276f...v1.4.0)

Lights that become unreachable are now handled properly. Thanks to [@ehoppmann](https://github.com/ehoppmann) for the main part of this work!

- Fixed memory growth while a light is offline ([#850](https://github.com/jnmau/homebridge-keylights/issues/850))
- Lights that can't be registered at first are retried, and lights that are turned on later are found automatically
- Lights that stop responding are shown as "No Response" in HomeKit and reconnect automatically
- Changes made in HomeKit are no longer briefly reverted by outdated data
- Fixed the colour temperature range reported to HomeKit, which could make the warmest white fail
- Added support for Node.js v26
- Removed unused dependencies and updated the remaining ones

The default polling rate is now 10 seconds instead of 1, as frequent polling can make lights unresponsive. If `pollingRate` is set to `1000` in your configuration, consider removing it to use the new default.

#### [v1.3.3](https://github.com/derjayjay/homebridge-keylights/compare/v1.3.2...d3c276f)

Added support for Node.js v24 and removed support for v18. Bumped some package versions

#### [v1.3.2](https://github.com/derjayjay/homebridge-keylights/compare/v1.3.1...v1.3.2)

Changed how the allowed colour temperature range is set

#### [v1.3.1](https://github.com/derjayjay/homebridge-keylights/compare/v1.3.0...v1.3.1)

Fixed a bug where the plugin could not be loaded

#### [v1.3.0](https://github.com/derjayjay/homebridge-keylights/compare/v1.2.4...v1.3.0)

Preliminary support for Homebridge v2. Homebridge v1.8 or later is now required

#### [v1.2.4](https://github.com/derjayjay/homebridge-keylights/compare/v1.2.3...v1.2.4)

Bumped some package versions

#### [v1.2.3](https://github.com/derjayjay/homebridge-keylights/compare/v1.2.3...v1.2.2)

Bumped some package versions

#### [v1.2.2](https://github.com/derjayjay/homebridge-keylights/compare/v1.2.1...v1.2.2)

Bumped some package versions

#### [v1.2.1](https://github.com/derjayjay/homebridge-keylights/compare/v1.2.0...v1.2.1)

Added more keywords

#### [v1.2.0](https://github.com/derjayjay/homebridge-keylights/compare/v1.1.0...v1.2.0)

Fixed a bug where the mDNS referrer was used instead of the hostname. Added an option to switch between using the hosting and the IP address of the lights.

#### [v1.1.0](https://github.com/derjayjay/homebridge-keylights/compare/v1.0.2...v1.1.0)

Plugin is now verified by Homebridge. Optional settings no longer have a default value (making them non-optional), but use a placeholder.

#### [v1.0.2](https://github.com/derjayjay/homebridge-keylights/compare/v1.0.1...v1.0.2)

Lowered required Node version to maintenance LTS (i.e. Node.js v10)

#### [v1.0.1](https://github.com/derjayjay/homebridge-keylights/compare/v1.0.0...v1.0.1)

Added CHANGELOG.md

### [v1.0.0](https://github.com/derjayjay/homebridge-keylights/compare/v0.1.1...v1.0.0)

Implemented changing of device settings

#### [v0.1.1](https://github.com/derjayjay/homebridge-keylights/compare/v0.1.0...v0.1.1)

Added README.md with basic configuration

#### [v0.1.0](https://github.com/derjayjay/homebridge-keylights/compare/99da1a3...v0.1.0)

First implementation
