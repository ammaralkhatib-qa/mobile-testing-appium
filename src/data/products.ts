/**`n * Catalog facts used as test oracles (app version pinned in app.config.json).`n * Only the backpack is opened in functional tests: tapping Bike Light or Bolt T-Shirt crashes the`n * app in 2.2.0 (see tests/known-issues and docs/BUG_REPORTS.md).`n */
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

