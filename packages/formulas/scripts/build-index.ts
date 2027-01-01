import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMeta, loadRawFormulaEntries, loadTaxonomy, validateContent } from '../src/validate-core';
import { createSearchIndex } from '../src/search';

const MAX_INDEX_BYTES = 2 * 1024 * 1024;
const GENERATED_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../generated');

const entries = loadRawFormulaEntries();
const taxonomy = loadTaxonomy();
const { formulas, errors } = validateContent(entries, taxonomy);
if (errors.length > 0) {
  console.error(`内容校验失败（${errors.length} 项）：`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

const published = formulas.filter((f) => f.status === 'published');
const index = createSearchIndex(published, taxonomy);
const indexJson = JSON.stringify(index.toJSON());
if (Buffer.byteLength(indexJson) > MAX_INDEX_BYTES) {
  console.error(`搜索索引体积 ${Buffer.byteLength(indexJson)} 超过阈值 ${MAX_INDEX_BYTES}`);
  process.exit(1);
}

fs.mkdirSync(GENERATED_DIR, { recursive: true });
fs.writeFileSync(path.join(GENERATED_DIR, 'formulas.json'), JSON.stringify(published));
fs.writeFileSync(path.join(GENERATED_DIR, 'search-index.json'), indexJson);
fs.writeFileSync(
  path.join(GENERATED_DIR, 'meta.json'),
  JSON.stringify(buildMeta(published, Buffer.byteLength(indexJson)), null, 2) + '\n'
);
console.log(
  `索引已生成：${published.length} 条公式，search-index ${(Buffer.byteLength(indexJson) / 1024).toFixed(1)} KB`
);
