import { DICTIONARIES, validateDictionaries } from '../packages/i18n/src/dictionaries';

const base = DICTIONARIES['zh-CN'];
let failed = false;
for (const [locale, dict] of Object.entries(DICTIONARIES)) {
  if (locale === 'zh-CN') continue;
  const errors = validateDictionaries(base, dict);
  if (errors.length > 0) {
    failed = true;
    console.error(`i18n 校验失败（${locale}）：`);
    for (const error of errors) console.error(`  - ${error}`);
  }
}
if (failed) process.exit(1);
const count = Object.keys(base).length;
console.log(`i18n 校验通过：${Object.keys(DICTIONARIES).length} 个语言，${count} 个 key 一一对应`);
