import { taxonomy, type Formula } from '@xformula/formulas';
import type { Lang } from '@xformula/i18n';

export function subjectName(subject: string, lang: Lang): string {
  const item = taxonomy.subjects.find((s) => s.slug === subject);
  if (!item) return subject;
  return lang === 'en' ? item.nameEn : item.name;
}

export function stageName(stage: string, lang: Lang): string {
  const item = taxonomy.stages.find((s) => s.slug === stage);
  if (!item) return stage;
  return lang === 'en' ? item.nameEn : item.name;
}

export function categoryName(subject: string, category: string, lang: Lang): string {
  const item = taxonomy.categories.find((c) => c.subject === subject && c.slug === category);
  if (!item) return category;
  return lang === 'en' ? item.nameEn : item.name;
}

export function formulaName(formula: Pick<Formula, 'name' | 'nameEn'>, lang: Lang): string {
  return lang === 'en' ? (formula.nameEn ?? formula.name) : formula.name;
}
