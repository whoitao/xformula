import type { Metadata } from 'next';
import { listFormulas, taxonomy, type Formula, type Subject } from '@xformula/formulas';
import type { Lang } from '@xformula/i18n';
import { absoluteUrl, SITE_URL } from './site';

const ZH_TITLE = 'XFormula · 公式速查';
const EN_TITLE = 'XFormula · Formula Quick Reference';
const ZH_DESCRIPTION =
  '覆盖小学到大学的数学、物理、化学、生物公式速查工具，支持一键复制 LaTeX、中英对照与收藏。';
const EN_DESCRIPTION =
  'Quick-reference formulas for primary school through university in math, physics, chemistry, and biology, with one-click LaTeX copy, bilingual notes, and favorites.';

export function localizedUrl(path: string, lang: Lang): string {
  const normalized = path === '/' || path === '' ? '/' : path.endsWith('/') ? path : `${path}/`;
  if (lang === 'zh') return absoluteUrl(normalized);
  return absoluteUrl(normalized === '/' ? '/en/' : `/en${normalized}`);
}

export function alternatesFor(path: string, lang: Lang): NonNullable<Metadata['alternates']> {
  return {
    canonical: localizedUrl(path, lang),
    languages: {
      'zh-CN': localizedUrl(path, 'zh'),
      en: localizedUrl(path, 'en'),
      'x-default': localizedUrl(path, 'zh'),
    },
  };
}

function openGraph(
  lang: Lang,
  title: string,
  description: string,
  path: string,
  type: 'website' | 'article' = 'website'
): NonNullable<Metadata['openGraph']> {
  return {
    type,
    siteName: 'XFormula',
    title,
    description,
    url: localizedUrl(path, lang),
    locale: lang === 'en' ? 'en_US' : 'zh_CN',
    alternateLocale: [lang === 'en' ? 'zh_CN' : 'en_US'],
  };
}

function twitter(title: string, description: string): NonNullable<Metadata['twitter']> {
  return { card: 'summary', title, description };
}

export function rootMetadata(lang: Lang): Metadata {
  const title = lang === 'en' ? EN_TITLE : ZH_TITLE;
  const description = lang === 'en' ? EN_DESCRIPTION : ZH_DESCRIPTION;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: '%s · XFormula',
    },
    description,
    applicationName: 'XFormula',
    keywords:
      lang === 'en'
        ? [
            'formula reference',
            'LaTeX',
            'math formulas',
            'physics formulas',
            'chemistry formulas',
            'biology formulas',
            '公式速查',
          ]
        : ['公式速查', 'LaTeX', '数学公式', '物理公式', '化学公式', '生物公式', 'formula reference'],
    alternates: alternatesFor('/', lang),
    openGraph: openGraph(lang, title, description, '/'),
    twitter: twitter(title, description),
    robots: { index: true, follow: true },
  };
}

export function homeMetadata(lang: Lang): Metadata {
  const title = lang === 'en' ? EN_TITLE : ZH_TITLE;
  const description =
    lang === 'en'
      ? 'Quick-reference formulas for primary school through university in math, physics, chemistry, and biology, with search, stage filters, one-click LaTeX copy, and favorites.'
      : '覆盖小学到大学的数学、物理、化学、生物公式速查工具，支持搜索、学段筛选、一键复制 LaTeX 与收藏。';
  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor('/', lang),
    openGraph: openGraph(lang, title, description, '/'),
    twitter: twitter(title, description),
  };
}

export function aboutMetadata(lang: Lang): Metadata {
  const title = lang === 'en' ? 'About & Feedback' : '关于与反馈';
  const description =
    lang === 'en'
      ? 'Learn about XFormula and send feedback on formula corrections, missing entries, or feature suggestions by email.'
      : '了解 XFormula 公式速查工具，并通过邮件反馈公式纠错、缺失条目或功能建议。';
  return {
    title,
    description,
    alternates: alternatesFor('/about', lang),
    openGraph: openGraph(lang, `${title} · XFormula`, description, '/about'),
  };
}

export function favoritesMetadata(lang: Lang): Metadata {
  const title = lang === 'en' ? 'My Formulas' : '我的公式';
  const description =
    lang === 'en'
      ? 'Review your favorite and recently used formulas. They are stored on this device and need no account.'
      : '查看你收藏与最近使用的公式，收藏与最近使用保存在当前设备，无需登录。';
  return {
    title,
    description,
    alternates: alternatesFor('/favorites', lang),
  };
}

export function downloadMetadata(lang: Lang): Metadata {
  const title = lang === 'en' ? 'Download XFormula' : '下载 XFormula';
  const description =
    lang === 'en'
      ? 'Download the XFormula desktop app for offline formula search and copy, or install the Chrome extension for quick reference in your browser.'
      : '下载 XFormula 桌面端，离线搜索与复制公式；安装 Chrome 扩展，在浏览器里随时调用公式速查。';
  return {
    title,
    description,
    alternates: alternatesFor('/download', lang),
    openGraph: openGraph(lang, `${title} · XFormula`, description, '/download'),
  };
}

function subjectItem(subject: string) {
  return taxonomy.subjects.find((s) => s.slug === subject);
}

function categoryItem(subject: string, category: string) {
  return taxonomy.categories.find((c) => c.subject === subject && c.slug === category);
}

export function subjectMetadata(subject: Subject, lang: Lang): Metadata {
  const item = subjectItem(subject);
  if (!item) return {};
  const path = `/s/${subject}/`;
  const title = lang === 'en' ? `${item.nameEn} Formulas` : `${item.name}公式 · ${item.nameEn} Formulas`;
  const description =
    lang === 'en'
      ? `Browse ${item.nameEn} formulas by category and stage, with one-click LaTeX copy and bilingual notes.`
      : `按分类与学段查阅${item.name}公式（${item.nameEn}），支持 LaTeX 一键复制与中英对照。`;
  return {
    title,
    description,
    alternates: alternatesFor(path, lang),
    openGraph: openGraph(lang, `${title} · XFormula`, description, path),
  };
}

export function categoryMetadata(subject: Subject, category: string, lang: Lang): Metadata {
  const subjectData = subjectItem(subject);
  const categoryData = categoryItem(subject, category);
  if (!subjectData || !categoryData) return {};
  const path = `/s/${subject}/${category}/`;
  const title =
    lang === 'en'
      ? `${categoryData.nameEn} · ${subjectData.nameEn} Formulas`
      : `${subjectData.name} · ${categoryData.name}公式`;
  const description =
    lang === 'en'
      ? `${subjectData.nameEn} · ${categoryData.nameEn} formulas with LaTeX source and one-click copy.`
      : `${subjectData.name}${categoryData.name}（${subjectData.nameEn} · ${categoryData.nameEn}）公式速查，含 LaTeX 源码与一键复制。`;
  return {
    title,
    description,
    alternates: alternatesFor(path, lang),
    openGraph: openGraph(lang, `${title} · XFormula`, description, path),
  };
}

export function formulaMetadata(formula: Formula, lang: Lang): Metadata {
  const path = `/f/${formula.id}/`;
  const name = lang === 'en' ? (formula.nameEn ?? formula.name) : formula.name;
  const description =
    lang === 'en' ? (formula.translations?.en?.description ?? formula.description) : formula.description;
  const keywords = [formula.name, formula.nameEn ?? formula.name, ...formula.tags, formula.subject];
  return {
    title: name,
    description,
    keywords,
    alternates: alternatesFor(path, lang),
    openGraph: openGraph(lang, `${name} · XFormula`, description, path, 'article'),
    twitter: twitter(`${name} · XFormula`, description),
  };
}

export function formulaParams() {
  return listFormulas().map((formula) => ({ id: formula.id }));
}

export function subjectParams() {
  return taxonomy.subjects
    .filter((s) => (['math', 'physics', 'chemistry', 'biology'] as readonly string[]).includes(s.slug))
    .map((s) => ({ subject: s.slug }));
}

export function categoryParams() {
  return taxonomy.categories
    .filter((c) => (['math', 'physics', 'chemistry', 'biology'] as readonly string[]).includes(c.subject))
    .map((c) => ({ subject: c.subject, category: c.slug }));
}
