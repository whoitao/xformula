// Release validation: the desktop-v* tag must match the versions in
// apps/desktop/package.json, tauri.conf.json, Cargo.toml and Cargo.lock.
// Usage: node scripts/check-desktop-version.mjs [tag]
import { readFile } from 'node:fs/promises';

const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME ?? '';
const match = /^desktop-v(.+)$/.exec(tag);
if (!match) {
  console.error(`[desktop-version] tag must look like desktop-v0.1.0, got: ${tag || '(empty)'}`);
  process.exit(1);
}

const version = match[1];
const pkg = JSON.parse(await readFile(new URL('../apps/desktop/package.json', import.meta.url), 'utf8'));
const conf = JSON.parse(
  await readFile(new URL('../apps/desktop/src-tauri/tauri.conf.json', import.meta.url), 'utf8')
);
const cargo = await readFile(new URL('../apps/desktop/src-tauri/Cargo.toml', import.meta.url), 'utf8');
const cargoVersion = cargo.match(/^version = "([^"]+)"/m)?.[1];
const cargoName = cargo.match(/^name = "([^"]+)"/m)?.[1] ?? 'xformula-desktop';
const lock = await readFile(new URL('../apps/desktop/src-tauri/Cargo.lock', import.meta.url), 'utf8');
const escapedName = cargoName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lockVersion = lock.match(new RegExp(`name = "${escapedName}"\\nversion = "([^"]+)"`))?.[1];

const mismatches = [];
if (pkg.version !== version) mismatches.push(`package.json=${pkg.version ?? '(empty)'}`);
if (conf.version !== version) mismatches.push(`tauri.conf=${conf.version ?? '(empty)'}`);
if (cargoVersion !== version) mismatches.push(`Cargo=${cargoVersion ?? '(empty)'}`);
if (lockVersion !== version) mismatches.push(`Cargo.lock=${lockVersion ?? '(empty)'}`);

if (mismatches.length > 0) {
  console.error(`[desktop-version] version mismatch: tag=${version} ${mismatches.join(' ')}`);
  process.exit(1);
}

console.log(`[desktop-version] ${version} OK`);
