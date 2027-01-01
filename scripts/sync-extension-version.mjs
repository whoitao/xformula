// Sync the version from apps/extension/package.json to the Chromium manifest
// version field in apps/extension/public/manifest.json.
import { readFile, writeFile } from 'node:fs/promises';

const { version } = JSON.parse(
  await readFile(new URL('../apps/extension/package.json', import.meta.url), 'utf8')
);

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`[extension-version] invalid version in apps/extension/package.json: ${version}`);
  process.exit(1);
}

const manifestUrl = new URL('../apps/extension/public/manifest.json', import.meta.url);
const text = await readFile(manifestUrl, 'utf8');
const current = JSON.parse(text).version;
if (!current) {
  console.error('[extension-version] manifest.json is missing the "version" field');
  process.exit(1);
}
if (current === version) {
  console.log(`[extension-version] ${version} already in sync`);
  process.exit(0);
}

await writeFile(manifestUrl, text.replace(`"version": "${current}"`, `"version": "${version}"`));
console.log(`[extension-version] synced ${version} -> apps/extension/public/manifest.json`);
