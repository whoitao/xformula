import katex from 'katex';
import 'katex/contrib/mhchem';

export const KATEX_OPTIONS = {
  throwOnError: false,
  strict: 'error' as const,
  trust: false,
  output: 'htmlAndMathml' as const,
};

export function renderFormulaHtml(latex: string, displayMode: boolean | 'inline' | 'block'): string {
  const display = displayMode === true || displayMode === 'block';
  return katex.renderToString(latex, { ...KATEX_OPTIONS, displayMode: display });
}

export function renderFormulaMathml(latex: string, displayMode: boolean | 'inline' | 'block'): string {
  const display = displayMode === true || displayMode === 'block';
  const rendered = katex.renderToString(latex, {
    ...KATEX_OPTIONS,
    displayMode: display,
    output: 'mathml',
  });
  const start = rendered.indexOf('<math');
  const end = rendered.lastIndexOf('</math>');
  return start >= 0 && end > start ? rendered.slice(start, end + '</math>'.length) : rendered;
}
