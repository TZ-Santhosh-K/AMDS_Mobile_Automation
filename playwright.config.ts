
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
    outputDir: 'test-results',
    reporter: [
        ['list'],
        ['html', {
            outputFolder: 'playwright-report',
            open: 'never',
            title: 'AMDS Mobile Automation - Scenario Report',
        }],
    ],
    globalSetup: './utils/appium.global-setup.ts',
});
