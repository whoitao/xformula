import { QUERY_OPTIONS, parseSearchIndex } from '@xformula/formulas';

export interface FormulaSearch {
  search(query: string): string[];
}

export function createFormulaSearch(indexJson: string): FormulaSearch {
  const index = parseSearchIndex(indexJson);
  return {
    search(query: string): string[] {
      const q = query.trim();
      if (!q) return [];
      const results = index.search(q, QUERY_OPTIONS);
      return results.map((r) => String(r.id));
    },
  };
}
