import katex from 'katex';
import 'katex/contrib/mhchem';

export const KATEX_OPTIONS = {
  throwOnError: true,
  strict: 'error' as const,
  trust: false,
  output: 'htmlAndMathml' as const,
};

export function renderLatexToHtml(latex: string, displayMode: boolean): string {
  return katex.renderToString(latex, { ...KATEX_OPTIONS, displayMode });
}
