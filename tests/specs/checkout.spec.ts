import { expect } from '@wdio/globals';
import { header } from '../../src/components/Header.js';
import { sideMenu } from '../../src/components/SideMenu.js';
import { addressErrors, PAYMENT_FIELD_ERROR, paymentCard, shippingAddress } from '../../src/data/checkout.js';
import { DELIVERY_FEE, products } from '../../src/data/products.js';
import { users } from '../../src/data/users.js';
import { cartScreen } from '../../src/screens/CartScreen.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { checkoutAddressScreen, type RequiredAddressField } from '../../src/screens/CheckoutAddressScreen.js';
import { checkoutCompleteScreen } from '../../src/screens/CheckoutCompleteScreen.js';
import { checkoutPaymentScreen } from '../../src/screens/CheckoutPaymentScreen.js';
import { loginScreen } from '../../src/screens/LoginScreen.js';
import { productDetailsScreen } from '../../src/screens/ProductDetailsScreen.js';
import { reviewOrderScreen } from '../../src/screens/ReviewOrderScreen.js';
import { restartApp, saveEvidence } from '../../src/support/app.js';

async function addBackpackAndOpenCart(): Promise<void> {
  await catalogScreen.openProduct(products.backpack.name);
  await productDetailsScreen.waitForScreen();
  await productDetailsScreen.addToCart();
  await header.waitForCartCount(1);
  await header.openCart();
  await cartScreen.waitForScreen();
}

async function logInFromMenu(): Promise<void> {
  await sideMenu.goToLogin();
  await loginScreen.waitForScreen();
  await loginScreen.logIn(users.standard);
  await catalogScreen.waitForScreen();
}

describe('Checkout', () => {
  beforeEach(restartApp);

  it('asks a guest to log in, then continues to the shipping address step', async () => {
    await addBackpackAndOpenCart();
    await cartScreen.proceedToCheckout();

    await loginScreen.waitForScreen();
    await loginScreen.logIn(users.standard);

    await checkoutAddressScreen.waitForScreen();
  });

  it('places an order end to end: address, payment, review, confirmation', async () => {
    await logInFromMenu();
    await addBackpackAndOpenCart();
    await cartScreen.proceedToCheckout();

    await checkoutAddressScreen.waitForScreen();
    await checkoutAddressScreen.fill(shippingAddress);
    await checkoutAddressScreen.continueToPayment();

    await checkoutPaymentScreen.waitForScreen();
    await checkoutPaymentScreen.fill(paymentCard);
    await checkoutPaymentScreen.reviewOrder();

    await reviewOrderScreen.waitForScreen();
    await expect(await reviewOrderScreen.recipientName()).toBe(shippingAddress.fullName);
    await expect(await reviewOrderScreen.itemCountLabel()).toBe('1 Items');
    await expect(await reviewOrderScreen.total()).toBeCloseTo(products.backpack.price + DELIVERY_FEE, 2);

    await reviewOrderScreen.placeOrder();
    await checkoutCompleteScreen.waitForScreen();
    await saveEvidence('checkout complete');

    await checkoutCompleteScreen.continueShopping();
    await catalogScreen.waitForScreen();
  });

  describe('form validation', () => {
    beforeEach(async () => {
      await logInFromMenu();
      await addBackpackAndOpenCart();
      await cartScreen.proceedToCheckout();
      await checkoutAddressScreen.waitForScreen();
    });

    it('flags every required shipping field when the form is submitted empty', async () => {
      await checkoutAddressScreen.continueToPayment();

      for (const [field, message] of Object.entries(addressErrors) as [RequiredAddressField, string][]) {
        await expect(await checkoutAddressScreen.errorText(field)).toBe(message);
      }
      await expect(await checkoutAddressScreen.isShown()).toBe(true);
    });

    it('keeps the user on the address step while one required field is missing', async () => {
      await checkoutAddressScreen.fill({ ...shippingAddress, city: '' });
      await checkoutAddressScreen.continueToPayment();

      await expect(await checkoutAddressScreen.errorText('city')).toBe(addressErrors.city);
      await expect(await checkoutAddressScreen.isShown()).toBe(true);
    });

    it('rejects an empty payment form', async () => {
      await checkoutAddressScreen.fill(shippingAddress);
      await checkoutAddressScreen.continueToPayment();
      await checkoutPaymentScreen.waitForScreen();

      await checkoutPaymentScreen.reviewOrder();

      await expect(await checkoutPaymentScreen.errorText('cardHolder')).toBe(PAYMENT_FIELD_ERROR);
      await expect(await checkoutPaymentScreen.errorText('expirationDate')).toBe(PAYMENT_FIELD_ERROR);
      await expect(await checkoutPaymentScreen.errorText('securityCode')).toBe(PAYMENT_FIELD_ERROR);
      await expect(await checkoutPaymentScreen.isShown()).toBe(true);
    });
  });
});
