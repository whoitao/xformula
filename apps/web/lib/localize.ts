import { taxonomy, type Formula, type Stage, type Subject } from '@xformula/formulas';
import type { Lang } from '@xformula/i18n';

export function localizedPath(path: string, lang: Lang): string {
  if (lang !== 'en' || path.startsWith('/en')) return path;
  if (path === '/' || path === '') return '/en/';
  return path.startsWith('/') ? `/en${path}` : `/en/${path}`;
}

export function subjectName(subject: Subject, lang: Lang): string {
  const item = taxonomy.subjects.find((s) => s.slug === subject);
  if (!item) return subject;
  return lang === 'en' ? item.nameEn : item.name;
}

export function stageName(stage: Stage, lang: Lang): string {
  const item = taxonomy.stages.find((s) => s.slug === stage);
  if (!item) return stage;
  return lang === 'en' ? item.nameEn : item.name;
}

export function categoryName(subject: Subject, category: string, lang: Lang): string {
  const item = taxonomy.categories.find((c) => c.subject === subject && c.slug === category);
  if (!item) return category;
  return lang === 'en' ? item.nameEn : item.name;
}

export function formulaName(formula: Pick<Formula, 'name' | 'nameEn'>, lang: Lang): string {
  return lang === 'en' ? (formula.nameEn ?? formula.name) : formula.name;
}

export function formulaDescription(formula: Formula, lang: Lang): string {
  return lang === 'en' ? (formula.translations?.en?.description ?? formula.description) : formula.description;
}

export function formulaVariables(formula: Formula, lang: Lang) {
  return lang === 'en'
    ? (formula.translations?.en?.variables ?? formula.variables ?? [])
    : (formula.variables ?? []);
}

export function formulaConditions(formula: Formula, lang: Lang): string[] {
  return (
    (lang === 'en' ? (formula.translations?.en?.conditions ?? formula.conditions) : formula.conditions) ?? []
  );
}

export function formulaPitfalls(formula: Formula, lang: Lang): string[] {
  return (lang === 'en' ? (formula.translations?.en?.pitfalls ?? formula.pitfalls) : formula.pitfalls) ?? [];
}

export function formulaExamples(formula: Formula, lang: Lang): string[] {
  return (lang === 'en' ? (formula.translations?.en?.examples ?? formula.examples) : formula.examples) ?? [];
}

export function formulaReferences(formula: Formula, lang: Lang): string[] {
  return (
    (lang === 'en' ? (formula.translations?.en?.references ?? formula.references) : formula.references) ?? []
  );
}

export function categoryLabel(subject: Subject, category: string, lang: Lang): string {
  return categoryName(subject, category, lang);
}
