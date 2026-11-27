import { expect } from '@wdio/globals';
import { header } from '../../src/components/Header.js';
import { sortDialog, type SortOption } from '../../src/components/SortDialog.js';
import { firstProductBySort } from '../../src/data/products.js';
import { catalogScreen } from '../../src/screens/CatalogScreen.js';
import { restartApp } from '../../src/support/app.js';

/** Byte-order comparison: matches SQLite's default BINARY collation used by the app's ORDER BY. */
const compareBinary = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const isSorted = <T>(values: T[], compare: (a: T, b: T) => number) =>
  values.every((value, i) => i === 0 || compare(values[i - 1], value) <= 0);

describe('Catalog: browse and sort', () => {
  beforeEach(restartApp);

  it('lists products by name A-Z by default', async () => {
    const names = await catalogScreen.visibleProductNames();

    await expect(names[0]).toBe(firstProductBySort.nameAsc);
    await expect(isSorted(names, compareBinary)).toBe(true);
  });

  const nameSorts: { option: SortOption; label: string; direction: 1 | -1 }[] = [
    { option: 'nameAsc', label: 'name A-Z', direction: 1 },
    { option: 'nameDesc', label: 'name Z-A', direction: -1 },
  ];

  for (const { option, label, direction } of nameSorts) {
    it(`sorts by ${label}`, async () => {
      await header.openSort();
      await sortDialog.choose(option);

      const names = await catalogScreen.visibleProductNames();
      await expect(names.length).toBeGreaterThan(1);
      await expect(names[0].startsWith(firstProductBySort[option])).toBe(true);
      await expect(isSorted(names, (a, b) => direction * compareBinary(a, b))).toBe(true);
    });
  }

  const priceSorts: { option: SortOption; label: string; direction: 1 | -1 }[] = [
    { option: 'priceAsc', label: 'price low-high', direction: 1 },
    { option: 'priceDesc', label: 'price high-low', direction: -1 },
  ];

  for (const { option, label, direction } of priceSorts) {
    it(`sorts by ${label}`, async () => {
      await header.openSort();
      await sortDialog.choose(option);

      const names = await catalogScreen.visibleProductNames();
      const prices = await catalogScreen.visibleProductPrices();
      await expect(prices.length).toBeGreaterThan(1);
      await expect(names[0].startsWith(firstProductBySort[option])).toBe(true);
      await expect(isSorted(prices, (a, b) => direction * (a - b))).toBe(true);
    });
  }
});
