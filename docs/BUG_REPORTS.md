# Bug reports: My Demo App (Android) 2.2.0

**How these were found:** I reviewed the app's public source code (tag `2.2.0`, the same build the tests install) while I was writing the locators. Each bug has a test in `tests/known-issues/` that checks the **correct** behaviour. CI runs those tests in a separate step that cannot fail the build, so each pipeline run confirms or rejects every report on a real emulator.

**Status:** Found in the source. Not yet observed on a device. The first CI run's "Known-issue reproductions" summary confirms or rejects each one.

Some of these may be bugs that Sauce Labs put in on purpose (the app is a demo app). They are still logged the way I would log them in a real project.

---

## BUG-01: Adding "Sauce Labs Bolt T-Shirt" puts 10 items in the cart instead of the chosen quantity

| Field | Value |
| --- | --- |
| Severity / Priority | High / High (wrong order quantity and price) |
| Area | Product details → Add to cart |
| Reproduction | `tests/known-issues/known-issues.spec.ts`: BUG-01 |

**Steps**
1. Launch the app and tap **Sauce Labs Bolt T-Shirt** in the catalog.
2. Leave the quantity at **1** and tap **Add to cart**.

**Expected:** the cart badge shows **1**.
**Actual (from the source):** `addToCart()` overrides the quantity with `number = 10` for this product, so the badge shows **10**.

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
**Actual (from the source):** `loginWithEmail()` only checks for empty fields and the locked-out user. Any other non-empty username and password logs in.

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
**Actual (from the source):** the label text in `fragment_checkout_info.xml` is `"Please provide your"`.

---

## Observation (not filed): the card-number error has no text

In `CheckoutFragment.validate()`, an empty card number shows only the red error icon. The "Value looks invalid." text that the other payment fields show never appears. This makes the field hard to understand for screen-reader users. It needs a device check before it is filed.
