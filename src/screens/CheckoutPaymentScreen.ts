import type { PaymentCard } from '../data/checkout.js';
import { byA11y, byText, scrollIntoView, uiResourceId } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';

export type PaymentErrorField = 'cardHolder' | 'expirationDate' | 'securityCode';

const FIELD_IDS: Record<keyof PaymentCard, string> = {
  cardHolder: 'nameET',
  cardNumber: 'cardNumberET',
  expirationDate: 'expirationDateET',
  securityCode: 'securityCodeET',
};

const ERROR_IDS: Record<PaymentErrorField, string> = {
  cardHolder: 'nameErrorTV',
  expirationDate: 'expirationDateErrorTV',
  securityCode: 'securityCodeErrorTV',
};

/**
 * Checkout step 2: "Enter a payment method".
 * The "billing address is the same as shipping" box is checked by default, so only card fields are needed.
 */
class CheckoutPaymentScreen extends BaseScreen {
  protected readonly anchor = byText('Enter a payment method');
  private readonly reviewOrderButton = byA11y('Saves payment info and launches screen to review checkout data');

  async fill(card: PaymentCard): Promise<void> {
    for (const [field, value] of Object.entries(card) as [keyof PaymentCard, string][]) {
      await this.type(scrollIntoView(uiResourceId(FIELD_IDS[field])), value);
    }
    await this.hideKeyboard();
  }

  async reviewOrder(): Promise<void> {
    await this.hideKeyboard();
    await this.tap(this.reviewOrderButton);
  }

  async errorText(field: PaymentErrorField): Promise<string> {
    return this.textOf(scrollIntoView(uiResourceId(ERROR_IDS[field])));
  }
}

export const checkoutPaymentScreen = new CheckoutPaymentScreen();
