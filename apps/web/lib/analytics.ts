import { createAnalytics, type Analytics } from '@xformula/core';
import type { Formula } from '@xformula/formulas';

type FormulaIdentity = Pick<Formula, 'id' | 'subject' | 'stage' | 'category'>;

interface CopyTracking {
  format: string;
  mode: 'inline' | 'block';
  kind: 'text' | 'html' | 'image';
  surface: string;
  lang: string;
}

let client: Analytics | null = null;

function getAnalytics(): Analytics {
  if (!client) {
    client = createAnalytics({ endpoint: process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT });
  }
  return client;
}

export function trackCopy(formula: FormulaIdentity, info: CopyTracking): void {
  getAnalytics().track({
    type: 'copy',
    formulaId: formula.id,
    subject: formula.subject,
    stage: formula.stage,
    category: formula.category,
    format: info.format,
    mode: info.mode,
    kind: info.kind,
    surface: info.surface,
    lang: info.lang,
  });
}

const seenNoResult = new Set<string>();
const MAX_NO_RESULT_KEYS = 500;

export function trackNoResultSearch(query: string, lang: string): void {
  const cleaned = query.replace(/\s+/g, ' ').trim().slice(0, 64);
  if (!cleaned) return;
  const key = `${lang}:${cleaned.toLowerCase()}`;
  if (seenNoResult.has(key)) return;
  if (seenNoResult.size < MAX_NO_RESULT_KEYS) seenNoResult.add(key);
  getAnalytics().track({ type: 'search_no_result', query: cleaned, lang });
}
