import { randomInt } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

import { DashboardPage } from '../pages/DashboardPage';
import { GetStartedPage } from '../pages/GetStartedPage';
import { LoginPage } from '../pages/LoginPage';
import { OtpPage } from '../pages/OtpPage';
import { closeAppiumDriver, createAppiumDriver } from '../utils/driver';
import { getLatestSmsTimestamp, waitForSmsOtp } from '../utils/sms-otp';
import { fixedOtpFor, getDeviceId, requiredSetting } from '../utils/config';

const { Given, When, Then, After } = createBdd();

let driver: Awaited<ReturnType<typeof createAppiumDriver>> | undefined;
let smsBaselineTimestamp = 0;
let testOtp: string | undefined;
let changedMobileNumber: string | undefined;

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

async function requestOtpForEmail(email: string) {
    testOtp = undefined;
    smsBaselineTimestamp = await getLatestSmsTimestamp(getDeviceId());
    test.info().annotations.push({ type: 'OTP source', description: 'Device SMS' });

    const loginPage = new LoginPage(getDriver());
    await loginPage.selectEmailLogin();
    await loginPage.enterEmailAddress(email);
    await loginPage.tapGetOtp();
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
    driver = await createAppiumDriver();
});

Given('the AMDS application opens with saved sign-in', async () => {
    testOtp = undefined;
    smsBaselineTimestamp = 0;
    changedMobileNumber = undefined;
    driver = await createAppiumDriver({ preserveAppData: true });

    try {
        await new DashboardPage(getDriver()).returnToDashboard();
    } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(
            `Dashboard Suite needs a saved signed-in session. Run a mobile login scenario once first. Details: ${detail}`,
        );
    }
});

When('I enter my registered mobile number and request OTP', async () => {
    const mobileNumber = requiredSetting('AMDS_TEST_MOBILE');
    await requestOtpForMobile(mobileNumber);
});

When('I enter my registered email address and request OTP', async () => {
    await requestOtpForEmail(requiredSetting('AMDS_TEST_EMAIL'));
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
