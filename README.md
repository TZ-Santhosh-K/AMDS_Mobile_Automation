# AMDS Mobile Automation

Automated Android login and OTP checks for the AMDS Technician app. The suite uses Playwright BDD for scenarios and Appium with UiAutomator2 for device control.

## Project layout

- `features/` contains readable Gherkin scenarios.
- `steps/` connects each scenario step to framework actions.
- `pages/` contains screen locators and interactions.
- `utils/` contains configuration, Appium lifecycle, and SMS helpers.
- `test-data/example.json` documents local settings. Copy it to the ignored `test-data/local.json` for private device and account values.

## Run a scenario

Connect an Android device with USB debugging enabled, authorize it for ADB, and install Android SDK Platform-Tools. Set the device serial and registered test number in `test-data/local.json` or the environment:

```powershell
$env:AMDS_DEVICE_ID = "<adb device serial>"
$env:AMDS_TEST_MOBILE = "<registered test number>"
npm.cmd test -- --grep "Verify OTP and navigate to dashboard"
```

`npm test` regenerates Playwright specs from `features/` before running them. Each scenario opens and closes its own Appium session. Appium starts automatically on `127.0.0.1:4723`; set `APPIUM_HOST` or `APPIUM_PORT` to use another address. An existing server at that address is reused. Physical-device runs use one worker.

The app's saved sign-in state is preserved by default. To clear app data for a login scenario, set `AMDS_RESET_APP_DATA` to `true` in the environment or `test-data/local.json`. Set it to `false` to preserve saved state.

## OTP options

By default, the suite reads a fresh OTP from the connected device's SMS inbox. SMS polling uses ADB and needs an authorized device that can receive the test message.

For a backend-designated test account that accepts the fixed OTP, set the shared code and the exact matching test mobile number:

```powershell
$env:AMDS_FIXED_OTP = "123456"
$env:AMDS_FIXED_OTP_MOBILE = "<same registered test number>"
```

The fixed code is used only when `AMDS_TEST_MOBILE` exactly matches `AMDS_FIXED_OTP_MOBILE`. This skips SMS reading and does not change backend authentication. Leave the account setting empty to use real SMS. Environment variables override values from `test-data/local.json`; use `AMDS_TEST_DATA_FILE` to select another JSON file.

The resend scenario waits for the one-minute cooldown, requests another code, and checks that the countdown restarts. During cooldown the app replaces the “Resend code” label with a timer. The fixed OTP flow submits the configured code (`123456` by default) for the matching test account; real-SMS mode reads the fresh code instead.

SMS parsing does not depend on a sender, brand, or message wording. It accepts a fresh message containing one distinct standalone six-digit number and skips messages with multiple different codes. Use a dedicated test device because any new SMS with one six-digit code can match. The framework never logs SMS bodies or OTP values.

## Reports

Playwright writes Allure results to `allure-results/`:

```powershell
npm.cmd run allure:generate
npm.cmd run allure:open
```

Generated result and report folders are ignored by Git. CI/CD integration is deferred.
