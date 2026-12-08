# AMDS Mobile Automation

Android login and OTP automation for the AMDS Technician app. The framework uses Playwright BDD for readable scenarios and Appium with UiAutomator2 to control the Android device.

## How the project is organized

- `features/` - user-readable login scenarios.
- `steps/` - connects Gherkin steps to page actions.
- `pages/` - screen locators, actions, and checks.
- `utils/` - settings, Appium lifecycle, and SMS OTP helpers.
- `test-data/example.json` - safe settings template. Copy it to the ignored `test-data/local.json` and replace the placeholders.
- `tests/` - small Node.js unit tests for SMS parsing.

## First-time setup

Install Node.js, the Android SDK (including Platform-Tools), and project dependencies. Connect an Android device, enable USB debugging, authorize the computer, and confirm the device appears in `adb devices`. Appium uses `ANDROID_HOME` or `ANDROID_SDK_ROOT`; if neither points to an existing SDK folder, startup also checks `%LOCALAPPDATA%\Android\Sdk`.

```powershell
Copy-Item test-data/example.json test-data/local.json
npm.cmd ci
```

Set `AMDS_DEVICE_ID` and `AMDS_TEST_MOBILE` in `test-data/local.json` or the PowerShell environment. Environment values override the JSON settings.

```powershell
$env:AMDS_DEVICE_ID = "<adb device serial>"
$env:AMDS_TEST_MOBILE = "<registered test number>"
```

## Common commands

Remove generated output, check TypeScript, run the SMS parser unit tests, or run the device suite:

```powershell
npm.cmd run clean
npm.cmd run typecheck
npm.cmd run test:unit
npm.cmd test
```

After opening the HTML report, remove only temporary test output while keeping the report with `npm.cmd run clean:results`. `npm.cmd run clean` also removes the HTML report.

Run one scenario by its title:

```powershell
npm.cmd test -- --grep "Verify OTP and navigate to dashboard"
npm.cmd test -- --grep "Resend OTP after the one-minute cooldown and complete login"
```

Run the dashboard navigation scenarios together or individually:

```powershell
npm.cmd test -- --grep "Verify OTP and navigate to dashboard"
npm.cmd test -- --grep "Dashboard Suite"
npm.cmd test -- --grep "Open Test Vehicle and view Connect VCI"
npm.cmd test -- --grep "Open Report and check Quick Report availability"
npm.cmd test -- --grep "Open Support from the dashboard"
npm.cmd test -- --grep "Open Tutorials from the dashboard"
```

The Dashboard Suite reuses saved app sign-in and does not request an OTP. Run a successful login flow once before it. Dashboard sessions force `noReset` even when `AMDS_RESET_APP_DATA` is enabled for Login Suite runs, and each scenario returns to the dashboard before the next one starts. The password-reset success scenario is last in Login Suite so it leaves a signed-in session for a following Dashboard Suite run. If the app is not signed in, setup reports that a login run is needed.

## Scenario tags

Gherkin tags appear on each scenario in the HTML report and can be used to select a test group:

- `@smoke` - app launch and the main login path.
- `@sanity` - login screen, input validation, basic OTP checks, and dashboard landing.
- `@e2e` - full login journeys through the dashboard.
- `@regression` - all current scenarios.
- `@mobile-otp` - mobile number OTP login.
- `@email-setup` - first-time email password setup and OTP.
- `@email-password` - email password sign-in.
- `@password-reset` - OTP-based email password reset.
- `@dashboard` - dashboard navigation using a saved sign-in.

Run a group with Playwright's `--grep` option:

```powershell
npm.cmd test -- --grep "@smoke"
npm.cmd test -- --grep "@sanity"
npm.cmd test -- --grep "@e2e"
npm.cmd test -- --grep "@regression"
npm.cmd test -- --grep "@mobile-otp"
npm.cmd test -- --grep "@email-setup"
npm.cmd test -- --grep "@email-password"
npm.cmd test -- --grep "@password-reset"
npm.cmd test -- --grep "@dashboard"
```

## Login methods

The Login Suite covers mobile-number OTP, first-time email password setup followed by OTP, email password sign-in, and OTP-based password reset. Configure `AMDS_TEST_EMAIL`, `AMDS_TEST_EMAIL_PASSWORD`, and `AMDS_TEST_EMAIL_RESET_PASSWORD` in ignored `test-data/local.json` or the environment. Run first-time setup once, then use the setup password for password sign-in. The reset password is the new value set by password reset; after a successful reset, update `AMDS_TEST_EMAIL_PASSWORD` to that value before future sign-in runs. Set `AMDS_FIXED_OTP_EMAIL` to the designated test email when the backend accepts the fixed test code; otherwise OTP retrieval falls back to the device SMS inbox.

MPIN coverage will be added after its app screen and transition are available.

The test command regenerates Playwright BDD specs from `features/` and then runs them. Appium starts automatically at `127.0.0.1:4723`; set `APPIUM_HOST` or `APPIUM_PORT` to use a different address. An existing server is reused. Each scenario opens and closes its own Appium session. Physical-device scenarios run serially with one worker.

## OTP behavior

The default mode reads the newest matching OTP from the connected device's SMS inbox. The device must be authorized for ADB and able to receive the message. The parser accepts a fresh message with one distinct standalone six-digit number; it does not depend on a sender, brand, or message wording. Use a dedicated test device because any new SMS containing one six-digit number can match. SMS bodies and OTP values are never logged.

To use the fixed test code, the backend must accept it for the designated test account. For mobile login, set the fixed account to exactly the same mobile number as `AMDS_TEST_MOBILE`. For email login, set `AMDS_FIXED_OTP_EMAIL` to the designated test email (matching ignores case):

```powershell
$env:AMDS_FIXED_OTP = "123456"
$env:AMDS_FIXED_OTP_MOBILE = "<same registered test number>"
$env:AMDS_FIXED_OTP_EMAIL = "<designated test email>"
```

When the configured mobile number or email matches its designated test account, the framework submits the configured fixed code (`123456` by default) without reading SMS. Other accounts use the fresh SMS inbox flow. Fixed OTP is opt-in and does not change backend authentication.

`AMDS_RESET_APP_DATA` controls the Login Suite. Set it to `true` to start each login scenario with cleared app data, or `false` to preserve app data. The Dashboard Suite always preserves app data and the signed-in session, regardless of this setting. Appium grants normal runtime permissions when supported; special system access may still need to be enabled once in Android Settings. Use `AMDS_TEST_DATA_FILE` to select a different local JSON file.

## HTML report and screenshots

After each run, Playwright creates a scenario-by-scenario HTML report in `playwright-report/`. Every scenario includes its final screen image. Failed scenarios also include a separate error screen image. Open the report with:

```powershell
npm.cmd run report
```

The report uses the scenario title to group its status, error details, and screenshot attachments. Generated report and test-output folders are ignored by Git. To create a new report, run `npm.cmd test` again; each run replaces the previous report.

The edit-number scenario enters a different generated mobile number and verifies the login field. It does not request an OTP for that generated number.
