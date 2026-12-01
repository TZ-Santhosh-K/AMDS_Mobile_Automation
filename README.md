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

Install Node.js, Android SDK Platform-Tools, and project dependencies. Connect an Android device, enable USB debugging, authorize the computer, and confirm the device appears in `adb devices`.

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

The Dashboard Suite reuses saved app sign-in and does not request an OTP. Run a login scenario once before it. Dashboard sessions force `noReset` even when `AMDS_RESET_APP_DATA` is enabled for Login Suite runs, and each scenario returns to the dashboard before the next one starts. If the app is not signed in, setup reports that a login run is needed.

## Scenario tags

Gherkin tags appear on each scenario in the HTML report and can be used to select a test group:

- `@smoke` - app launch and the main login path.
- `@sanity` - login screen, input validation, basic OTP checks, and dashboard landing.
- `@e2e` - full login journeys through the dashboard.
- `@regression` - all current scenarios.

Run a group with Playwright's `--grep` option:

```powershell
npm.cmd test -- --grep "@smoke"
npm.cmd test -- --grep "@sanity"
npm.cmd test -- --grep "@e2e"
npm.cmd test -- --grep "@regression"
```

## Planned login methods

The current Login Suite covers mobile-number OTP. These planned scenarios are present in the report as skipped until their app screens and transitions are available:

- Email + OTP.
- Email + password, followed by OTP.
- MPIN login.

For each method, provide the screens in order, the control used to switch methods, and the expected success or validation screen. The scenarios use the `@planned` tag and do not start an Appium session yet.

See the planned scenarios with:

```powershell
npm.cmd test -- --grep "@planned"
```

The test command regenerates Playwright BDD specs from `features/` and then runs them. Appium starts automatically at `127.0.0.1:4723`; set `APPIUM_HOST` or `APPIUM_PORT` to use a different address. An existing server is reused. Each scenario opens and closes its own Appium session. Physical-device scenarios run serially with one worker.

## OTP behavior

The default mode reads the newest matching OTP from the connected device's SMS inbox. The device must be authorized for ADB and able to receive the message. The parser accepts a fresh message with one distinct standalone six-digit number; it does not depend on a sender, brand, or message wording. Use a dedicated test device because any new SMS containing one six-digit number can match. SMS bodies and OTP values are never logged.

To use the fixed test code, the backend must accept it for the designated test account. Set the fixed account to exactly the same mobile number as `AMDS_TEST_MOBILE`:

```powershell
$env:AMDS_FIXED_OTP = "123456"
$env:AMDS_FIXED_OTP_MOBILE = "<same registered test number>"
```

When the account matches, the framework submits the configured fixed code (`123456` by default) after the resend flow without reading SMS. Other numbers use real SMS. Fixed OTP is opt-in and does not change backend authentication.

`AMDS_RESET_APP_DATA` controls the Login Suite. Set it to `true` to start each login scenario with cleared app data, or `false` to preserve app data. The Dashboard Suite always preserves app data and the signed-in session, regardless of this setting. Appium grants normal runtime permissions when supported; special system access may still need to be enabled once in Android Settings. Use `AMDS_TEST_DATA_FILE` to select a different local JSON file.

## HTML report and screenshots

After each run, Playwright creates a scenario-by-scenario HTML report in `playwright-report/`. Every scenario includes its final screen image. Failed scenarios also include a separate error screen image. Open the report with:

```powershell
npm.cmd run report
```

The report uses the scenario title to group its status, error details, and screenshot attachments. Generated report and test-output folders are ignored by Git. To create a new report, run `npm.cmd test` again; each run replaces the previous report.

The edit-number scenario enters a different generated mobile number and verifies the login field. It does not request an OTP for that generated number.
