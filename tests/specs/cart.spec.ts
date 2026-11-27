import { expect } from '@wdio/globals';
import { header } from '../../src/components/Header.js';
import { products } from '../../src/data/products.js';
import { cartScreen } from '../../src/screens/CartScreen.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { productDetailsScreen } from '../../src/screens/ProductDetailsScreen.js';
import { restartApp } from '../../src/support/app.js';

async function addProduct(name: string, extraQuantity = 0): Promise<void> {
  await catalogScreen.openProduct(name);
  await productDetailsScreen.waitForScreen();
  await productDetailsScreen.increaseQuantity(extraQuantity);
  await productDetailsScreen.addToCart();
}

describe('Cart', () => {
  beforeEach(restartApp);

  it('updates the cart badge when a product is added', async () => {
    await addProduct(products.backpack.name);

    await header.waitForCartCount(1);
  });

  it('shows the chosen quantity, item count and total in the cart', async () => {
    await addProduct(products.backpack.name, 1);
    await header.waitForCartCount(2);

    await header.openCart();
    await cartScreen.waitForScreen();

    await expect(await cartScreen.lines()).toEqual([{ name: products.backpack.name, quantity: 2 }]);
    await expect(await cartScreen.itemCountLabel()).toBe('2 Items');
    await expect(await cartScreen.total()).toBeCloseTo(products.backpack.price * 2, 2);
  });

  it('merges repeated adds of the same product into one line', async () => {
    await addProduct(products.backpack.name);
    await header.waitForCartCount(1);
    await productDetailsScreen.addToCart();
    await header.waitForCartCount(2);

    await header.openCart();
    await cartScreen.waitForScreen();

    await expect(await cartScreen.lines()).toEqual([{ name: products.backpack.name, quantity: 2 }]);
  });

  it('shows the empty-cart state after the last item is removed', async () => {
    await addProduct(products.backpack.name);
    await header.waitForCartCount(1);
    await header.openCart();
    await cartScreen.waitForScreen();

    await cartScreen.removeFirstLine();

    await cartScreen.waitForEmptyState();
    await expect(await cartScreen.isGoShoppingShown()).toBe(true);
    await header.waitForCartCount(0);
  });
});

