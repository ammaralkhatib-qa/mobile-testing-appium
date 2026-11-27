import { $, browser } from '@wdio/globals';
import { TIMEOUTS } from '../screens/BaseScreen.js';
import { byA11y, byId } from '../support/selectors.js';

/** The app bar shown on every main screen: menu, sort and cart (with item-count badge). */
class Header {
  private readonly menuButton = byA11y('View menu');
  private readonly sortButton = byA11y('Shows current sorting order and displays available sorting options');
  private readonly cartButton = byA11y('View cart');
  /** The badge view is GONE (absent from the hierarchy) while the cart is empty. */
  private readonly cartBadge = byId('cartTV');

  async openMenu(): Promise<void> {
    await $(this.menuButton).click();
  }

  async openSort(): Promise<void> {
    await $(this.sortButton).click();
  }

  async openCart(): Promise<void> {
    await $(this.cartButton).click();
  }

  /** Returns the number shown on the cart badge, or 0 when no badge is shown. */
  async cartCount(): Promise<number> {
    const badge = $(this.cartBadge);
    if (!(await badge.isDisplayed())) {
      return 0;
    }
    return Number.parseInt(await badge.getText(), 10);
  }

  async waitForCartCount(expected: number): Promise<void> {
    await browser.waitUntil(async () => (await this.cartCount()) === expected, {
      timeout: TIMEOUTS.element,
      timeoutMsg: `Cart badge did not show ${expected} (last value: ${await this.cartCount()})`,
    });
  }
}

export const header = new Header();
