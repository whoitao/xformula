import MiniSearch, { type Options } from 'minisearch';
import { pinyin } from 'pinyin-pro';
import type { Formula, Taxonomy } from './schema';

const CJK_RE = /[\u3400-\u9fff]+/g;

export function tokenize(text: string): string[] {
  const lower = text.toLowerCase();
  const out: string[] = [];
  for (const match of lower.matchAll(CJK_RE)) {
    const run = match[0];
    for (let i = 0; i < run.length; i++) {
      out.push(run[i]!);
      if (i + 1 < run.length) out.push(run.slice(i, i + 2));
    }
  }
  const latin = lower.replace(CJK_RE, ' ').match(/[a-z0-9_]+/g);
  if (latin) out.push(...latin);
  return out;
}

export const INDEX_OPTIONS: Options<SearchDoc> = {
  idField: 'id',
  fields: [
    'name',
    'nameEn',
    'aliases',
    'tags',
    'latex',
    'description',
    'subjectName',
    'subjectNameEn',
    'categoryName',
    'categoryNameEn',
    'stageName',
    'stageNameEn',
    'pinyin',
    'initials',
  ],
  storeFields: ['id'],
  tokenize,
  processTerm: (term) => term.toLowerCase(),
};

export const QUERY_OPTIONS = {
  boost: {
    name: 5,
    nameEn: 4,
    aliases: 3,
    tags: 2.5,
    latex: 2.5,
    stageName: 2,
    stageNameEn: 2,
    categoryName: 1.8,
    categoryNameEn: 1.5,
    subjectName: 1.5,
    subjectNameEn: 1.2,
    pinyin: 1.5,
    initials: 2,
    description: 1,
  },
  prefix: (term: string) => term.length >= 1,
  fuzzy: false,
  combineWith: 'AND' as const,
};

export interface SearchDoc {
  id: string;
  name: string;
  nameEn: string;
  aliases: string;
  tags: string;
  latex: string;
  description: string;
  subjectName: string;
  subjectNameEn: string;
  categoryName: string;
  categoryNameEn: string;
  stageName: string;
  stageNameEn: string;
  pinyin: string;
  initials: string;
}

export function buildSearchDoc(formula: Formula, taxonomy: Taxonomy): SearchDoc {
  const subject = taxonomy.subjects.find((s) => s.slug === formula.subject);
  const stage = taxonomy.stages.find((s) => s.slug === formula.stage);
  const category = taxonomy.categories.find(
    (c) => c.subject === formula.subject && c.slug === formula.category
  );
  const py = pinyin(formula.name, { toneType: 'none', type: 'array' }).join(' ');
  const initials = pinyin(formula.name, { pattern: 'first', toneType: 'none', type: 'array' }).join('');
  return {
    id: formula.id,
    name: formula.name,
    nameEn: formula.nameEn ?? '',
    aliases: [formula.aliases.join(' '), initials].join(' '),
    tags: formula.tags.join(' '),
    latex: formula.latex,
    description: formula.description,
    subjectName: subject?.name ?? '',
    subjectNameEn: subject?.nameEn ?? '',
    categoryName: category?.name ?? '',
    categoryNameEn: category?.nameEn ?? '',
    stageName: stage?.name ?? '',
    stageNameEn: stage?.nameEn ?? '',
    pinyin: `${py} ${initials}`,
    initials,
  };
}

export function createSearchIndex(formulas: Formula[], taxonomy: Taxonomy): MiniSearch<SearchDoc> {
  const index = new MiniSearch<SearchDoc>(INDEX_OPTIONS);
  index.addAll(formulas.map((f) => buildSearchDoc(f, taxonomy)));
  return index;
}

export function parseSearchIndex(json: string): MiniSearch<SearchDoc> {
  return MiniSearch.loadJSON<SearchDoc>(json, INDEX_OPTIONS);
}
