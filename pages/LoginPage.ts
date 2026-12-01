import type { Browser } from 'webdriverio';

export class LoginPage {
    constructor(private readonly driver: Browser) {}

    private get mobileNumberField() {
        // The app removes the placeholder hint after Edit pre-fills the number.
        return this.driver.$('//android.widget.EditText');
    }

    private get getOtpButton() {
        return this.driver.$('//*[@content-desc="Get OTP"]');
    }

    private get emailLoginOption() {
        return this.driver.$(
            '//*[normalize-space(@text)="Email" or normalize-space(@content-desc)="Email" or normalize-space(@text)="Login with Email" or normalize-space(@content-desc)="Login with Email"]',
        );
    }

    private get emailField() {
        return this.driver.$(
            '//android.widget.EditText[contains(translate(@hint, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email") or contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email")]',
        );
    }

    private get requiredMobileMessage() {
        return this.driver.$(
            '//*[contains(@text, "Please enter your mobile number") or contains(@content-desc, "Please enter your mobile number")]'
        );
    }

    private get invalidMobileMessage() {
        return this.driver.$(
            '//*[contains(@text, "Enter a valid mobile number") or contains(@content-desc, "Enter a valid mobile number")]'
        );
    }

    async isMobileNumberFieldDisplayed(): Promise<boolean> {
        return this.mobileNumberField.waitForDisplayed({ timeout: 10_000 });
    }

    async isGetOtpButtonDisplayed(): Promise<boolean> {
        return this.getOtpButton.waitForDisplayed({ timeout: 10_000 });
    }

    async selectEmailLogin(): Promise<void> {
        await this.emailLoginOption.waitForDisplayed({ timeout: 10_000 });
        await this.emailLoginOption.click();
    }

    async enterEmailAddress(email: string): Promise<void> {
        const field = await this.emailField;
        await field.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Email login form is not visible after selecting Email login.',
        });
        await field.click();
        await field.clearValue();
        await field.setValue(email);
    }

    async isRequiredMobileMessageDisplayed(): Promise<boolean> {
        return this.requiredMobileMessage.waitForDisplayed({ timeout: 10_000 });
    }

    async isInvalidMobileMessageDisplayed(): Promise<boolean> {
        return this.invalidMobileMessage.waitForDisplayed({ timeout: 10_000 });
    }

    async enterMobileNumber(mobileNumber: string): Promise<void> {
        const field = await this.mobileNumberField;

        await field.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Mobile login form is not visible. The app may already be signed in; log out first or enable AMDS_RESET_APP_DATA for a fresh login run.',
        });
        await field.click();
        await field.clearValue();
        await field.setValue(mobileNumber);
    }

    async hasMobileNumber(mobileNumber: string): Promise<boolean> {
        await this.mobileNumberField.waitForDisplayed({ timeout: 10_000 });
        const value = await this.mobileNumberField.getText();
        return value.replace(/\D/g, '') === mobileNumber.replace(/\D/g, '');
    }

    async tapGetOtp(): Promise<void> {
        if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard();
        await this.getOtpButton.waitForDisplayed({ timeout: 10_000 });
        await this.getOtpButton.click();
    }
}
