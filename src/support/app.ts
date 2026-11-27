import { driver } from '@wdio/globals';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { catalogScreen } from '../screens/CatalogScreen.js';
import { APP_PACKAGE } from './selectors.js';

export const REPORT_DIR = path.resolve(import.meta.dirname, '../../reports');
export const SCREENSHOT_DIR = path.join(REPORT_DIR, 'screenshots');

/**
 * Kills and relaunches the app so each test starts on the catalog with an empty cart,
 * logged out and default sort. Cart, session and sort live in process memory in this app,
 * so a cold start is a complete reset (faster than reinstalling or clearing data).
 */
export async function restartApp(): Promise<void> {
  await driver.execute('mobile: terminateApp', { appId: APP_PACKAGE });
  await driver.execute('mobile: activateApp', { appId: APP_PACKAGE });
  try {
    await catalogScreen.waitForScreen();
  } catch (error) {
    await captureFailure('start-screen');
    throw error;
  }
}

/** Saves screenshot + UI hierarchy; also used when a hook fails (afterTest does not run for hooks). */
export async function captureFailure(name: string): Promise<void> {
  await mkdir(SCREENSHOT_DIR, { recursive: true });
  await driver.saveScreenshot(path.join(SCREENSHOT_DIR, `FAILED--${fileSafe(name)}-${Date.now()}.png`));
  await writeFile(path.join(SCREENSHOT_DIR, `FAILED--${fileSafe(name)}-${Date.now()}.xml`), await driver.getPageSource());
}

export const fileSafe = (text: string) => text.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 120);

/** Saves a proof-of-result screenshot to reports/screenshots (uploaded by CI). */
export async function saveEvidence(name: string): Promise<void> {
  await mkdir(SCREENSHOT_DIR, { recursive: true });
  await driver.saveScreenshot(path.join(SCREENSHOT_DIR, `evidence--${fileSafe(name)}.png`));
}

