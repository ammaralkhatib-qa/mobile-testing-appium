import { readFileSync } from 'node:fs';
import path from 'node:path';

interface AppConfig {
  version: string;
  apkFile: string;
  appPackage: string;
  launchActivity: string;
}

export const appConfig: AppConfig = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, '../../app.config.json'), 'utf8'),
);

export const APP_PACKAGE = appConfig.appPackage;

/**
 * Locator builders. Order of preference:
 * 1. accessibility id (content-desc) - stable, and what a screen reader announces;
 * 2. resource-id via UiSelector - for views the app gives no content-desc;
 * 3. visible text - only for dynamic list items (product names) or static labels.
 */
export const byA11y = (contentDesc: string) => `~${contentDesc}`;

export const byId = (resourceId: string) =>
  `android=new UiSelector().resourceId("${APP_PACKAGE}:id/${resourceId}")`;

export const byText = (text: string) => `android=new UiSelector().text("${text}")`;

export const byIdAndText = (resourceId: string, text: string) =>
  `android=new UiSelector().resourceId("${APP_PACKAGE}:id/${resourceId}").text("${text}")`;

/** Android framework ids, e.g. AlertDialog buttons (android:id/button1). */
export const byAndroidId = (resourceId: string) =>
  `android=new UiSelector().resourceId("android:id/${resourceId}")`;

/**
 * Scrolls the first scrollable container until the target is on screen.
 * `target` is a UiSelector expression, e.g. `new UiSelector().description("...")`.
 */
export const scrollIntoView = (target: string) =>
  `android=new UiScrollable(new UiSelector().scrollable(true).instance(0)).scrollIntoView(${target})`;

export const uiDescription = (contentDesc: string) => `new UiSelector().description("${contentDesc}")`;
export const uiResourceId = (resourceId: string) =>
  `new UiSelector().resourceId("${APP_PACKAGE}:id/${resourceId}")`;

export const byXPath = (expression: string) => expression;
