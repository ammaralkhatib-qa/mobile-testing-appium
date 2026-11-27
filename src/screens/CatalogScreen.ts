import { $, $$ } from '@wdio/globals';
import { byA11y, byId, byXPath, scrollIntoView, uiResourceId, APP_PACKAGE } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';

/** Product grid; the app's start screen. */
class CatalogScreen extends BaseScreen {
  protected readonly anchor = byA11y('Displays all products of catalog');
  private readonly title = byA11y('title');
  private readonly productTitles = byId('titleTV');
  private readonly productPrices = byId('priceTV');

  async heading(): Promise<string> {
    return this.textOf(this.title);
  }

  /** Product names currently rendered on screen, in grid order (row by row). */
  async visibleProductNames(): Promise<string[]> {
    return $$(this.productTitles).map((element) => element.getText());
  }

  /** Prices currently rendered on screen, in grid order, as numbers ("$ 29.99" -> 29.99). */
  async visibleProductPrices(): Promise<number[]> {
    const labels = await $$(this.productPrices).map((element) => element.getText());
    return labels.map(parsePrice);
  }

  async openProduct(name: string): Promise<void> {
    // The title text is not clickable; the product image in the same card opens the details.
    await $(scrollIntoView(`${uiResourceId('titleTV')}.text("${name}")`)).waitForDisplayed();
    await this.tap(productImageOf(name));
  }
}

const productImageOf = (name: string) =>
  byXPath(`//*[@resource-id='${APP_PACKAGE}:id/titleTV' and @text='${name}']/preceding-sibling::*[@resource-id='${APP_PACKAGE}:id/productIV']`);

/** Parses the app's price format, e.g. "$ 29.99". */
export function parsePrice(label: string): number {
  const value = Number.parseFloat(label.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value)) {
    throw new Error(`Cannot parse price from "${label}"`);
  }
  return value;
}

export const catalogScreen = new CatalogScreen();

