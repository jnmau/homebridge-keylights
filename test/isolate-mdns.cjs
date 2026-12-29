// Preload (node --require) that keeps mDNS traffic on this machine and separates parallel test runs.
// MDNS_PORT replaces the default port 5353, so real lights and other runs are neither seen nor disturbed.
const { Socket } = require('node:dgram');

const port = Number(process.env.MDNS_PORT);
const { setMulticastTTL, bind, send } = Socket.prototype;

Socket.prototype.setMulticastTTL = function () {
  return setMulticastTTL.call(this, 0);
};
Socket.prototype.bind = function (target, ...args) {
  if (target === 5353) {
    target = port;
  } else if (target?.port === 5353) {
    target = { ...target, port };
  }
  return bind.call(this, target, ...args);
};
Socket.prototype.send = function (...args) {
  return send.apply(this, args.map((arg) => arg === 5353 ? port : arg));
};
