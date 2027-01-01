// Pack dist/ into artifacts/xformula-extension-<version>.zip for the release workflow.
// The zip is what users unzip and load via "Load unpacked" (no store listing yet).
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const name = `xformula-extension-${version}.zip`;
const outDir = `${root}artifacts`;
const outFile = `${outDir}/${name}`;

await mkdir(outDir, { recursive: true });
await rm(outFile, { force: true });

// -r recurse, -X drop extra file attributes, -q quiet. Run inside dist/ so the
// archive root holds manifest.json, popup.html, assets/ and icons/.
execFileSync('zip', ['-qrX', outFile, '.'], { cwd: `${root}dist`, stdio: 'inherit' });

console.log(`[extension-zip] ${outFile}`);
