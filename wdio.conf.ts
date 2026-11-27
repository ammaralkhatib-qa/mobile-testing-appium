import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileSafe, REPORT_DIR, SCREENSHOT_DIR } from './src/support/app.js';
import { appConfig } from './src/support/selectors.js';

const isCI = Boolean(process.env.CI);
const apkPath = process.env.APP_PATH ?? path.resolve(import.meta.dirname, 'apps', appConfig.apkFile);
// Separate JUnit/Appium-log folders per run, so the known-issues run never overwrites the main results.
const runDir = path.join(REPORT_DIR, process.env.REPORT_RUN ?? 'tests');

export const config: WebdriverIO.Config = {
  runner: 'local',
  tsConfigPath: './tsconfig.json',

  specs: ['./tests/specs/**/*.spec.ts'],
  suites: {
    knownIssues: ['./tests/known-issues/**/*.spec.ts'],
  },

  // One device, one session at a time. Each spec file gets a fresh Appium session.
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:app': apkPath,
      'appium:appPackage': appConfig.appPackage,
      'appium:appActivity': appConfig.launchActivity,
      'appium:appWaitActivity': `${appConfig.appPackage}.view.activities.*`,
      // Optional: target a specific device when several are connected (`adb devices`).
      ...(process.env.ANDROID_UDID ? { 'appium:udid': process.env.ANDROID_UDID } : {}),
      'appium:autoGrantPermissions': true,
      'appium:disableWindowAnimation': true,
      'appium:newCommandTimeout': 240,
      // Generous infra timeouts: a cold CI emulator installs and starts the UiAutomator2 server slowly.
      'appium:adbExecTimeout': 120_000,
      'appium:androidInstallTimeout': 180_000,
      'appium:uiautomator2ServerInstallTimeout': 120_000,
      'appium:uiautomator2ServerLaunchTimeout': 120_000,
    },
  ],

  logLevel: 'warn',
  bail: 0,
  waitforTimeout: 10_000,
  // Retries the HTTP connection to Appium only (infrastructure), never a failed assertion.
  connectionRetryTimeout: 240_000,
  connectionRetryCount: 2,

  services: [
    [
      'appium',
      {
        args: { address: '127.0.0.1', port: 4723, relaxedSecurity: false },
        logPath: runDir,
      },
    ],
  ],

  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: isCI ? 240_000 : 120_000,
    // Test-level retries hide flaky tests, so they stay off. Emulator infra failures are
    // handled once, at suite level, by scripts/run-ci-tests.mjs.
    retries: 0,
  },

  reporters: [
    'spec',
    [
      'junit',
      {
        outputDir: path.join(runDir, 'junit'),
        outputFileFormat: (options: { cid: string }) => `results-${options.cid}.xml`,
      },
    ],
  ],

  afterTest: async (test, _context, { passed }) => {
    if (passed) {
      return;
    }
    const name = fileSafe(`${test.parent} -- ${test.title}`);
    try {
      await mkdir(SCREENSHOT_DIR, { recursive: true });
      await browser.saveScreenshot(path.join(SCREENSHOT_DIR, `FAILED--${name}.png`));
      // The UI hierarchy at the moment of failure is the fastest way to debug a locator.
      await writeFile(path.join(SCREENSHOT_DIR, `FAILED--${name}.xml`), await browser.getPageSource());
    } catch (error) {
      console.warn(`Could not capture failure artefacts for "${name}": ${String(error)}`);
    }
  },
};
