import { expect } from '@wdio/globals';
import { products } from '../../src/data/products.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { productDetailsScreen } from '../../src/screens/ProductDetailsScreen.js';
import { restartApp } from '../../src/support/app.js';

describe('Product details', () => {
  beforeEach(async () => {
    await restartApp();
    await catalogScreen.openProduct(products.backpack.name);
    await productDetailsScreen.waitForScreen();
  });

  it('shows the name and price of the product tapped in the catalog', async () => {
    await expect(await productDetailsScreen.productName()).toBe(products.backpack.name);
    await expect(await productDetailsScreen.productPrice()).toBe(products.backpack.price);
  });

  it('starts at quantity 1 and the stepper increases and decreases it', async () => {
    await expect(await productDetailsScreen.quantityValue()).toBe(1);

    await productDetailsScreen.increaseQuantity(2);
    await expect(await productDetailsScreen.quantityValue()).toBe(3);

    await productDetailsScreen.decreaseQuantity();
    await expect(await productDetailsScreen.quantityValue()).toBe(2);
  });

  // Boundary value: 0 is the lowest quantity; the stepper must not go negative.
  it('does not go below 0 and disables "Add to cart" at 0', async () => {
    await productDetailsScreen.decreaseQuantity(2);

    await expect(await productDetailsScreen.quantityValue()).toBe(0);
    await expect(await productDetailsScreen.isAddToCartEnabled()).toBe(false);
  });
});
