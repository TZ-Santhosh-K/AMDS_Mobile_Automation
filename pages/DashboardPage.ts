import type { Browser } from 'webdriverio';

export class DashboardPage {
    constructor(private readonly driver: Browser) {}

    private get serviceSelectionHeading() {
        return this.findText('Select Service');
    }

    private findText(label: string) {
        const text = label.toLowerCase();
        return this.driver.$(
            `//*[normalize-space(translate(@text, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='${text}' or normalize-space(translate(@content-desc, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='${text}']`,
        );
    }

    private async tap(label: string): Promise<void> {
        const element = this.findText(label);
        await element.waitForDisplayed({ timeout: 10_000 });
        await element.waitForEnabled({ timeout: 10_000 });
        await element.click();
    }

    private isTextDisplayed(label: string): Promise<boolean> {
        return this.findText(label).waitForDisplayed({ timeout: 20_000 });
    }

    async isServiceSelectionHeadingDisplayed(): Promise<boolean> {
        return this.serviceSelectionHeading.waitForDisplayed({ timeout: 20_000 });
    }

    async isServiceSelectionHeadingVisible(): Promise<boolean> {
        try {
            return await this.serviceSelectionHeading.isDisplayed();
        } catch {
            return false;
        }
    }

    async returnToDashboard(): Promise<void> {
        for (let attempt = 0; attempt < 4; attempt += 1) {
            if (await this.serviceSelectionHeading.isDisplayed()) return;
            await this.driver.pressKeyCode(4);
        }

        await this.serviceSelectionHeading.waitForDisplayed({
            timeout: 10_000,
            timeoutMsg: 'Could not return to the dashboard from the current screen.',
        });
    }

    async openTestVehicle(): Promise<void> {
        await this.tap('Test Vehicle');
    }

    async isConnectVciScreenDisplayed(): Promise<boolean> {
        return this.isTextDisplayed('Connect VCI');
    }

    async openReports(): Promise<void> {
        await this.tap('Report');
    }

    async isReportScreenDisplayed(): Promise<boolean> {
        return this.isTextDisplayed('Report');
    }

    async isQuickReportDisplayed(): Promise<boolean> {
        return this.isTextDisplayed('Quick Report');
    }

    async openSupport(): Promise<void> {
        await this.tap('Support');
    }

    async isSupportScreenDisplayed(): Promise<boolean> {
        return this.isTextDisplayed('Support');
    }

    async openTutorials(): Promise<void> {
        await this.tap('Tutorials');
    }

    async isTutorialsScreenDisplayed(): Promise<boolean> {
        return this.isTextDisplayed('Tutorials');
    }
}
