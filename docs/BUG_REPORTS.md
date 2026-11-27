# Bug reports: My Demo App (Android) 2.2.0

**How these were found:** I read the app's public source (tag `2.2.0`) while writing the locators, then ran the tests on a CI emulator and checked every suspicion against the real UI and logcat. Each bug has a test in `tests/known-issues/` that checks the **correct** behaviour. CI runs those tests in a separate step that cannot fail the build.

**Status:** BUG-01 as first guessed from the source was wrong (see below); the CI emulator showed a different, more severe defect. BUG-02 and BUG-03 were confirmed on the emulator.

Some of these may be bugs that Sauce Labs put in on purpose (the app is a demo app). They are still logged the way I would log them in a real project.

---

## BUG-01: The app crashes when opening some products from the catalog

| Field | Value |
| --- | --- |
| Severity / Priority | Critical / High (the user cannot open the product, and the app closes) |
| Area | Catalog → product details |
| Reproduction | `tests/known-issues/known-issues.spec.ts`: BUG-01 |

**Steps**
1. Launch the app (default sort, name A-Z).
2. Scroll to **Sauce Labs Bolt T-Shirt** (or **Sauce Labs Bike Light**) and tap its picture.

**Expected:** the product page opens.
**Actual (CI emulator, API 31):** the app closes and the launcher is shown. Logcat: `java.lang.ArrayIndexOutOfBoundsException: length=6; index=7` (Bike Light: `index=6`) at `ProductCatalogFragment.lambda$setAdapter$0` (`ProductCatalogFragment.java:156`). The Sauce Labs Backpack opens normally.

**Correction:** my first version of this report claimed, from reading the source, that adding the Bolt T-Shirt puts 10 items in the cart. The emulator never got that far, so that claim is **unverified** and has been removed.

---

## BUG-02: Login accepts any password

| Field | Value |
| --- | --- |
| Severity / Priority | Critical / High (authentication bypass) |
| Area | Login |
| Reproduction | `tests/known-issues/known-issues.spec.ts`: BUG-02 |

**Steps**
1. Open the menu, then **Log In**.
2. Enter `bod@example.com` and the password `wrong-password`, then tap **Login**.

**Expected:** an "invalid credentials" message, and the user stays on the login screen.
**Actual (confirmed on the emulator; cause from the source):** `loginWithEmail()` only checks for empty fields and the locked-out user. Any other non-empty username and password logs in.

---

## BUG-03: The missing-country message is cut off ("Please provide your")

| Field | Value |
| --- | --- |
| Severity / Priority | Low / Medium (unclear message on a required field) |
| Area | Checkout → shipping address |
| Reproduction | `tests/known-issues/known-issues.spec.ts`: BUG-03 |

**Steps**
1. Log in, add any product, open the cart and tap **Proceed To Checkout**.
2. Leave the form empty and tap **To Payment**.

**Expected:** under Country: "Please provide your country."
**Actual (confirmed on the emulator: "Please provide your"):** the label text in `fragment_checkout_info.xml` is `"Please provide your"`.

---

## Observation (not filed): the card-number error has no text

In `CheckoutFragment.validate()`, an empty card number shows only the red error icon. The "Value looks invalid." text that the other payment fields show never appears. This makes the field hard to understand for screen-reader users. It needs a device check before it is filed.

