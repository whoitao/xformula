#!/usr/bin/env node
/**
 * Generate the site manifest for the Chrome extension from GitHub Release assets:
 * - extension.json: version, date, size, SHA256, download URL (download page reads this).
 *
 * Usage:
 *   node scripts/extension-manifest.mjs \
 *     --dir release-assets --tag extension-v0.1.0 \
 *     --notes docs/extension-release-notes.md --out release-manifest
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const RELEASES_DOWNLOAD = 'https://github.com/whoitao/xformula/releases/download';
const RELEASES_PAGE = 'https://github.com/whoitao/xformula/releases';

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith('--') || value === undefined) {
      throw new Error(`incomplete arguments: ${key ?? '(empty)'}`);
    }
    args[key.slice(2)] = value;
  }
  return args;
}

function versionFromTag(tag) {
  const match = /^extension-v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/.exec(tag);
  if (!match) {
    throw new Error(`tag must be extension-v<semver>, got ${tag}`);
  }
  return match[1];
}

async function readNotes(path, version) {
  if (!path) return `XFormula Extension ${version}`;
  const text = await readFile(path, 'utf8');
  const body = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((line) => !line.startsWith('# '))
    .map((line) => line.replace(/^#{2,6}\s+/, ''))
    .join('\n')
    .trim();
  return body || `XFormula Extension ${version}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  for (const required of ['dir', 'tag', 'out']) {
    if (!args[required]) {
      throw new Error(`missing --${required}`);
    }
  }

  const version = versionFromTag(args.tag);
  const entries = await readdir(args.dir, { withFileTypes: true });
  const names = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  const zip = names.find((name) => /^xformula-extension-.*\.zip$/i.test(name));
  if (!zip) {
    throw new Error(`no xformula-extension-*.zip found in: ${names.join(', ')}`);
  }

  const bytes = await readFile(join(args.dir, zip));
  const pubDate = args.date ? new Date(args.date).toISOString() : new Date().toISOString();

  const manifest = {
    version,
    pubDate,
    notes: await readNotes(args.notes, version),
    url: `${RELEASES_DOWNLOAD}/${args.tag}/${encodeURIComponent(zip)}`,
    size: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    releasesUrl: RELEASES_PAGE,
  };

  await mkdir(args.out, { recursive: true });
  await writeFile(join(args.out, 'extension.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`extension ${version}: ${manifest.url}`);
  console.log(`  ${manifest.size} bytes, sha256 ${manifest.sha256.slice(0, 12)}…`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
