import { describe, expect, it } from 'vitest';
import { getFormulaById, getRelatedFormulas, listFormulas } from './index';

describe('related formulas', () => {
  it('returns up to six same-subject recommendations without duplicates', () => {
    for (const formula of listFormulas()) {
      const related = getRelatedFormulas(formula);
      expect(related.length).toBeLessThanOrEqual(6);
      expect(related.every((item) => item.id !== formula.id && item.subject === formula.subject)).toBe(true);
      expect(new Set(related.map((item) => item.id)).size).toBe(related.length);
    }
  });

  it('prioritizes same category and stage with deterministic order', () => {
    const formula = getFormulaById('math-0039');
    expect(formula).toBeDefined();
    const related = getRelatedFormulas(formula!);
    expect(related.length).toBeGreaterThan(0);
    expect(related[0]).toMatchObject({ category: formula!.category, stage: formula!.stage });
    expect(related.map((item) => item.id)).toEqual(getRelatedFormulas(formula!).map((item) => item.id));

    const limited = getRelatedFormulas(formula!, 2);
    expect(limited).toHaveLength(2);
    expect(getRelatedFormulas(formula!, 0)).toEqual([]);
  });
});
