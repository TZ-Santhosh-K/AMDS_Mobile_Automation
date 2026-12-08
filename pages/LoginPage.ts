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

    private get setPasswordButton() {
        return this.findText('Set Password');
    }

    private get sendVerificationCodeButton() {
        return this.findText('Send Verification Code');
    }

    private get sendResetCodeButton() {
        return this.findText('Send Reset Code');
    }

    private get loginButton() {
        return this.findText('Login');
    }

    private get emailSignInLink() {
        return this.driver.$(
            '//*[contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "already have a password") and contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "sign in") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "already have a password") and contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "sign in")]',
        );
    }

    private get forgotPasswordLink() {
        return this.driver.$(
            '//*[contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "forgot password") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "forgot password")]',
        );
    }

    private get passwordSetupTitle() {
        return this.findText('Set Password');
    }

    private get passwordResetTitle() {
        return this.findText('Forgot Password');
    }

    private get passwordSignInDescription() {
        return this.driver.$(
            '//*[contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email and password to sign in") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email and password to sign in")]',
        );
    }

    private get editTextFields() {
        return this.driver.$$('//android.widget.EditText');
    }

    private findText(label: string) {
        const lowered = label.toLowerCase();
        return this.driver.$(
            `//*[normalize-space(translate(@text, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='${lowered}' or normalize-space(translate(@content-desc, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='${lowered}']`,
        );
    }

    private findClickableText(label: string) {
        const lowered = label.toLowerCase();
        const matchingText = `normalize-space(translate(@text, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='${lowered}' or normalize-space(translate(@content-desc, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='${lowered}'`;
        return this.driver.$(`//*[${matchingText}]/ancestor-or-self::*[@clickable='true'][1]`);
    }

    private get emailLoginOption() {
        return this.driver.$(
            '//*[normalize-space(@text)="Email" or normalize-space(@content-desc)="Email" or normalize-space(@text)="Login with Email" or normalize-space(@content-desc)="Login with Email"]',
        );
    }

    private get emailField() {
        // On edit, Android may remove the hint once a value is present.
        // The email form contains one editable field, like the mobile form.
        return this.driver.$('//android.widget.EditText');
    }

    private get emailFormDescription() {
        return this.driver.$(
            '//*[contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "registered email and set a password to sign in") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "registered email and set a password to sign in") or contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email and password to sign in") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email and password to sign in")]',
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

    private get requiredEmailMessage() {
        return this.driver.$(
            '//*[contains(@text, "Please enter your email") or contains(@content-desc, "Please enter your email")]',
        );
    }

    private get invalidEmailMessage() {
        return this.driver.$(
            '//*[contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email") and (contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "valid") or contains(translate(@text, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "invalid")) or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "email") and (contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "valid") or contains(translate(@content-desc, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "invalid"))]',
        );
    }

    async isMobileNumberFieldDisplayed(): Promise<boolean> {
        return this.mobileNumberField.waitForDisplayed({ timeout: 10_000 });
    }

    async isGetOtpButtonDisplayed(): Promise<boolean> {
        return this.getOtpButton.waitForDisplayed({ timeout: 10_000 });
    }

    async isSetPasswordButtonDisplayed(): Promise<boolean> {
        return this.setPasswordButton.waitForDisplayed({ timeout: 10_000 });
    }

    async tapSetPassword(): Promise<void> {
        if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard();
        await this.setPasswordButton.waitForDisplayed({ timeout: 10_000 });
        await this.setPasswordButton.click();
    }

    async isPasswordSetupFormDisplayed(): Promise<boolean> {
        await this.passwordSetupTitle.waitForDisplayed({ timeout: 10_000 });
        await this.waitForEditableFieldCount(3);
        return true;
    }

    async isPasswordSignInFormDisplayed(): Promise<boolean> {
        await this.passwordSignInDescription.waitForDisplayed({ timeout: 10_000 });
        await this.waitForEditableFieldCount(2);
        return true;
    }

    async isPasswordSignInFormVisible(): Promise<boolean> {
        try {
            return await this.passwordSignInDescription.isDisplayed();
        } catch {
            return false;
        }
    }

    async isPasswordResetFormDisplayed(): Promise<boolean> {
        await this.passwordResetTitle.waitForDisplayed({ timeout: 10_000 });
        await this.waitForEditableFieldCount(3);
        return true;
    }

    async isSendVerificationCodeButtonDisplayed(): Promise<boolean> {
        return this.sendVerificationCodeButton.waitForDisplayed({ timeout: 10_000 });
    }

    async isSendResetCodeButtonDisplayed(): Promise<boolean> {
        return this.sendResetCodeButton.waitForDisplayed({ timeout: 10_000 });
    }

    async isForgotPasswordLinkDisplayed(): Promise<boolean> {
        return this.forgotPasswordLink.waitForDisplayed({ timeout: 10_000 });
    }

    async startPasswordSetup(email: string): Promise<void> {
        await this.enterEmailAddress(email);
        await this.tapSetPassword();
        await this.passwordSetupTitle.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Set Password screen did not appear after entering the email address.',
        });
    }

    async startPasswordSignIn(email: string): Promise<void> {
        await this.enterEmailAddress(email);
        if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard();
        await this.emailSignInLink.waitForDisplayed({ timeout: 10_000 });
        await this.emailSignInLink.click();
        await this.passwordSignInDescription.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Email and password sign-in screen did not appear.',
        });
    }

    async startPasswordReset(email: string): Promise<void> {
        await this.startPasswordSignIn(email);
        await this.forgotPasswordLink.waitForDisplayed({ timeout: 10_000 });
        await this.forgotPasswordLink.click();
        await this.passwordResetTitle.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Forgot Password screen did not appear.',
        });
    }

    async enterPasswordAndConfirmation(email: string, password: string): Promise<void> {
        await this.replaceEditableField(0, email, 'email');
        await this.replaceEditableField(1, password, 'password');
        await this.replaceEditableField(2, password, 'password confirmation');
    }

    async enterEmailAndPassword(email: string, password: string): Promise<void> {
        await this.replaceEditableField(0, email, 'email');
        await this.replaceEditableField(1, password, 'password');
    }

    async sendPasswordVerificationCode(): Promise<void> {
        await this.tapFormButton('Send Verification Code');
    }

    async sendPasswordResetCode(): Promise<void> {
        await this.tapFormButton('Send Reset Code');
    }

    async submitPasswordSignIn(): Promise<void> {
        await this.tapFormButton('Login');
    }

    private async tapFormButton(label: string): Promise<void> {
        if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard();
        const button = this.findClickableText(label);
        await button.waitForDisplayed({ timeout: 10_000, timeoutMsg: `${label} button is not visible.` });
        await button.waitForEnabled({ timeout: 10_000, timeoutMsg: `${label} button is disabled.` });
        await button.click();
    }

    private async waitForEditableFieldCount(count: number): Promise<void> {
        await this.driver.waitUntil(async () => (await this.editTextFields).length >= count, {
            timeout: 10_000,
            interval: 250,
            timeoutMsg: `Expected at least ${count} editable fields on the current form.`,
        });
    }

    private async replaceEditableField(index: number, value: string, label: string): Promise<void> {
        // Dismiss the keyboard after typing in one field so the next form field
        // is exposed to Android's accessibility tree before we count fields.
        if (index > 0 && await this.driver.isKeyboardShown()) {
            await this.driver.hideKeyboard();
        }
        await this.waitForEditableFieldCount(index + 1);
        const field = (await this.editTextFields)[index];
        if (!field) throw new Error(`The ${label} field is not available.`);
        await field.waitForDisplayed({ timeout: 10_000 });
        await field.click();
        await field.clearValue();
        await field.setValue(value);
    }

    async isEmailAddressFieldDisplayed(): Promise<boolean> {
        await this.emailFormDescription.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Email login instructions are not visible.',
        });
        return this.emailField.waitForDisplayed({ timeout: 10_000 });
    }

    async selectEmailLogin(): Promise<void> {
        // The app can launch directly into the email form after a previous run.
        // Only tap the method switch when the form is not already visible.
        try {
            if (await this.emailFormDescription.isDisplayed()) return;
        } catch {
            // Continue to the method switch when the email form is not on screen.
        }

        await this.emailLoginOption.waitForDisplayed({ timeout: 10_000 });
        await this.emailLoginOption.click();
        await this.emailFormDescription.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Email login form did not appear after selecting Email login.',
        });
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

    async isRequiredEmailMessageDisplayed(): Promise<boolean> {
        try {
            return await this.requiredEmailMessage.waitForDisplayed({ timeout: 5_000 });
        } catch {
            return false;
        }
    }

    async isInvalidEmailMessageDisplayed(): Promise<boolean> {
        try {
            return await this.invalidEmailMessage.waitForDisplayed({ timeout: 5_000 });
        } catch {
            return false;
        }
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
