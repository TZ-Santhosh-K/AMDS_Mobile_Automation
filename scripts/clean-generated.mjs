import { lstat, rm } from 'node:fs/promises';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const allGeneratedFolders = [
    '.features-gen',
    'test-results',
    'playwright-report',
    'allure-report',
    'allure-results',
    'allure-unique-report',
];
const resultsOnly = process.argv.includes('--results-only');
const generatedFolders = resultsOnly
    ? ['.features-gen', 'test-results']
    : allGeneratedFolders;

for (const folder of generatedFolders) {
    const target = resolve(projectRoot, folder);
    const relativeTarget = relative(projectRoot, target);

    if (!relativeTarget || relativeTarget.startsWith(`..${sep}`) || relativeTarget === '..') {
        throw new Error(`Refusing to clean a path outside the generated folders: ${target}`);
    }

    try {
        await lstat(target);
    } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
            continue;
        }
        throw error;
    }

    // rm removes a symlink itself rather than traversing its target.
    await rm(target, { recursive: true, force: true });
    console.log(`Removed generated folder: ${folder}`);
}
