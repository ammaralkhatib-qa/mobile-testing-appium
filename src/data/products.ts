/**
 * Catalog facts used as test oracles (app version pinned in app.config.json).
 * The Bolt T-Shirt is deliberately not used in quantity tests: the app has a planted
 * bug on it (see tests/known-issues and docs/BUG_REPORTS.md).
 */
export const products = {
  backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
  onesie: { name: 'Sauce Labs Onesie', price: 7.99 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
} as const;

/** Flat delivery fee shown on the review screen ("DHL Standard Delivery"). */
export const DELIVERY_FEE = 5.99;

/** Expected first product for each sort order; ties (variants at the same price) share a prefix. */
export const firstProductBySort = {
  nameAsc: 'Sauce Labs Backpack',
  nameDesc: 'Test.allTheThings() T-Shirt',
  priceAsc: 'Sauce Labs Onesie',
  priceDesc: 'Sauce Labs Fleece Jacket',
} as const;
