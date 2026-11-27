/**
 * Reproductions for defects documented in docs/BUG_REPORTS.md.
 * Each test asserts the CORRECT behaviour, so it is expected to FAIL until the app is fixed.
 * This suite is excluded from the default run and executed in CI as a non-blocking step.
 */
import { expect } from '@wdio/globals';
import { header } from '../../src/components/Header.js';
import { sideMenu } from '../../src/components/SideMenu.js';
import { products } from '../../src/data/products.js';
import { users } from '../../src/data/users.js';
import { cartScreen } from '../../src/screens/CartScreen.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { checkoutAddressScreen } from '../../src/screens/CheckoutAddressScreen.js';
import { loginScreen } from '../../src/screens/LoginScreen.js';
import { productDetailsScreen } from '../../src/screens/ProductDetailsScreen.js';
import { restartApp } from '../../src/support/app.js';

describe('Known issues (expected to fail)', () => {
  beforeEach(restartApp);

  it('BUG-01: adding 1 "Sauce Labs Bolt T-Shirt" puts exactly 1 in the cart', async () => {
    await catalogScreen.openProduct(products.boltTShirt.name);
    await productDetailsScreen.waitForScreen();
    await expect(await productDetailsScreen.quantityValue()).toBe(1);

    await productDetailsScreen.addToCart();

    await header.waitForCartCount(1);
  });

  it('BUG-02: a wrong password is rejected', async () => {
    await sideMenu.goToLogin();
    await loginScreen.waitForScreen();

    await loginScreen.logIn({ username: users.standard.username, password: 'wrong-password' });

    await expect(await loginScreen.isShown()).toBe(true);
  });

  it('BUG-03: the missing-country message is a complete sentence', async () => {
    await sideMenu.goToLogin();
    await loginScreen.waitForScreen();
    await loginScreen.logIn(users.standard);
    await catalogScreen.waitForScreen();
    await catalogScreen.openProduct(products.backpack.name);
    await productDetailsScreen.waitForScreen();
    await productDetailsScreen.addToCart();
    await header.openCart();
    await cartScreen.waitForScreen();
    await cartScreen.proceedToCheckout();
    await checkoutAddressScreen.waitForScreen();

    await checkoutAddressScreen.continueToPayment();

    await expect(await checkoutAddressScreen.errorText('country')).toBe('Please provide your country.');
  });
});
