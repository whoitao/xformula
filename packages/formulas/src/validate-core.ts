import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FormulaSchema, TaxonomySchema, type Formula, type Subject, type Taxonomy } from './schema';
import { renderLatexToHtml } from './katex-options';

export const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data');
export const TAXONOMY_PATH = path.join(DATA_DIR, 'taxonomy.json');

export function loadTaxonomy(): Taxonomy {
  return TaxonomySchema.parse(JSON.parse(fs.readFileSync(TAXONOMY_PATH, 'utf8')));
}

export interface RawFormulaEntry {
  file: string;
  index: number;
  data: unknown;
}

export function loadRawFormulaEntries(dataDir = DATA_DIR): RawFormulaEntry[] {
  const entries: RawFormulaEntry[] = [];
  for (const subject of fs.readdirSync(dataDir, { withFileTypes: true })) {
    if (!subject.isDirectory()) continue;
    const dir = path.join(dataDir, subject.name);
    for (const file of fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort()) {
      const full = path.join(dir, file);
      const raw = JSON.parse(fs.readFileSync(full, 'utf8')) as unknown;
      if (!Array.isArray(raw)) throw new Error(`${subject.name}/${file}: 顶层必须是数组`);
      raw.forEach((data, index) => entries.push({ file: `${subject.name}/${file}`, index, data }));
    }
  }
  return entries;
}

export interface ValidationResult {
  formulas: Formula[];
  errors: string[];
}

export function validateContent(
  entries: RawFormulaEntry[] = loadRawFormulaEntries(),
  taxonomy: Taxonomy = loadTaxonomy()
): ValidationResult {
  const errors: string[] = [];
  const formulas: Formula[] = [];
  const seen = new Map<string, string>();

  for (const entry of entries) {
    const where = `${entry.file}[${entry.index}]`;
    const parsed = FormulaSchema.safeParse(entry.data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${where} ${issue.path.join('.') || '(root)'}: ${issue.message}`);
      }
      continue;
    }
    const f = parsed.data;
    const category = taxonomy.categories.find((c) => c.subject === f.subject && c.slug === f.category);
    if (!category) errors.push(`${where} ${f.id}: 分类 ${f.subject}/${f.category} 不在 taxonomy 中`);
    const expectedPrefix = `${f.subject}-`;
    if (!f.id.startsWith(expectedPrefix)) {
      errors.push(`${where} ${f.id}: id 必须以 ${expectedPrefix} 开头`);
    }
    const prev = seen.get(f.id);
    if (prev) errors.push(`${where} ${f.id}: 与 ${prev} 重复`);
    seen.set(f.id, where);

    if (f.latex.includes('\\ce{') && !f.katexExtensions?.includes('mhchem')) {
      errors.push(`${where} ${f.id}: 使用 \\ce{} 时必须声明 katexExtensions: ['mhchem']`);
    }
    try {
      renderLatexToHtml(f.latex, f.displayMode === 'block');
    } catch (err) {
      errors.push(`${where} ${f.id}: KaTeX 渲染失败: ${(err as Error).message}`);
    }
    formulas.push(f);
  }

  const subjectOrder = new Map(taxonomy.subjects.map((s) => [s.slug, s.order]));
  const categoryOrder = new Map(taxonomy.categories.map((c) => [`${c.subject}/${c.slug}`, c.order]));
  formulas.sort((a, b) => {
    const s = (subjectOrder.get(a.subject) ?? 99) - (subjectOrder.get(b.subject) ?? 99);
    if (s !== 0) return s;
    const c =
      (categoryOrder.get(`${a.subject}/${a.category}`) ?? 99) -
      (categoryOrder.get(`${b.subject}/${b.category}`) ?? 99);
    if (c !== 0) return c;
    const o = (a.order ?? 999) - (b.order ?? 999);
    if (o !== 0) return o;
    return a.id.localeCompare(b.id);
  });

  return { formulas, errors };
}

export function countBy<T extends string>(items: T[]): Record<T, number> {
  return items.reduce(
    (acc, key) => {
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    },
    {} as Record<T, number>
  );
}

export function buildMeta(formulas: Formula[], searchIndexBytes: number) {
  return {
    contentVersion: JSON.stringify(formulas),
    total: formulas.length,
    bySubject: countBy(formulas.map((f) => f.subject)) as Record<Subject, number>,
    byStage: countBy(formulas.map((f) => f.stage)),
    searchIndexBytes,
  };
}
