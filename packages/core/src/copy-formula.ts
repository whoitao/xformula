import type { Formula } from '@xformula/formulas';
import { copyHtml, copyImage, copyText, resolveCopyEnv, type CopyEnv } from './clipboard';
import { isRichCopyFormat, resolveCopy, type CopyFormat, type ResolvedCopy } from './copy-format';
import { rasterizeSvg, renderFormulaSvg } from './formula-image';
import { renderFormulaMathml } from './render';

export interface CopyOutcome {
  ok: boolean;
  kind: 'text' | 'html' | 'image';
  resolved: ResolvedCopy;
  text?: string;
}

export async function copyFormula(
  formula: Pick<Formula, 'latex' | 'displayMode'>,
  format: CopyFormat,
  env: CopyEnv = resolveCopyEnv()
): Promise<CopyOutcome> {
  const resolved = resolveCopy(formula, format);
  if (!isRichCopyFormat(format)) {
    const ok = await copyText(resolved.text, env);
    return { ok, kind: 'text', resolved, text: resolved.text };
  }

  try {
    if (format === 'mathml') {
      const html = renderFormulaMathml(formula.latex, formula.displayMode);
      const ok = await copyHtml(html, resolved.text, env);
      return { ok, kind: 'html', resolved };
    }

    const svg = await renderFormulaSvg(formula.latex, formula.displayMode);
    if (format === 'svg' && !env.desktopCopyImage) {
      const blob = new Blob([svg.svg], { type: 'image/svg+xml' });
      const ok = await copyImage(
        { blob, mime: 'image/svg+xml', rgbaBase64: '', width: svg.width, height: svg.height },
        resolved.text,
        env
      );
      if (ok) return { ok, kind: 'image', resolved };
      const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.svg)}`;
      const html = `<img src="${src}" width="${svg.width}" height="${svg.height}" alt="" />`;
      const htmlOk = await copyHtml(html, resolved.text, env);
      return { ok: htmlOk, kind: htmlOk ? 'html' : 'image', resolved };
    }

    const png = await rasterizeSvg(svg.svg, svg.width, svg.height);
    const ok = await copyImage(
      {
        blob: png.blob,
        pngBlob: png.blob,
        mime: 'image/png',
        rgbaBase64: png.rgbaBase64,
        width: png.width,
        height: png.height,
      },
      resolved.text,
      env
    );
    return { ok, kind: 'image', resolved };
  } catch {
    return { ok: false, kind: format === 'mathml' ? 'html' : 'image', resolved };
  }
}
