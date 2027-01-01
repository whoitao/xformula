import type { Formula, Stage, Subject, TaxonomyCategory, TaxonomyStage, TaxonomySubject } from './schema';
import taxonomyJson from '../data/taxonomy.json';
import formulasJson from '../generated/formulas.json';
import searchIndexJson from '../generated/search-index.json';
import metaJson from '../generated/meta.json';

export const taxonomy = taxonomyJson as unknown as {
  subjects: TaxonomySubject[];
  stages: TaxonomyStage[];
  categories: TaxonomyCategory[];
};

export const formulas = formulasJson as unknown as Formula[];

export function listFormulas(): Formula[] {
  return formulas;
}

export function getFormulaById(id: string): Formula | undefined {
  return formulas.find((f) => f.id === id);
}

export function getFormulasBySubject(subject: Subject): Formula[] {
  return formulas.filter((f) => f.subject === subject);
}

export function getFormulasByStage(stage: Stage): Formula[] {
  return formulas.filter((f) => f.stage === stage);
}

export function getFormulasByCategory(subject: Subject, category: string): Formula[] {
  return formulas.filter((f) => f.subject === subject && f.category === category);
}

export function getSubject(slug: Subject): TaxonomySubject | undefined {
  return taxonomy.subjects.find((s) => s.slug === slug);
}

export function getStage(slug: Stage): TaxonomyStage | undefined {
  return taxonomy.stages.find((s) => s.slug === slug);
}

export function getCategory(subject: Subject, slug: string): TaxonomyCategory | undefined {
  return taxonomy.categories.find((c) => c.subject === subject && c.slug === slug);
}

export function getRelatedFormulas(formula: Formula, limit = 6): Formula[] {
  if (limit <= 0) return [];
  const tags = new Set(formula.tags);
  return formulas
    .filter((f) => f.id !== formula.id && f.subject === formula.subject)
    .map((f) => {
      let score = 0;
      if (f.category === formula.category) score += 8;
      if (f.stage === formula.stage) score += 4;
      const sharedTags = f.tags.reduce((count, tag) => count + (tags.has(tag) ? 1 : 0), 0);
      score += Math.min(sharedTags, 3);
      return { formula: f, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.formula.order ?? Number.MAX_SAFE_INTEGER) - (b.formula.order ?? Number.MAX_SAFE_INTEGER) ||
        a.formula.id.localeCompare(b.formula.id)
    )
    .slice(0, limit)
    .map((item) => item.formula);
}

export interface ContentMeta {
  contentVersion: string;
  total: number;
  bySubject: Record<Subject, number>;
  byStage: Record<Stage, number>;
  searchIndexBytes: number;
}

export function getSearchIndexJson(): string {
  return JSON.stringify(searchIndexJson);
}

export function getContentMeta(): ContentMeta {
  return metaJson as unknown as ContentMeta;
}
