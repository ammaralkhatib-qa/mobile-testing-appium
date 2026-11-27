import { $ } from '@wdio/globals';
import { byA11y, byId, scrollIntoView, uiDescription, uiResourceId } from '../support/selectors.js';
import { BaseScreen, TIMEOUTS } from './BaseScreen.js';
import { parsePrice } from './CatalogScreen.js';

/** Product page: name, price, colour, quantity stepper and "Add to cart". */
class ProductDetailsScreen extends BaseScreen {
  protected readonly anchor = byA11y('Displays selected product');
  private readonly name = byId('productTV');
  private readonly price = byId('priceTV');
  private readonly addToCartButton = uiDescription('Tap to add product to cart');
  private readonly increaseButton = uiDescription('Increase item quantity');
  private readonly decreaseButton = uiDescription('Decrease item quantity');
  private readonly quantity = uiResourceId('noTV');

  async productName(): Promise<string> {
    return this.textOf(this.name);
  }

  async productPrice(): Promise<number> {
    return parsePrice(await this.textOf(this.price));
  }

  async quantityValue(): Promise<number> {
    return Number.parseInt(await this.textOf(scrollIntoView(this.quantity)), 10);
  }

  async increaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.scrollAndTap(this.increaseButton);
    }
  }

  async decreaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.scrollAndTap(this.decreaseButton);
    }
  }

  async isAddToCartEnabled(): Promise<boolean> {
    const button = $(scrollIntoView(this.addToCartButton));
    await button.waitForDisplayed({ timeout: TIMEOUTS.element });
    return button.isEnabled();
  }

  async addToCart(): Promise<void> {
    await this.scrollAndTap(this.addToCartButton);
  }
}

export const productDetailsScreen = new ProductDetailsScreen();
