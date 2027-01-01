import type { Formula } from '@xformula/formulas';

export const TEXT_COPY_FORMATS = [
  'adaptive',
  'original',
  'inline-dollar',
  'block-dollars',
  'inline-paren',
  'block-brackets',
] as const;

export const RICH_COPY_FORMATS = ['mathml', 'svg', 'png'] as const;

export const COPY_FORMATS = [...TEXT_COPY_FORMATS, ...RICH_COPY_FORMATS] as const;

export type CopyFormat = (typeof COPY_FORMATS)[number];
export type RichCopyFormat = (typeof RICH_COPY_FORMATS)[number];

export function isRichCopyFormat(value: CopyFormat): value is RichCopyFormat {
  return (RICH_COPY_FORMATS as readonly string[]).includes(value);
}

export function isCopyFormat(value: unknown): value is CopyFormat {
  return typeof value === 'string' && (COPY_FORMATS as readonly string[]).includes(value);
}

export interface ResolvedCopy {
  mode: 'inline' | 'block';
  text: string;
  rich?: RichCopyFormat;
}

export function resolveCopy(
  formula: Pick<Formula, 'latex' | 'displayMode'>,
  format: CopyFormat
): ResolvedCopy {
  const { latex } = formula;
  const block = formula.displayMode === 'block';
  if (isRichCopyFormat(format)) {
    const base = resolveCopy(formula, 'adaptive');
    return { ...base, rich: format };
  }
  switch (format) {
    case 'original':
      return { mode: block ? 'block' : 'inline', text: latex };
    case 'inline-dollar':
      return { mode: 'inline', text: `$${latex}$` };
    case 'block-dollars':
      return { mode: 'block', text: `$$\n${latex}\n$$` };
    case 'inline-paren':
      return { mode: 'inline', text: `\\(${latex}\\)` };
    case 'block-brackets':
      return { mode: 'block', text: `\\[\n${latex}\n\\]` };
    case 'adaptive':
    default:
      return block ? { mode: 'block', text: `$$\n${latex}\n$$` } : { mode: 'inline', text: `$${latex}$` };
  }
}

export function formatForDisplay(format: CopyFormat): string {
  switch (format) {
    case 'mathml':
      return 'MathML';
    case 'svg':
      return 'SVG';
    case 'png':
      return 'PNG';
    case 'original':
      return 'LaTeX';
    case 'inline-dollar':
      return '$…$';
    case 'block-dollars':
      return '$$…$$';
    case 'inline-paren':
      return '\\(…\\)';
    case 'block-brackets':
      return '\\[…\\]';
    case 'adaptive':
    default:
      return 'auto';
  }
}
