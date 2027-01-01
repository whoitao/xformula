import { loadRawFormulaEntries, loadTaxonomy, validateContent } from '../src/validate-core';

const entries = loadRawFormulaEntries();
const { formulas, errors } = validateContent(entries, loadTaxonomy());
if (errors.length > 0) {
  console.error(`内容校验失败（${errors.length} 项）：`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}
const published = formulas.filter((f) => f.status === 'published').length;
console.log(`内容校验通过：${formulas.length} 条（published ${published}）`);
