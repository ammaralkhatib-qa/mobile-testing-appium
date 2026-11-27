import { $, $$ } from '@wdio/globals';
import { byA11y, byId, byText } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';
import { parsePrice } from './CatalogScreen.js';

export interface CartLine {
  name: string;
  quantity: number;
}

/** "My Cart": line items, totals and the checkout button; or the empty-cart state. */
class CartScreen extends BaseScreen {
  protected readonly anchor = byA11y('Displays list of selected products');
  private readonly lineNames = byId('titleTV');
  private readonly lineQuantities = byId('noTV');
  private readonly itemCount = byId('itemsTV');
  private readonly totalPrice = byId('totalPriceTV');
  private readonly checkoutButton = byA11y('Confirms products for checkout');
  private readonly removeButton = byA11y('Removes product from cart');
  private readonly emptyTitle = byText('No Items');
  private readonly goShoppingButton = byText('Go Shopping');

  async lines(): Promise<CartLine[]> {
    const names = await $$(this.lineNames).map((element) => element.getText());
    const quantities = await $$(this.lineQuantities).map((element) => element.getText());
    return names.map((name, i) => ({ name, quantity: Number.parseInt(quantities[i], 10) }));
  }

  /** Footer label, e.g. "2 Items". */
  async itemCountLabel(): Promise<string> {
    return this.textOf(this.itemCount);
  }

  async total(): Promise<number> {
    return parsePrice(await this.textOf(this.totalPrice));
  }

  async removeFirstLine(): Promise<void> {
    await this.tap(this.removeButton);
  }

  async proceedToCheckout(): Promise<void> {
    await this.tap(this.checkoutButton);
  }

  async waitForEmptyState(): Promise<void> {
    await $(this.emptyTitle).waitForDisplayed({ timeoutMsg: 'Empty-cart message "No Items" was not shown' });
  }

  async isGoShoppingShown(): Promise<boolean> {
    return $(this.goShoppingButton).isDisplayed();
  }
}

export const cartScreen = new CartScreen();
