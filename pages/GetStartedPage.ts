import type { Browser } from 'webdriverio';

export class GetStartedPage {
    constructor(private readonly driver: Browser) {}

    private get loginSuccessMessage() {
        return this.driver.$(
            "//*[contains(translate(@text, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'login successful') or contains(translate(@content-desc, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'login successful')]",
        );
    }

    private get getStartedButton() {
        return this.driver.$(
            "//*[contains(translate(@text, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'get started') or contains(translate(@content-desc, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'get started')]/ancestor-or-self::*[@clickable='true'][1]",
        );
    }

    async isLoginSuccessDisplayed(): Promise<boolean> {
        return this.loginSuccessMessage.waitForDisplayed({ timeout: 20_000 });
    }

    async isDisplayed(): Promise<boolean> {
        return this.getStartedButton.waitForDisplayed({ timeout: 20_000 });
    }

    async isVisible(): Promise<boolean> {
        try {
            return await this.getStartedButton.isDisplayed();
        } catch {
            return false;
        }
    }

    async tap(): Promise<void> {
        await this.getStartedButton.waitForDisplayed({ timeout: 20_000 });
        await this.getStartedButton.waitForEnabled({ timeout: 10_000 });
        await this.getStartedButton.click();
    }
}
