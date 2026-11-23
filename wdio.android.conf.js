'use strict';

/**
 * WebdriverIO config for native Android tests (tests/native/shared + tests/native/android).
 * The Dashboard Mobile App view runs `wdio run ./wdio.android.conf.js --spec ...` with ANDROID_* env;
 * from the CLI set ANDROID_APP_PACKAGE / ANDROID_APP_ACTIVITY / ANDROID_UDID in .env.
 * Appium: started by @wdio/appium-service unless APPIUM_EXTERNAL=true (then use APPIUM_HOST/PORT).
 */

const { buildAndroidCapabilities, appiumConnection } = require('./core/native/androidCapabilities');
const { nativeSpecs, ensureRunId, reporters, hooks } = require('./core/native/wdioShared');

const runId = ensureRunId();
const appium = appiumConnection();

exports.config = {
  runner: 'local',
  hostname: appium.hostname,
  port: appium.port,
  path: '/',
  specs: nativeSpecs('android'),
  maxInstances: 1,
  capabilities: [buildAndroidCapabilities()],
  logLevel: 'warn',
  waitforTimeout: 15000,
  connectionRetryTimeout: 180000,
  connectionRetryCount: 1,
  services: appium.useExternalServer
    ? []
    : [['appium', { command: 'appium', args: { address: appium.hostname, port: appium.port } }]],
  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 5 * 60 * 1000 },
  reporters: reporters('android', runId),
  ...hooks('android', runId),
};
