# Mobile Testing with Appium (Android)

[![Android tests](https://github.com/ammaralkhatib-qa/mobile-testing-appium/actions/workflows/android.yml/badge.svg)](https://github.com/ammaralkhatib-qa/mobile-testing-appium/actions/workflows/android.yml)

These are automated end-to-end tests for an Android app. They use **WebdriverIO, Appium 2 (UiAutomator2), TypeScript and Mocha**. The app under test is [My Demo App](https://github.com/saucelabs/my-demo-app-android), a public demo shop that Sauce Labs built for test practice. The tests run on an Android emulator in GitHub Actions on every push.

> **Verification status:** Last CI run (GitHub Actions, Android 12 / API 31 emulator): **25 of 25 tests passed** in 6 spec files, and all **3 known-issue reproductions failed as expected** (3 of 3 bugs confirmed). I wrote the project on a laptop with no Android SDK, so CI is the only device run; the badge shows the latest result.

## What this shows

- **Mobile automation on a real stack.** Appium 2 with the UiAutomator2 driver, driven by WebdriverIO in TypeScript, with a pinned app build that is checked by SHA-256.
- **Screen objects** (the page-object pattern for mobile). Specs read like user journeys, and every locator lives in one place.
- **Accessibility-id locators first.** They use the same content descriptions that a screen reader announces. Resource-ids are used only where the app gives no description.
- **Explicit waits.** Every step waits for a screen anchor or a condition. There are no `pause()` sleeps.
- **QA thinking.** Boundary values (quantity 0, no negative values), equivalence partitions for the login inputs (empty username, empty password, locked-out user), and sort checks against the database collation. Bugs are logged in [`docs/BUG_REPORTS.md`](docs/BUG_REPORTS.md), each with a reproduction test.
- **A CI pipeline that holds up.** It enables KVM, caches the AVD and the APK, sets generous emulator timeouts, and retries **only** when the emulator or Appium fails. A failed assertion is never retried, so flaky tests stay visible.
- **Evidence.** A screenshot and the UI hierarchy (XML) are saved on every failure, proof screenshots are taken for key results, and the pipeline keeps the JUnit XML, the Appium log and logcat. A summary table appears on each workflow run.

## What is tested

| Spec | Scenarios |
| --- | --- |
| `app-launch` | Opens on the catalog after the splash screen; the cart starts empty; the screen comes back correctly after the app goes to the background |
| `catalog` | Default sort is name A-Z; sorting by name A-Z / Z-A and price low-high / high-low (order and first product) |
| `product-details` | Name and price match the tapped product; the quantity stepper; lower bound 0 disables "Add to cart" |
| `cart` | The cart badge updates; quantity, item count and total; repeated adds merge into one line; empty state after removing the last item |
| `login` | Valid login and logout; locked-out user message; username required; password required |
| `checkout` | A guest is sent to log in first; full order (address, payment, review total with delivery, confirmation); shipping-form validation (all fields empty, one field missing); payment-form validation |
| `known-issues` | Reproductions for BUG-01 (app crash on some products), BUG-02 (any password accepted) and BUG-03 (cut-off message), all confirmed on the emulator. They are expected to fail, run in a separate step and never fail the build |

**Deep links:** not tested. Release 2.2.0 of this app declares no deep-link intent filters, and its main activity is not exported. I checked this in its `AndroidManifest.xml`.

## Architecture

```
wdio.conf.ts               capabilities, Appium service, reporters, failure screenshots
app.config.json            pinned app version, download URL, SHA-256, package/activity
src/
  support/selectors.ts     locator builders: accessibility id > resource-id > text, UiScrollable
  support/app.ts           cold restart between tests, evidence screenshots
  screens/                 one screen object per app screen (BaseScreen has waits, typing, scrolling)
  components/              Header (menu, sort, cart badge), SideMenu, SortDialog
  data/                    users, products/sort oracles, checkout data and messages
tests/
  specs/                   the main suite (blocks the build)
  known-issues/            bug reproductions (non-blocking)
scripts/
  download-app.mjs         downloads the APK and checks its SHA-256 (the APK is never committed)
  run-ci-tests.mjs         runs the suite and retries once, only for emulator/Appium failures
  ci-emulator.sh           what runs inside the emulator step
  junit-summary.mjs        JUnit XML to a Markdown table in the GitHub job summary
.github/workflows/android.yml
```

**Test isolation.** The app keeps the cart, the login session and the sort order in memory. Each test therefore starts with a cold restart (`mobile: terminateApp` + `activateApp`), which is faster than reinstalling the app. Each spec file gets a new Appium session.

**Retries.** Mocha `retries` is 0. `scripts/run-ci-tests.mjs` reruns the suite once, and only if the output matches a known infrastructure failure (session could not start, device offline, UiAutomator2 server crashed). Assertion failures are reported as they are.

## Run it locally

Requirements: Node.js 20+, Java 17, the Android SDK (`ANDROID_HOME` set and `platform-tools` on `PATH`), and an emulator (API 30–34) or a real device with USB debugging on.

```bash
npm install                 # also installs Appium 2 and the UiAutomator2 driver locally
npm run app:download        # downloads My Demo App 2.2.0 to apps/ and checks its SHA-256
adb devices                 # the emulator/device must show as "device"
npm test                    # main suite; Appium is started automatically on :4723
npm run test:known-issues   # bug reproductions (expected to fail)
npm run check               # type-check + lint (no device needed)
```

Useful variables: `ANDROID_UDID` selects one device when several are connected, and `APP_PATH` tests a different APK. If the driver setup fails, run `npx appium driver doctor uiautomator2`.

Reports go to `reports/`: spec output in the console, JUnit XML in `reports/tests/junit/`, the Appium log, and `reports/screenshots/` (`FAILED--*.png/.xml` on failures, `evidence--*.png` for key results).

## CI

[`.github/workflows/android.yml`](.github/workflows/android.yml) runs on `ubuntu-24.04`:

1. `npm ci`, type-check and lint.
2. Download the APK (cached by version, checksum checked).
3. Enable KVM, then restore or create the cached AVD (API 31, `google_apis`, x86_64, Pixel 5 profile).
4. Boot the emulator with `reactivecircus/android-emulator-runner` (15-minute boot timeout, animations off) and run `scripts/ci-emulator.sh`.
5. Write the JUnit summary to the job page and upload `reports/` (JUnit, screenshots, Appium logs, logcat) as the `android-test-report` artifact.

## Tech stack

WebdriverIO 9 · Appium 2.19 · UiAutomator2 driver 4.2 · TypeScript 5.9 · Mocha · ESLint 9 · GitHub Actions · Android Emulator (API 31)

## License

[MIT](LICENSE) © 2026 Ammar Alkhatib
