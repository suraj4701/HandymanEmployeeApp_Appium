// Launch the local ApiDemos APK using Appium + WebdriverIO
const path = require('path');
const { remote } = require('webdriverio');
const assert = require('assert');

// Resolve the APK path relative to this project, avoiding issues with spaces in Windows paths
const apkPath = path.join(__dirname, 'apps', 'ApiDemos-debug.apk');

const capabilities = {
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android',
  'appium:app': apkPath,
  'appium:newCommandTimeout': 3000,
};

const wdOpts = {
  hostname: process.env.APPIUM_HOST || 'localhost',
  port: parseInt(process.env.APPIUM_PORT, 10) || 4723,
  logLevel: 'info',
  capabilities,
};

async function main() {
  let driver;
  try {
    driver = await remote(wdOpts);
    // Verify the app launched successfully
    let launched = false;
    try {
      const appTile = await driver.$('~App');
      launched = await appTile.isExisting();
    } catch (e) {
      // ignore and try package-based heuristic below
    }

    if (!launched && driver.getCurrentPackage) {
      try {
        const pkg = await driver.getCurrentPackage();
        if (typeof pkg === 'string' && /apis/i.test(pkg)) {
          launched = true;
        }
      } catch (e) { }
    }

    assert(launched, 'Expected ApiDemos to be launched');

    // Keep the app open briefly so you can see it
    await driver.pause(5000);
  } finally {
    if (driver) {
      await driver.deleteSession();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

// Only the APK launcher above is intended to run in this project.
