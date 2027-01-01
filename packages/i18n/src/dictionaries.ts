export const LOCALES = ['zh-CN', 'en-US'] as const;
export type Locale = (typeof LOCALES)[number];
export type Lang = 'zh' | 'en';

export const zhCN = {
  'meta.title': 'XFormula · 公式速查',
  'meta.description': '覆盖小学到大学的数学、物理、化学、生物公式速查工具，支持一键复制 LaTeX。',
  'brand.name': 'XFormula',
  'brand.sub': '公式速查',
  'nav.library': '公式库',
  'nav.about': '关于',
  'nav.favorites': '收藏',
  'nav.download': '下载',
  'nav.toggleSidebar': '折叠或展开导航',
  'nav.themeToDark': '切换到深色模式',
  'nav.themeToLight': '切换到浅色模式',
  'lang.label': '切换语言',
  'lang.nameZh': '中文',
  'lang.nameEn': 'English',
  'lang.shortZh': '中',
  'lang.shortEn': 'EN',
  'header.searchPlaceholder': '搜索公式、别名或 LaTeX 命令',
  'hero.searchPlaceholder': '搜索公式名称、别名或 LaTeX 命令，如 勾股 / \\frac / ggdl',
  'hero.searchAria': '搜索公式',
  'hero.hotLabel': '热门',
  'sidebar.subjects': '学科',
  'sidebar.stages': '学段',
  'sidebar.allSubjects': '全部公式',
  'sidebar.allStages': '全部学段',
  'sidebar.copySettings': '复制设置',
  'sidebar.copyFormat': '默认复制格式',
  'sidebar.copySettingsHint': '行内公式用 $…$，块级公式用 $$…$$。手动选择后将记住上次格式。',
  'sidebar.desktopTitle': '桌面端 · 离线可用',
  'sidebar.desktopDesc': '内嵌完整公式库与索引，断网也能搜到即复制。',
  'sidebar.desktopLink': '了解桌面端',
  'sidebar.mine': '我的',
  'sidebar.favorites': '收藏',
  'sidebar.recent': '最近使用',
  'filter.clear': '清除筛选',
  'empty.title': '未找到匹配的公式',
  'empty.desc': '换个关键词，或清除学科与学段筛选再试试。',
  'empty.feedback': '反馈缺失公式',
  'card.copy': '复制',
  'card.copyAria': '复制 {name}',
  'card.copyFormatAria': '选择 {name} 的复制格式',
  'card.copyMenuLabel': '复制格式',
  'card.favoriteAria': '收藏 {name}',
  'card.unfavoriteAria': '取消收藏 {name}',
  'format.adaptive': '自适应',
  'format.original': '仅 LaTeX（原样）',
  'format.inline-dollar': '行内 $…$',
  'format.block-dollars': '块级 $$…$$',
  'format.inline-paren': '行内 \\(…\\)',
  'format.block-brackets': '块级 \\[…\\]',
  'format.mathml': 'MathML',
  'format.svg': 'SVG 图片',
  'format.png': 'PNG 图片',
  'toast.copied': '已复制 {name}',
  'toast.copyFailed': '复制失败，请手动复制',
  'detail.back': '返回公式库',
  'detail.favorite': '收藏',
  'detail.favorited': '已收藏',
  'detail.feedback': '纠错反馈',
  'detail.description': '说明',
  'detail.variables': '变量说明',
  'detail.symbol': '符号',
  'detail.meaning': '含义',
  'detail.unit': '单位',
  'detail.note': '备注',
  'detail.conditions': '适用条件',
  'detail.pitfalls': '易错点',
  'detail.examples': '示例',
  'detail.references': '参考来源',
  'detail.copyTitle': '复制到剪贴板',
  'detail.copyFormat': '复制格式',
  'detail.copyButton': '复制公式',
  'detail.copyNote': '当前公式为{display}显示，自适应格式为 {format}。手动切换其他格式后会记住你的选择。',
  'detail.displayBlock': '块级',
  'detail.displayInline': '行内',
  'detail.related': '相关公式',
  'detail.copyPreview': '将复制的内容',
  'detail.copySuccess': '已复制',
  'footer.tagline': '教师、学生与研究者的公式速查工具',
  'footer.feedback': '发现错误？',
  'footer.feedbackLink': '反馈本条公式',
  'footer.library': '公式库',
  'footer.about': '关于与反馈',
  'footer.note': '公式内容持续校订中',
  'about.back': '返回公式库',
  'about.title': '关于 XFormula',
  'about.lead':
    'XFormula 是面向教师、学生与研究者的公式速查工具，覆盖小学到大学的数学、物理、化学、生物常用公式。',
  'about.body1':
    '每条公式都提供渲染结果、LaTeX 源码、变量说明、适用条件、易错点与示例，帮助你在学习、备课与科研中快速查证并正确复制。',
  'about.body2':
    '当前已收录数学、物理、化学、生物四个学科的常用公式，支持搜索、学段筛选、渲染与一键复制；Chrome 扩展与桌面客户端均可离线使用。',
  'about.feedbackTitle': '反馈与建议',
  'about.feedbackDesc': '发现公式错误、表述不清或有收录建议，欢迎发送邮件反馈；反馈公式时请附上公式编号。',
  'about.feedbackFormula': '公式编号：{id}',
  'about.feedbackQuery': '缺失公式：{query}',
  'about.feedbackAction': '发送纠错邮件',
  'about.feedbackEmailHint': '将打开邮件客户端，收件人为 whoitao@163.com。',
  'favorites.title': '我的公式',
  'favorites.lead': '收藏与最近使用保存在当前设备，无需登录；清除浏览器数据后会丢失。',
  'favorites.favoritesTitle': '收藏',
  'favorites.recentTitle': '最近使用',
  'favorites.clearFavorites': '清空收藏',
  'favorites.clearRecent': '清空最近使用',
  'favorites.emptyFavorites': '还没有收藏的公式',
  'favorites.emptyFavoritesDesc': '在公式卡片或详情页点击心形按钮即可收藏。',
  'favorites.emptyRecent': '还没有最近使用的公式',
  'favorites.emptyRecentDesc': '复制任意公式后，会按时间倒序出现在这里。',
  'favorites.browse': '去公式库看看',
  'collection.allCategories': '全部分类',
  'collection.empty': '该分类暂无公式',
  'collection.backHome': '返回公式库',
  'extension.category': '分类',
  'extension.showing': '显示前 {shown} 条，共 {total} 条',
  'download.title': '下载 XFormula',
  'download.lead':
    '桌面端内嵌完整公式库与搜索索引，断网也能搜索与复制；Chrome 扩展让你在浏览器里随时调用公式速查。',
  'download.version': '版本',
  'download.published': '发布时间',
  'download.download': '下载',
  'download.size': '大小',
  'download.sha256': 'SHA256',
  'download.tabDesktop': '桌面端',
  'download.tabExtension': '浏览器扩展',
  'download.macos': 'macOS 13+',
  'download.windows': 'Windows 10/11 (x64)',
  'download.firstLaunch': '首次打开说明',
  'download.macosNote':
    '首期未做 Apple 公证：首次打开请在 Finder 中右键 XFormula →「打开」，或执行 xattr -dr com.apple.quarantine /Applications/XFormula.app。',
  'download.windowsNote':
    '首期未做代码签名：首次运行可能触发 SmartScreen，请点击「更多信息 → 仍要运行」；安装器会自动补装 WebView2。',
  'download.releasesLink': '查看全部发布记录',
  'download.noDataTitle': '暂无可下载的桌面版本',
  'download.noDataDesc': '首个桌面版本尚未发布，发布后这里会显示版本、平台、大小与 SHA256。',
  'download.loadError': '无法读取下载清单，请稍后重试。',
  'download.retry': '重试',
  'download.extensionTitle': 'Chrome 扩展',
  'download.extensionDesc':
    '工具栏一键打开 popup：搜索、按学科与学段筛选、复制公式，离线内置完整公式库，支持主题与语言切换。',
  'download.extensionNote':
    '未上架 Chrome 应用商店，因此不支持一键安装与自动更新；升级时重新下载并替换扩展目录即可。',
  'download.extensionInstalled': '已安装 v{version}',
  'download.extensionOutdated': '有新版本 v{version}，重新下载并替换扩展目录即可升级。',
  'download.extensionInstallTitle': '安装方式',
  'download.extensionStep1': '下载并解压 {file}',
  'download.extensionStep2': '在 Chrome 打开 chrome://extensions，开启「开发者模式」',
  'download.extensionStep3': '点击「加载已解压的扩展程序」，选择解压后的目录',
  'download.extensionBrowserOther': '当前浏览器无法加载未上架的扩展，请用桌面版 Chrome / Edge 打开本页下载。',
  'download.extensionPending': '首个扩展版本尚未发布，发布后这里会显示版本、大小与 SHA256。',
  'download.extensionPlatform': 'Chrome / Edge（Chromium 内核）',
  'download.platform': '平台',
  'subject.math': '数学',
  'subject.physics': '物理',
  'subject.chemistry': '化学',
  'subject.biology': '生物',
  'stage.primary': '小学',
  'stage.secondary': '中学',
  'stage.university': '大学',
} as const;

export type TranslationKey = keyof typeof zhCN;
export type Dictionary = Record<TranslationKey, string>;

export const enUS: Dictionary = {
  'meta.title': 'XFormula · Formula Quick Reference',
  'meta.description':
    'Quick-reference formulas for primary school through university in math, physics, chemistry, and biology, with one-click LaTeX copy.',
  'brand.name': 'XFormula',
  'brand.sub': 'Formula Quick Reference',
  'nav.library': 'Library',
  'nav.about': 'About',
  'nav.favorites': 'Favorites',
  'nav.download': 'Download',
  'nav.toggleSidebar': 'Collapse or expand navigation',
  'nav.themeToDark': 'Switch to dark mode',
  'nav.themeToLight': 'Switch to light mode',
  'lang.label': 'Switch language',
  'lang.nameZh': '中文',
  'lang.nameEn': 'English',
  'lang.shortZh': '中',
  'lang.shortEn': 'EN',
  'header.searchPlaceholder': 'Search formulas, aliases, or LaTeX',
  'hero.searchPlaceholder': 'Search names, aliases, or LaTeX commands, e.g. Pythagorean / \\frac / ggdl',
  'hero.searchAria': 'Search formulas',
  'hero.hotLabel': 'Trending',
  'sidebar.subjects': 'Subjects',
  'sidebar.stages': 'Stages',
  'sidebar.allSubjects': 'All formulas',
  'sidebar.allStages': 'All stages',
  'sidebar.copySettings': 'Copy Settings',
  'sidebar.copyFormat': 'Default copy format',
  'sidebar.copySettingsHint':
    'Inline formulas use $…$, block formulas use $$…$$. Your last choice is remembered.',
  'sidebar.desktopTitle': 'Desktop · Works offline',
  'sidebar.desktopDesc':
    'The full formula library and search index are built in, so you can search and copy without a network.',
  'sidebar.desktopLink': 'Explore desktop',
  'sidebar.mine': 'Mine',
  'sidebar.favorites': 'Favorites',
  'sidebar.recent': 'Recently used',
  'filter.clear': 'Clear filters',
  'empty.title': 'No matching formulas',
  'empty.desc': 'Try another keyword, or clear the subject and stage filters.',
  'empty.feedback': 'Report a missing formula',
  'card.copy': 'Copy',
  'card.copyAria': 'Copy {name}',
  'card.copyFormatAria': 'Choose copy format for {name}',
  'card.copyMenuLabel': 'Copy format',
  'card.favoriteAria': 'Add {name} to favorites',
  'card.unfavoriteAria': 'Remove {name} from favorites',
  'format.adaptive': 'Adaptive',
  'format.original': 'LaTeX only (raw)',
  'format.inline-dollar': 'Inline $…$',
  'format.block-dollars': 'Block $$…$$',
  'format.inline-paren': 'Inline \\(…\\)',
  'format.block-brackets': 'Block \\[…\\]',
  'format.mathml': 'MathML',
  'format.svg': 'SVG image',
  'format.png': 'PNG image',
  'toast.copied': 'Copied {name}',
  'toast.copyFailed': 'Copy failed. Please copy manually.',
  'detail.back': 'Back to library',
  'detail.favorite': 'Favorite',
  'detail.favorited': 'Favorited',
  'detail.feedback': 'Report an issue',
  'detail.description': 'Description',
  'detail.variables': 'Variables',
  'detail.symbol': 'Symbol',
  'detail.meaning': 'Meaning',
  'detail.unit': 'Unit',
  'detail.note': 'Note',
  'detail.conditions': 'Conditions',
  'detail.pitfalls': 'Common Pitfalls',
  'detail.examples': 'Examples',
  'detail.references': 'References',
  'detail.copyTitle': 'Copy to clipboard',
  'detail.copyFormat': 'Copy format',
  'detail.copyButton': 'Copy formula',
  'detail.copyNote':
    'This formula is displayed as {display}; the adaptive format is {format}. Switching to another format is remembered.',
  'detail.displayBlock': 'block',
  'detail.displayInline': 'inline',
  'detail.related': 'Related formulas',
  'detail.copyPreview': 'Content to copy',
  'detail.copySuccess': 'Copied',
  'footer.tagline': 'Quick formula reference for teachers, students, and researchers',
  'footer.feedback': 'Found a mistake?',
  'footer.feedbackLink': 'Report this formula',
  'footer.library': 'Library',
  'footer.about': 'About & Feedback',
  'footer.note': 'Formula content is continuously reviewed',
  'about.back': 'Back to library',
  'about.title': 'About XFormula',
  'about.lead':
    'XFormula is a quick-reference tool for teachers, students, and researchers, covering common formulas in math, physics, chemistry, and biology from primary school to university.',
  'about.body1':
    'Every formula comes with rendered output, LaTeX source, variable notes, conditions, pitfalls, and examples, so you can verify and copy it correctly while studying, teaching, or researching.',
  'about.body2':
    'The library currently covers math, physics, chemistry, and biology with search, stage filters, rendering, and one-click copy. The Chrome extension and desktop app are available for offline use.',
  'about.feedbackTitle': 'Feedback',
  'about.feedbackDesc':
    'Found an error, unclear wording, or a missing formula? Send feedback by email; please include the formula ID when reporting a formula.',
  'about.feedbackFormula': 'Formula ID: {id}',
  'about.feedbackQuery': 'Missing formula: {query}',
  'about.feedbackAction': 'Send feedback email',
  'about.feedbackEmailHint': 'Opens your mail app addressed to whoitao@163.com.',
  'favorites.title': 'My formulas',
  'favorites.lead':
    'Favorites and recent history are stored on this device — no account needed. Clearing browser data removes them.',
  'favorites.favoritesTitle': 'Favorites',
  'favorites.recentTitle': 'Recently used',
  'favorites.clearFavorites': 'Clear favorites',
  'favorites.clearRecent': 'Clear recent',
  'favorites.emptyFavorites': 'No favorites yet',
  'favorites.emptyFavoritesDesc': 'Tap the heart on a formula card or detail page to save it here.',
  'favorites.emptyRecent': 'No recent formulas yet',
  'favorites.emptyRecentDesc': 'Formulas you copy will appear here, newest first.',
  'favorites.browse': 'Browse the library',
  'collection.allCategories': 'All categories',
  'collection.empty': 'No formulas in this category yet',
  'collection.backHome': 'Back to library',
  'extension.category': 'Category',
  'extension.showing': 'Showing {shown} of {total}',
  'download.title': 'Download XFormula',
  'download.lead':
    'The desktop app bundles the full formula library and search index for offline search and copy; the Chrome extension puts quick reference in your browser toolbar.',
  'download.version': 'Version',
  'download.published': 'Published',
  'download.download': 'Download',
  'download.size': 'Size',
  'download.sha256': 'SHA256',
  'download.tabDesktop': 'Desktop',
  'download.tabExtension': 'Extension',
  'download.macos': 'macOS 13+',
  'download.windows': 'Windows 10/11 (x64)',
  'download.firstLaunch': 'First-launch notes',
  'download.macosNote':
    'Not notarized by Apple yet: for the first launch, right-click XFormula in Finder → Open, or run xattr -dr com.apple.quarantine /Applications/XFormula.app.',
  'download.windowsNote':
    'Not code-signed yet: Windows may show SmartScreen; click "More info → Run anyway". The installer bootstraps WebView2 automatically.',
  'download.releasesLink': 'View all releases',
  'download.noDataTitle': 'No desktop release available yet',
  'download.noDataDesc':
    'The first desktop release is not published yet. Version, platforms, sizes, and SHA256 will appear here once it is.',
  'download.loadError': 'Could not load the download manifest. Please try again later.',
  'download.retry': 'Try again',
  'download.extensionTitle': 'Chrome extension',
  'download.extensionDesc':
    'Open the toolbar popup to search, filter by subject and stage, and copy formulas. The full library is bundled for offline use, with theme and language switching.',
  'download.extensionNote':
    'Not listed on the Chrome Web Store yet, so there is no one-click install or auto-update; to upgrade, download the new zip and replace the extension folder.',
  'download.extensionInstalled': 'Installed v{version}',
  'download.extensionOutdated':
    'v{version} is available — download it and replace the extension folder to upgrade.',
  'download.extensionInstallTitle': 'How to install',
  'download.extensionStep1': 'Download and unzip {file}',
  'download.extensionStep2': 'Open chrome://extensions in Chrome and enable Developer mode',
  'download.extensionStep3': 'Click "Load unpacked" and select the unzipped folder',
  'download.extensionBrowserOther':
    'This browser cannot load an unlisted extension. Open this page in desktop Chrome / Edge to download.',
  'download.extensionPending':
    'The first extension release is not published yet. Version, size, and SHA256 will appear here once it is.',
  'download.extensionPlatform': 'Chrome / Edge (Chromium)',
  'download.platform': 'Platform',
  'subject.math': 'Mathematics',
  'subject.physics': 'Physics',
  'subject.chemistry': 'Chemistry',
  'subject.biology': 'Biology',
  'stage.primary': 'Primary',
  'stage.secondary': 'Secondary',
  'stage.university': 'University',
};

export const DICTIONARIES: Record<Locale, Dictionary> = {
  'zh-CN': zhCN,
  'en-US': enUS,
};

export function localeOf(lang: Lang): Locale {
  return lang === 'en' ? 'en-US' : 'zh-CN';
}

export function translate(lang: Lang, key: TranslationKey, vars?: Record<string, string | number>): string {
  const dict = DICTIONARIES[localeOf(lang)];
  let text: string = dict[key] ?? zhCN[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

const PLACEHOLDER_RE = /\{(\w+)\}/g;

function placeholders(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER_RE)].map((m) => m[1] ?? '').sort();
}

export function validateDictionaries(
  base: Record<string, unknown>,
  target: Record<string, unknown>
): string[] {
  const errors: string[] = [];
  const baseKeys = new Set(Object.keys(base));
  const targetKeys = new Set(Object.keys(target));
  for (const key of baseKeys) {
    if (!targetKeys.has(key)) {
      errors.push(`缺少翻译 key: ${key}`);
      continue;
    }
    const value = target[key];
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`翻译为空: ${key}`);
      continue;
    }
    const baseValue = base[key];
    if (typeof baseValue === 'string') {
      const a = placeholders(baseValue).join(',');
      const b = placeholders(value).join(',');
      if (a !== b) errors.push(`占位符不一致: ${key}（${a || '无'} vs ${b || '无'}）`);
    }
  }
  for (const key of targetKeys) {
    if (!baseKeys.has(key)) errors.push(`多余翻译 key: ${key}`);
  }
  return errors;
}
