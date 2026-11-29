
import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
    features: 'features/**/*.feature',
    steps: 'steps/**/*.ts',
});

export default defineConfig({
    testDir,
    timeout: 240_000,
    workers: 1,
    reporter: [
        ['list'],
        ['allure-playwright', {
            resultsDir: 'allure-results',
            suiteTitle: true,
            detail: true,
            environmentInfo: {
                project: 'AMDS Mobile Automation',
                platform: 'Android',
                automation: 'Appium / UiAutomator2',
                framework: 'Playwright BDD',
            },
            globalLabels: [
                { name: 'layer', value: 'mobile-ui' },
            ],
            categories: [
                { name: 'Assertion failures', messageRegex: 'expect\\(received\\)\\.toBe\\(expected\\)' },
                { name: 'Appium locator failures', messageRegex: 'still not displayed|element.*not found' },
            ],
        }],
    ],
    globalSetup: './utils/appium.global-setup.ts',
});
