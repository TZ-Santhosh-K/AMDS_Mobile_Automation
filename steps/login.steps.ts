import { randomInt } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

import { DashboardPage } from '../pages/DashboardPage';
import { GetStartedPage } from '../pages/GetStartedPage';
import { LoginPage } from '../pages/LoginPage';
import { OtpPage } from '../pages/OtpPage';
import { closeAppiumDriver, createAppiumDriver } from '../utils/driver';
import { getLatestSmsTimestamp, waitForSmsOtp } from '../utils/sms-otp';
import { fixedOtpFor, fixedOtpForEmail, getDeviceId, requiredSetting } from '../utils/config';

const { Given, When, Then, After } = createBdd();

let driver: Awaited<ReturnType<typeof createAppiumDriver>> | undefined;
let smsBaselineTimestamp = 0;
let testOtp: string | undefined;
let changedMobileNumber: string | undefined;
let emailPasswordForFollowUpSignIn: string | undefined;

function getDriver() {
    if (!driver) {
        throw new Error('Appium driver was not initialized.');
    }

    return driver;
}

async function requestOtpForMobile(mobileNumber: string) {
    testOtp = fixedOtpFor(mobileNumber);
    smsBaselineTimestamp = 0;
    test.info().annotations.push({
        type: 'OTP source',
        description: testOtp ? 'Configured test OTP' : 'Device SMS',
    });
    if (!testOtp) {
        smsBaselineTimestamp = await getLatestSmsTimestamp(getDeviceId());
    }

    const loginPage = new LoginPage(getDriver());
    await loginPage.enterMobileNumber(mobileNumber);
    await loginPage.tapGetOtp();
}

async function prepareEmailOtp(email: string) {
    testOtp = fixedOtpForEmail(email);
    smsBaselineTimestamp = 0;
    if (!testOtp) smsBaselineTimestamp = await getLatestSmsTimestamp(getDeviceId());
    test.info().annotations.push({
        type: 'OTP source',
        description: testOtp ? 'Configured test OTP' : 'Device SMS',
    });
}

async function startEmailPasswordSetup() {
    const email = requiredSetting('AMDS_TEST_EMAIL');
    const password = requiredSetting('AMDS_TEST_EMAIL_PASSWORD');
    emailPasswordForFollowUpSignIn = password;
    await prepareEmailOtp(email);

    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.startPasswordSetup(email);
    await loginPage.enterPasswordAndConfirmation(email, password);
    await loginPage.sendPasswordVerificationCode();
}

async function startEmailPasswordReset() {
    const email = requiredSetting('AMDS_TEST_EMAIL');
    const password = requiredSetting('AMDS_TEST_EMAIL_RESET_PASSWORD');
    emailPasswordForFollowUpSignIn = password;
    await prepareEmailOtp(email);

    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.startPasswordReset(email);
    await loginPage.enterPasswordAndConfirmation(email, password);
    await loginPage.sendPasswordResetCode();
}

async function completeSignInToDashboard() {
    const loginPage = new LoginPage(getDriver());
    const getStartedPage = new GetStartedPage(getDriver());
    const dashboardPage = new DashboardPage(getDriver());

    if (await loginPage.isPasswordSignInFormVisible()) {
        await loginPage.enterEmailAndPassword(
            requiredSetting('AMDS_TEST_EMAIL'),
            emailPasswordForFollowUpSignIn ?? requiredSetting('AMDS_TEST_EMAIL_PASSWORD'),
        );
        await loginPage.submitPasswordSignIn();
    }

    await getDriver().waitUntil(async () =>
        await getStartedPage.isVisible() || await dashboardPage.isServiceSelectionHeadingVisible(), {
        timeout: 30_000,
        interval: 500,
        timeoutMsg: 'Sign-in did not reach the dashboard or its success screen.',
    });
    if (await getStartedPage.isVisible()) await getStartedPage.tap();
    await dashboardPage.returnToDashboard();
}

function createDifferentMobileNumber(currentNumber: string): string {
    const digits = currentNumber.replace(/\D/g, '');
    if (digits.length < 5) {
        throw new Error('AMDS_TEST_MOBILE must contain at least five digits to generate a changed number.');
    }

    const prefix = digits.slice(0, -4);
    let candidate: string;
    do {
        candidate = `${prefix}${String(randomInt(10_000)).padStart(4, '0')}`;
    } while (candidate === digits);

    return candidate;
}

Given('the AMDS application is launched', async () => {
    testOtp = undefined;
    smsBaselineTimestamp = 0;
    changedMobileNumber = undefined;
    emailPasswordForFollowUpSignIn = undefined;
    driver = await createAppiumDriver();
});

Given('the AMDS application opens with saved sign-in', async () => {
    testOtp = undefined;
    smsBaselineTimestamp = 0;
    changedMobileNumber = undefined;
    emailPasswordForFollowUpSignIn = undefined;
    driver = await createAppiumDriver({ preserveAppData: true });

    try {
        await new DashboardPage(getDriver()).returnToDashboard();
    } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(
            `Dashboard Suite needs a saved signed-in session. Complete a successful login flow first. Details: ${detail}`,
        );
    }
});

When('I enter my registered mobile number and request OTP', async () => {
    const mobileNumber = requiredSetting('AMDS_TEST_MOBILE');
    await requestOtpForMobile(mobileNumber);
});

When('I start first-time email password setup and request a verification code', async () => {
    await startEmailPasswordSetup();
});

When('I sign in with my registered email and password', async () => {
    const email = requiredSetting('AMDS_TEST_EMAIL');
    const password = requiredSetting('AMDS_TEST_EMAIL_PASSWORD');
    emailPasswordForFollowUpSignIn = password;
    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.startPasswordSignIn(email);
    await loginPage.enterEmailAndPassword(email, password);
    await loginPage.submitPasswordSignIn();
});

When('I open email password sign-in for my registered email', async () => {
    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.startPasswordSignIn(requiredSetting('AMDS_TEST_EMAIL'));
});

When('I open first-time password setup for my registered email', async () => {
    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.startPasswordSetup(requiredSetting('AMDS_TEST_EMAIL'));
});

When('I open password reset for my registered email', async () => {
    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.startPasswordReset(requiredSetting('AMDS_TEST_EMAIL'));
});

When('I request a password reset code for my registered email', async () => {
    await startEmailPasswordReset();
});

When('I finish sign-in and open the dashboard if prompted', async () => {
    await completeSignInToDashboard();
});

When('I request password setup without entering an email address', async () => {
    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.tapSetPassword();
});

When('I enter a malformed email address and request password setup', async () => {
    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.enterEmailAddress('not-an-email');
    await loginPage.tapSetPassword();
});

When('I request an email password reset and submit an incorrect OTP', async () => {
    await startEmailPasswordReset();
    await new OtpPage(getDriver()).enterOtpAndSubmit('000000');
});

Then('the Edit mobile number option should be displayed', async () => {
    expect(await new OtpPage(getDriver()).isEditMobileNumberDisplayed()).toBe(true);
});

When('I choose to edit the mobile number', async () => {
    await new OtpPage(getDriver()).tapEditMobileNumber();
});

When('I enter a random mobile number', async () => {
    changedMobileNumber = createDifferentMobileNumber(requiredSetting('AMDS_TEST_MOBILE'));
    await new LoginPage(getDriver()).enterMobileNumber(changedMobileNumber);
});

Then('the mobile number field should show the changed number', async () => {
    if (!changedMobileNumber) {
        throw new Error('The changed mobile number has not been entered.');
    }
    expect(await new LoginPage(getDriver()).hasMobileNumber(changedMobileNumber)).toBe(true);
});

When('I request OTP without entering a mobile number', async () => {
    await new LoginPage(getDriver()).tapGetOtp();
});

When('I enter a malformed mobile number and request OTP', async () => {
    const loginPage = new LoginPage(getDriver());
    await loginPage.enterMobileNumber('123');
    await loginPage.tapGetOtp();
});

Then('the OTP verification screen should be displayed', async () => {
    const otpPage = new OtpPage(getDriver());
    expect(await otpPage.isOtpScreenDisplayed()).toBe(true);
});

Then('the invalid OTP message should be displayed', async () => {
    const otpPage = new OtpPage(getDriver());
    expect(await otpPage.isInvalidOtpMessageDisplayed()).toBe(true);
});

Then('six OTP input fields should be displayed', async () => {
    const otpPage = new OtpPage(getDriver());
    expect(await otpPage.getOtpInputCount()).toBe(6);
});

Then('the resend cooldown should be active', async () => {
    await new OtpPage(getDriver()).waitForResendCooldown();
});

Then('resending OTP should be unavailable before one minute', async () => {
    expect(await new OtpPage(getDriver()).isResendOtpEnabled()).toBe(false);
});

When('I wait for the one-minute resend cooldown', async () => {
    await new OtpPage(getDriver()).waitForResendOtpEnabled();
});

Then('resending OTP should be available', async () => {
    const otpPage = new OtpPage(getDriver());
    expect(await otpPage.isResendOtpEnabled()).toBe(true);
});

When('I request a new OTP', async () => {
    const deviceId = getDeviceId();
    if (!testOtp) smsBaselineTimestamp = await getLatestSmsTimestamp(deviceId);

    const otpPage = new OtpPage(getDriver());
    await otpPage.tapResendOtp();
    expect(await otpPage.isOtpScreenDisplayed()).toBe(true);
});

Then('the Verify OTP button should be displayed', async () => {
    const otpPage = new OtpPage(getDriver());
    expect(await otpPage.isVerifyOtpDisplayed()).toBe(true);
});

When('I submit the received OTP', async () => {
    const otp = testOtp ?? await waitForSmsOtp(getDeviceId(), smsBaselineTimestamp);
    await new OtpPage(getDriver()).enterOtpAndSubmit(otp);
});

When('I submit an incomplete OTP', async () => {
    const otpPage = new OtpPage(getDriver());
    await otpPage.enterOtpDigits('12345');
    await otpPage.submitOtpIfEnabled();
});

When('I submit an incorrect OTP', async () => {
    const otpPage = new OtpPage(getDriver());
    await otpPage.enterOtpAndSubmit('000000');
});

Then('the login success message should be displayed', async () => {
    const getStartedPage = new GetStartedPage(getDriver());
    expect(await getStartedPage.isLoginSuccessDisplayed()).toBe(true);
});

Then('the Let\'s get started button should be displayed', async () => {
    const getStartedPage = new GetStartedPage(getDriver());
    expect(await getStartedPage.isDisplayed()).toBe(true);
});

When('I tap Let\'s get started', async () => {
    const getStartedPage = new GetStartedPage(getDriver());
    await getStartedPage.tap();
});

Then('the dashboard should show the service selection heading', async () => {
    const dashboardPage = new DashboardPage(getDriver());
    expect(await dashboardPage.isServiceSelectionHeadingDisplayed()).toBe(true);
});

When('I open Test Vehicle from the dashboard', async () => {
    await new DashboardPage(getDriver()).openTestVehicle();
});

Then('the Connect VCI screen should be displayed', async () => {
    expect(await new DashboardPage(getDriver()).isConnectVciScreenDisplayed()).toBe(true);
});

When('I open Report from the dashboard', async () => {
    await new DashboardPage(getDriver()).openReports();
});

Then('the Report screen should be displayed', async () => {
    expect(await new DashboardPage(getDriver()).isReportScreenDisplayed()).toBe(true);
});

Then('the Quick Report option should be displayed', async () => {
    expect(await new DashboardPage(getDriver()).isQuickReportDisplayed()).toBe(true);
});

When('I open Support from the dashboard', async () => {
    await new DashboardPage(getDriver()).openSupport();
});

Then('the Support screen should be displayed', async () => {
    expect(await new DashboardPage(getDriver()).isSupportScreenDisplayed()).toBe(true);
});

When('I open Tutorials from the dashboard', async () => {
    await new DashboardPage(getDriver()).openTutorials();
});

Then('the Tutorials screen should be displayed', async () => {
    expect(await new DashboardPage(getDriver()).isTutorialsScreenDisplayed()).toBe(true);
});

Then('the mobile number field should be displayed', async () => {
    const loginPage = new LoginPage(getDriver());
    expect(await loginPage.isMobileNumberFieldDisplayed()).toBe(true);
});

Then('the email address field should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isEmailAddressFieldDisplayed()).toBe(true);
});

Then('the Set Password button should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isSetPasswordButtonDisplayed()).toBe(true);
});

Then('the password setup form should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isPasswordSetupFormDisplayed()).toBe(true);
});

Then('the password sign-in form should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isPasswordSignInFormDisplayed()).toBe(true);
});

Then('the Forgot Password link should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isForgotPasswordLinkDisplayed()).toBe(true);
});

Then('the password reset form should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isPasswordResetFormDisplayed()).toBe(true);
});

Then('the Send Verification Code button should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isSendVerificationCodeButtonDisplayed()).toBe(true);
});

Then('the Send Reset Code button should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isSendResetCodeButtonDisplayed()).toBe(true);
});

Then('the Get OTP button should be displayed', async () => {
    const loginPage = new LoginPage(getDriver());
    expect(await loginPage.isGetOtpButtonDisplayed()).toBe(true);
});

Then('the required mobile number message should be displayed', async () => {
    const loginPage = new LoginPage(getDriver());
    expect(await loginPage.isRequiredMobileMessageDisplayed()).toBe(true);
});

Then('the invalid mobile number message should be displayed', async () => {
    const loginPage = new LoginPage(getDriver());
    expect(await loginPage.isInvalidMobileMessageDisplayed()).toBe(true);
});

Then('the required email address message should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isRequiredEmailMessageDisplayed()).toBe(true);
});

Then('the invalid email address message should be displayed', async () => {
    expect(await new LoginPage(getDriver()).isInvalidEmailMessageDisplayed()).toBe(true);
});

After(async () => {
    if (driver) {
        const testInfo = test.info();

        try {
            const finalScreenshot = testInfo.outputPath('scenario-final.png');
            await driver.saveScreenshot(finalScreenshot);
            await testInfo.attach('Scenario final screen', {
                path: finalScreenshot,
                contentType: 'image/png',
            });

            if (testInfo.status !== testInfo.expectedStatus) {
                const errorScreenshot = testInfo.outputPath('scenario-error.png');
                await driver.saveScreenshot(errorScreenshot);
                await testInfo.attach('Scenario error screen', {
                    path: errorScreenshot,
                    contentType: 'image/png',
                });
            }
        } catch (error) {
            console.error('Scenario screenshot capture failed:', error);
        } finally {
            try {
                await closeAppiumDriver(driver);
            } catch (error) {
                console.error('Appium cleanup failed:', error);
            } finally {
                driver = undefined;
            }
        }
    }
});
