import type { ShippingAddress } from '../data/checkout.js';
import { byA11y, byText, scrollIntoView, uiResourceId } from '../support/selectors.js';
import { BaseScreen } from './BaseScreen.js';

export type RequiredAddressField = 'fullName' | 'address1' | 'city' | 'zip' | 'country';

const FIELD_IDS: Record<keyof ShippingAddress, string> = {
  fullName: 'fullNameET',
  address1: 'address1ET',
  address2: 'address2ET',
  city: 'cityET',
  state: 'stateET',
  zip: 'zipET',
  country: 'countryET',
};

const ERROR_IDS: Record<RequiredAddressField, string> = {
  fullName: 'fullNameErrorTV',
  address1: 'address1ErrorTV',
  city: 'cityErrorTV',
  zip: 'zipErrorTV',
  country: 'countryErrorTV',
};

/** Checkout step 1: "Enter a shipping address". */
class CheckoutAddressScreen extends BaseScreen {
  protected readonly anchor = byText('Enter a shipping address');
  /** Pinned below the scroll view, so it never needs scrolling. */
  private readonly toPaymentButton = byA11y('Saves user info for checkout');

  async fill(address: ShippingAddress): Promise<void> {
    for (const [field, value] of Object.entries(address) as [keyof ShippingAddress, string][]) {
      await this.type(scrollIntoView(uiResourceId(FIELD_IDS[field])), value);
    }
    await this.hideKeyboard();
  }

  async continueToPayment(): Promise<void> {
    await this.hideKeyboard();
    await this.tap(this.toPaymentButton);
  }

  async errorText(field: RequiredAddressField): Promise<string> {
    return this.textOf(scrollIntoView(uiResourceId(ERROR_IDS[field])));
  }
}

export const checkoutAddressScreen = new CheckoutAddressScreen();
