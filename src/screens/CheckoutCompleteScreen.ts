import { byA11y, byText } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';

class CheckoutCompleteScreen extends BaseScreen {
  protected readonly anchor = byText('Checkout Complete');
  private readonly continueShoppingButton = byA11y('Tap to open catalog');

  async continueShopping(): Promise<void> {
    await this.tap(this.continueShoppingButton);
  }
}

export const checkoutCompleteScreen = new CheckoutCompleteScreen();
