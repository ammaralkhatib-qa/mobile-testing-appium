import { driver, expect } from '@wdio/globals';
import { header } from '../../src/components/Header.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { restartApp } from '../../src/support/app.js';
import { APP_PACKAGE } from '../../src/support/selectors.js';

describe('App launch', () => {
  beforeEach(restartApp);

  it('opens on the product catalog after the splash screen', async () => {
    await expect(await driver.getCurrentPackage()).toBe(APP_PACKAGE);
    await expect(await catalogScreen.heading()).toBe('Products');
    await expect((await catalogScreen.visibleProductNames()).length).toBeGreaterThan(0);
  });

  it('starts with an empty cart (no badge on the cart icon)', async () => {
    await expect(await header.cartCount()).toBe(0);
  });

  it('recovers its UI after being sent to the background', async () => {
    await driver.execute('mobile: backgroundApp', { seconds: 2 });
    await catalogScreen.waitForScreen();
    await expect(await catalogScreen.heading()).toBe('Products');
  });
});
