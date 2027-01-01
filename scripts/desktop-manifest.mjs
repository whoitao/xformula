#!/usr/bin/env node
/**
 * Generate both manifests from GitHub Release assets:
 * - latest.json: Tauri updater static manifest (version/notes/pub_date/platforms).
 * - desktop.json: site download page manifest (version, date, size, SHA256, download URLs).
 *
 * Usage:
 *   node scripts/desktop-manifest.mjs \
 *     --dir release-assets --tag desktop-v0.1.0 \
 *     --notes docs/desktop-release-notes.md --out release-manifest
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
  const match = /^desktop-v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/.exec(tag);
  if (!match) {
    throw new Error(`tag must be desktop-v<semver>, got ${tag}`);
  }
  return match[1];
}

async function digest(path) {
  const bytes = await readFile(path);
  return {
    size: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  };
}

async function readSignature(dir, asset) {
  const signature = await readFile(join(dir, `${asset}.sig`), 'utf8');
  const trimmed = signature.trim();
  if (!trimmed) {
    throw new Error(`${asset}.sig is empty; did signing fail?`);
  }
  return trimmed;
}

function assetUrl(tag, name) {
  return `${RELEASES_DOWNLOAD}/${tag}/${encodeURIComponent(name)}`;
}

async function readNotes(path, version) {
  if (!path) return `XFormula Desktop ${version}`;
  const text = await readFile(path, 'utf8');
  const body = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((line) => !line.startsWith('# '))
    .map((line) => line.replace(/^#{2,6}\s+/, ''))
    .join('\n')
    .trim();
  return body || `XFormula Desktop ${version}`;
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
  const find = (pattern) => names.find((name) => pattern.test(name));

  // macOS 按架构出包：XFormula_<version>_aarch64.dmg / _x64.dmg + XFormula_aarch64.app.tar.gz。
  // 旧版本用的是 universal 产物，这里保留兼容分支，回填三个更新平台键。
  const MAC_VARIANTS = [
    {
      arch: 'aarch64',
      tokens: ['_aarch64'],
      updaterKeys: ['darwin-aarch64'],
      label: 'macOS 13+ (Apple Silicon)',
    },
    {
      arch: 'x64',
      tokens: ['_x64', '_x86_64'],
      updaterKeys: ['darwin-x86_64'],
      label: 'macOS 13+ (Intel)',
    },
    {
      arch: 'universal',
      tokens: ['_universal'],
      updaterKeys: ['darwin-aarch64', 'darwin-x86_64', 'darwin-universal'],
      label: 'macOS 13+ (Universal)',
    },
  ];

  const findMac = (suffix, variant) =>
    names.find((name) => suffix.test(name) && variant.tokens.some((token) => name.includes(token)));

  const winSetup = find(/-setup\.exe$/i);

  const platforms = {};
  const downloads = [];

  for (const variant of MAC_VARIANTS) {
    const macUpdater = findMac(/\.app\.tar\.gz$/i, variant);
    if (macUpdater) {
      const signature = await readSignature(args.dir, macUpdater);
      const url = assetUrl(args.tag, macUpdater);
      for (const key of variant.updaterKeys) {
        platforms[key] = { signature, url };
      }
    }

    const macDmg = findMac(/\.dmg$/i, variant);
    if (macDmg) {
      const { size, sha256 } = await digest(join(args.dir, macDmg));
      downloads.push({
        platform: 'macos',
        arch: variant.arch,
        label: variant.label,
        url: assetUrl(args.tag, macDmg),
        size,
        sha256,
      });
    }
  }

  if (winSetup) {
    const signature = await readSignature(args.dir, winSetup);
    platforms['windows-x86_64'] = {
      signature,
      url: assetUrl(args.tag, winSetup),
    };
  }

  if (Object.keys(platforms).length === 0) {
    throw new Error(`no updater bundles found (.app.tar.gz or *-setup.exe) in: ${names.join(', ')}`);
  }

  if (winSetup) {
    const { size, sha256 } = await digest(join(args.dir, winSetup));
    downloads.push({
      platform: 'windows',
      arch: 'x64',
      label: 'Windows 10/11 (x64)',
      url: assetUrl(args.tag, winSetup),
      size,
      sha256,
    });
  }

  if (downloads.length === 0) {
    throw new Error('no installers found (.dmg or *-setup.exe)');
  }

  const pubDate = args.date ? new Date(args.date).toISOString() : new Date().toISOString();
  const notes = await readNotes(args.notes, version);

  const latest = {
    version,
    notes,
    pub_date: pubDate,
    platforms,
  };
  const desktop = {
    version,
    pubDate,
    notes,
    downloads,
    releasesUrl: RELEASES_PAGE,
  };

  await mkdir(args.out, { recursive: true });
  await writeFile(join(args.out, 'latest.json'), `${JSON.stringify(latest, null, 2)}\n`);
  await writeFile(join(args.out, 'desktop.json'), `${JSON.stringify(desktop, null, 2)}\n`);

  console.log(`desktop ${version}: ${downloads.map((item) => item.platform).join(', ')}`);
  for (const item of downloads) {
    console.log(`  ${item.url} (${item.size} bytes, sha256 ${item.sha256.slice(0, 12)}…)`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
