import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const defaultTestDataFile = 'test-data/local.json';
const defaultFixedOtp = '123456';
const testDataFile = path.resolve(
    process.cwd(),
    process.env.AMDS_TEST_DATA_FILE ?? defaultTestDataFile,
);
const testDataExists = existsSync(testDataFile);

if (process.env.AMDS_TEST_DATA_FILE && !testDataExists) {
    throw new Error(`Test data file does not exist: ${testDataFile}`);
}

const testDataText = testDataExists
    ? readFileSync(testDataFile, 'utf8').replace(/^\uFEFF/, '')
    : '{}';
const parsedTestData: unknown = JSON.parse(testDataText);

if (
    !parsedTestData
    || typeof parsedTestData !== 'object'
    || Array.isArray(parsedTestData)
    || Object.values(parsedTestData).some((value) => typeof value !== 'string')
) {
    throw new Error('Test data must be a JSON object containing only string values.');
}

const localSettings = parsedTestData as Record<string, string>;

/** Environment variables override values from the selected JSON file. */
export function setting(name: string): string | undefined {
    return (process.env[name] ?? localSettings[name])?.trim();
}

export function requiredSetting(name: string): string {
    const value = setting(name);
    if (!value) {
        throw new Error(`${name} is required in the environment or ${testDataFile}.`);
    }
    return value;
}

export function getDeviceId(): string {
    return requiredSetting('AMDS_DEVICE_ID');
}

/** Fixed OTP is enabled only for the explicitly configured test mobile number. */
export function fixedOtpFor(mobileNumber: string): string | undefined {
    const designatedMobile = setting('AMDS_FIXED_OTP_MOBILE');
    if (!designatedMobile || designatedMobile !== mobileNumber.trim()) return undefined;

    return setting('AMDS_FIXED_OTP') || defaultFixedOtp;
}

/** Fixed OTP is enabled for email only when the designated test account matches. */
export function fixedOtpForEmail(email: string): string | undefined {
    const designatedEmail = setting('AMDS_FIXED_OTP_EMAIL');
    if (!designatedEmail || designatedEmail.toLowerCase() !== email.trim().toLowerCase()) return undefined;

    const otp = setting('AMDS_FIXED_OTP') || defaultFixedOtp;
    if (!/^\d{6}$/.test(otp)) {
        throw new Error('AMDS_FIXED_OTP must contain exactly six digits.');
    }
    return otp;
}
