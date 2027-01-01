// Release validation: the extension-v* tag must match the versions in
// apps/extension/package.json and apps/extension/public/manifest.json.
// Usage: node scripts/check-extension-version.mjs [tag]
import { readFile } from 'node:fs/promises';

const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME ?? '';
const match = /^extension-v(.+)$/.exec(tag);
if (!match) {
  console.error(`[extension-version] tag must look like extension-v0.1.0, got: ${tag || '(empty)'}`);
  process.exit(1);
}

const version = match[1];
const pkg = JSON.parse(await readFile(new URL('../apps/extension/package.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(
  await readFile(new URL('../apps/extension/public/manifest.json', import.meta.url), 'utf8')
);

const mismatches = [];
if (pkg.version !== version) mismatches.push(`package.json=${pkg.version ?? '(empty)'}`);
if (manifest.version !== version) mismatches.push(`manifest.json=${manifest.version ?? '(empty)'}`);

if (mismatches.length > 0) {
  console.error(`[extension-version] version mismatch: tag=${version} ${mismatches.join(' ')}`);
  process.exit(1);
}

console.log(`[extension-version] ${version} OK`);
