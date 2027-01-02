import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('apps/web/out');
const errors = [];

if (!fs.existsSync(outDir)) {
  console.error('主题冒烟失败：未找到 apps/web/out，请先运行 pnpm build');
  process.exit(1);
}

const indexHtml = path.join(outDir, 'index.html');
if (!fs.existsSync(indexHtml)) {
  errors.push('缺少 out/index.html');
} else {
  const html = fs.readFileSync(indexHtml, 'utf8');
  if (!html.includes('xf:v1:theme')) errors.push('首页缺少防闪烁主题初始化脚本（xf:v1:theme）');
  if (!html.includes('xf:v1:lang')) errors.push('首页缺少语言初始化脚本（xf:v1:lang）');
  if (!/data-theme/.test(html)) errors.push('首页缺少 data-theme 标记');
  if (!html.includes('XFormula')) errors.push('首页缺少 XFormula 品牌内容');
}

const cssDir = path.join(outDir, '_next', 'static');
const cssFiles = [];
if (fs.existsSync(cssDir)) {
  for (const entry of fs.readdirSync(cssDir, { recursive: true })) {
    const name = String(entry);
    if (name.endsWith('.css')) cssFiles.push(path.join(cssDir, name));
  }
}
const css = cssFiles.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
if (!/data-theme=['"]?dark['"]?\]/.test(css)) errors.push('构建产物缺少 html[data-theme=dark] 深色主题覆盖');
if (!css.includes('--paper')) errors.push('构建产物缺少主题 token（--paper）');
if (!css.includes('.katex')) errors.push('构建产物缺少 KaTeX 样式');

const detailHtml = path.join(outDir, 'f', 'math-0039', 'index.html');
if (!fs.existsSync(detailHtml)) errors.push('缺少静态生成的详情页 out/f/math-0039/index.html');
else if (!fs.readFileSync(detailHtml, 'utf8').includes('katex')) errors.push('详情页未渲染 KaTeX 公式');

const enIndexHtml = path.join(outDir, 'en', 'index.html');
if (!fs.existsSync(enIndexHtml)) errors.push('缺少英文首页 out/en/index.html');
else {
  const html = fs.readFileSync(enIndexHtml, 'utf8');
  if (!/<html[^>]*lang="en"/.test(html)) errors.push('英文首页 html lang 不是 en');
  // Same default as apps/web/lib/site.ts so custom domains stay in sync.
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://xformula.whoitao.top').replace(/\/+$/, '');
  const escapedSite = siteUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const zhAlternate = new RegExp(`hreflang="zh-CN"[^>]*href="${escapedSite}/"`, 'i');
  if (!zhAlternate.test(html)) errors.push('英文首页缺少指向中文页的 hreflang');
}

if (!fs.existsSync(path.join(outDir, 'download', 'index.html')))
  errors.push('缺少下载页 out/download/index.html');
if (!fs.existsSync(path.join(outDir, '404.html'))) errors.push('缺少全局 404 页面 out/404.html');
if (!fs.existsSync(path.join(outDir, 'sitemap-en.xml'))) errors.push('缺少英文 sitemap out/sitemap-en.xml');
else if (!fs.readFileSync(path.join(outDir, 'sitemap-en.xml'), 'utf8').includes('/en/f/math-0039/')) {
  errors.push('英文 sitemap 缺少英文公式详情页');
}

for (const asset of ['latest.json', 'releases.json']) {
  const file = path.join(outDir, 'desktop', asset);
  if (!fs.existsSync(file)) {
    errors.push(`缺少桌面清单 out/desktop/${asset}`);
    continue;
  }
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (typeof data.version !== 'string') errors.push(`out/desktop/${asset} 缺少 version`);
  } catch {
    errors.push(`out/desktop/${asset} 不是合法 JSON`);
  }
}

const enDetailHtml = path.join(outDir, 'en', 'f', 'math-0039', 'index.html');
if (!fs.existsSync(enDetailHtml)) errors.push('缺少英文详情页 out/en/f/math-0039/index.html');
else if (!fs.readFileSync(enDetailHtml, 'utf8').includes('In a right triangle')) {
  errors.push('英文详情页未使用 translations.en 文案');
}

if (errors.length > 0) {
  console.error('主题冒烟失败：');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}
console.log(
  `主题冒烟通过：中英文首页、详情页、下载页、404、桌面清单与 sitemap（${cssFiles.length} 个 CSS 文件）齐备`
);
