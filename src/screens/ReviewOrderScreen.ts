import { byA11y, byId, byText } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';
import { parsePrice } from './CatalogScreen.js';

/** Checkout step 3: "Review your order" with delivery, payment and the grand total. */
class ReviewOrderScreen extends BaseScreen {
  protected readonly anchor = byText('Review your order');
  private readonly recipient = byId('fullNameTV');
  private readonly itemCount = byId('itemNumberTV');
  private readonly grandTotal = byId('totalAmountTV');
  private readonly placeOrderButton = byA11y('Completes the process of checkout');

  async recipientName(): Promise<string> {
    return this.textOf(this.recipient);
  }

  /** e.g. "1 Items" */
  async itemCountLabel(): Promise<string> {
    return this.textOf(this.itemCount);
  }

  async total(): Promise<number> {
    return parsePrice(await this.textOf(this.grandTotal));
  }

  async placeOrder(): Promise<void> {
    await this.tap(this.placeOrderButton);
  }
}

export const reviewOrderScreen = new ReviewOrderScreen();
