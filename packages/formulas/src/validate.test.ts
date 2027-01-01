import { describe, expect, it } from 'vitest';
import { loadRawFormulaEntries, loadTaxonomy, validateContent, type RawFormulaEntry } from './validate-core';

describe('content validation', () => {
  it('validates all sample formulas without errors', () => {
    const { formulas, errors } = validateContent(loadRawFormulaEntries(), loadTaxonomy());
    expect(errors).toEqual([]);
    expect(formulas.length).toBeGreaterThanOrEqual(500);
    const published = formulas.filter((f) => f.status === 'published');
    expect(published.length).toBeGreaterThanOrEqual(500);
    expect(new Set(formulas.map((f) => f.id)).size).toBe(formulas.length);
    expect(new Set(formulas.map((f) => f.subject))).toEqual(
      new Set(['math', 'physics', 'chemistry', 'biology'])
    );
    expect(new Set(formulas.map((f) => f.stage))).toEqual(new Set(['primary', 'secondary', 'university']));
  });

  it('reports missing stage, unknown category, duplicate id and bad latex', () => {
    const taxonomy = loadTaxonomy();
    const base = {
      id: 'math-9999',
      name: '测试公式',
      aliases: ['test'],
      subject: 'math',
      stage: 'secondary',
      category: 'algebra',
      tags: ['测试'],
      latex: 'x + 1',
      displayMode: 'inline',
      description: '测试',
      status: 'published',
      createdAt: '2027-01-01',
      updatedAt: '2027-01-01',
    };
    const entries: RawFormulaEntry[] = [
      { file: 'test/a.json', index: 0, data: base },
      { file: 'test/a.json', index: 1, data: base },
      { file: 'test/a.json', index: 2, data: { ...base, id: 'math-9998', stage: undefined } },
      { file: 'test/a.json', index: 3, data: { ...base, id: 'math-9997', category: 'nope' } },
      { file: 'test/a.json', index: 4, data: { ...base, id: 'math-9996', latex: '\\frac{' } },
      { file: 'test/a.json', index: 5, data: { ...base, id: 'math-9995', latex: '$x$' } },
    ];
    const { errors } = validateContent(entries, taxonomy);
    const joined = errors.join('\n');
    expect(joined).toContain('重复');
    expect(joined).toContain('stage');
    expect(joined).toContain('不在 taxonomy 中');
    expect(joined).toContain('KaTeX 渲染失败');
    expect(joined).toContain('不能包含 $');
  });
});
