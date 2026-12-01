
import { remote } from 'webdriverio';
import { getDeviceId, setting } from './config';

const APPIUM_HOST = process.env.APPIUM_HOST ?? '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT ?? 4723);
const APP_PACKAGE = process.env.AMDS_APP_PACKAGE ?? 'com.amds.app';
const APP_ACTIVITY = process.env.AMDS_APP_ACTIVITY ?? '.MainActivity';

export async function createAppiumDriver(options: { preserveAppData?: boolean } = {}) {
    const deviceId = getDeviceId();
    const resetAppData = setting('AMDS_RESET_APP_DATA')?.toLowerCase() === 'true';
    const noReset = options.preserveAppData || !resetAppData;
    return remote({
        logLevel: 'error',
        hostname: APPIUM_HOST,
        port: APPIUM_PORT,
        path: '/',
        capabilities: {
            platformName: 'Android',
            'appium:automationName': 'UiAutomator2',
            // SMS polling uses ADB, so Appium receives no commands during the wait.
            'appium:newCommandTimeout': 300,
            'appium:deviceName': deviceId,
            'appium:udid': deviceId,
            'appium:appPackage': APP_PACKAGE,
            'appium:appActivity': APP_ACTIVITY,
            // Re-grant app runtime permissions when app data is reset for a scenario.
            'appium:autoGrantPermissions': true,
            'appium:noReset': noReset,
        },
    });
}

export async function closeAppiumDriver(driver: Awaited<ReturnType<typeof createAppiumDriver>>) {
    try {
        await driver.terminateApp(APP_PACKAGE);
    } finally {
        await driver.deleteSession();
    }
}
