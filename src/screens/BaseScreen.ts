import { $, driver } from '@wdio/globals';
import { scrollIntoView } from '../support/selectors.js';

export const TIMEOUTS = {
  /** Screen transitions on a CI emulator (software GPU) can take several seconds. */
  screen: 20_000,
  element: 10_000,
} as const;

/**
 * Shared behaviour for all screen objects. A screen object owns its locators and exposes
 * user-level actions; assertions stay in the specs.
 */
export abstract class BaseScreen {
  /** A locator that is only present when this screen is shown. */
  protected abstract readonly anchor: string;

  async waitForScreen(timeout: number = TIMEOUTS.screen): Promise<this> {
    await $(this.anchor).waitForDisplayed({
      timeout,
      timeoutMsg: `${this.constructor.name} was not displayed within ${timeout} ms`,
    });
    return this;
  }

  async isShown(): Promise<boolean> {
    return $(this.anchor).isDisplayed();
  }

  protected async tap(selector: string): Promise<void> {
    const element = $(selector);
    await element.waitForDisplayed({ timeout: TIMEOUTS.element });
    await element.click();
  }

  /** Scrolls the screen's scroll container to the element, then taps it. */
  protected async scrollAndTap(uiSelector: string): Promise<void> {
    const element = $(scrollIntoView(uiSelector));
    await element.waitForDisplayed({ timeout: TIMEOUTS.element });
    await element.click();
  }

  protected async type(selector: string, value: string): Promise<void> {
    const field = $(selector);
    await field.waitForDisplayed({ timeout: TIMEOUTS.element });
    await field.clearValue();
    if (value !== '') {
      await field.setValue(value);
    }
  }

  protected async textOf(selector: string): Promise<string> {
    const element = $(selector);
    await element.waitForDisplayed({ timeout: TIMEOUTS.element });
    return (await element.getText()).trim();
  }

  /** The soft keyboard can cover the primary button on small screens. */
  async hideKeyboard(): Promise<void> {
    if (await driver.isKeyboardShown()) {
      await driver.hideKeyboard();
    }
  }
}
