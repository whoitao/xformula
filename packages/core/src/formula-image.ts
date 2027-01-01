import { renderFormulaHtml } from './render';

export interface RenderedSvg {
  svg: string;
  width: number;
  height: number;
}

export interface RenderedImage {
  blob: Blob;
  rgbaBase64: string;
  width: number;
  height: number;
}

const fontCache = new Map<string, string>();

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function fetchFontDataUrl(url: string, baseUrl: string): Promise<{ dataUrl: string; format: string }> {
  const absolute = new URL(url, baseUrl).href;
  const cached = fontCache.get(absolute);
  if (cached) return { dataUrl: cached, format: fontFormat(absolute) };
  const response = await fetch(absolute);
  if (!response.ok) throw new Error(`font ${response.status}`);
  const dataUrl = `data:${fontMime(absolute)};base64,${toBase64(await response.arrayBuffer())}`;
  fontCache.set(absolute, dataUrl);
  return { dataUrl, format: fontFormat(absolute) };
}

function fontFormat(url: string): string {
  if (url.includes('.woff2')) return 'woff2';
  if (url.includes('.woff')) return 'woff';
  return 'truetype';
}

function fontMime(url: string): string {
  if (url.includes('.woff2')) return 'font/woff2';
  if (url.includes('.woff')) return 'font/woff';
  return 'font/ttf';
}

function pickFontUrl(src: string): string | null {
  const urls = Array.from(src.matchAll(/url\((['"]?)([^'")]+)\1\)/g))
    .map((match) => match[2])
    .filter((url): url is string => Boolean(url));
  return urls.find((url) => url.includes('.woff2')) ?? urls[0] ?? null;
}

async function collectKatexCss(families: Set<string>): Promise<string> {
  const rules: string[] = [];
  const fontFaces: Array<{ rule: CSSFontFaceRule; baseUrl: string }> = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let sheetRules: CSSRuleList;
    try {
      sheetRules = sheet.cssRules;
    } catch {
      continue;
    }
    const baseUrl = sheet.href || document.baseURI;
    for (const rule of Array.from(sheetRules)) {
      if (rule instanceof CSSFontFaceRule) {
        const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
        if (families.has(family)) fontFaces.push({ rule, baseUrl });
      } else if (rule instanceof CSSStyleRule) {
        const selector = rule.selectorText;
        if (selector && selector.split(',').every((part) => part.trim().startsWith('.katex'))) {
          rules.push(rule.cssText);
        }
      }
    }
  }

  const faceCss: string[] = [];
  for (const { rule, baseUrl } of fontFaces) {
    const url = pickFontUrl(rule.style.getPropertyValue('src'));
    if (!url) continue;
    try {
      const { dataUrl, format } = await fetchFontDataUrl(url, baseUrl);
      const familiesCss = rule.style.getPropertyValue('font-family');
      const style = rule.style.getPropertyValue('font-style') || 'normal';
      const weight = rule.style.getPropertyValue('font-weight') || 'normal';
      const display = rule.style.getPropertyValue('font-display') || 'block';
      faceCss.push(
        `@font-face{font-family:${familiesCss};font-style:${style};font-weight:${weight};font-display:${display};src:url("${dataUrl}") format("${format}")}`
      );
    } catch {
      // skip faces that cannot be embedded
    }
  }

  return `${faceCss.join('\n')}\n${rules.join('\n')}\n.katex-display{margin:0;}`;
}

export async function renderFormulaSvg(
  latex: string,
  displayMode: boolean | 'inline' | 'block',
  padding = 12
): Promise<RenderedSvg> {
  const display = displayMode === true || displayMode === 'block';
  const html = renderFormulaHtml(latex, display);
  const host = document.createElement('div');
  host.style.cssText = `position:fixed;left:-10000px;top:-10000px;visibility:hidden;display:inline-flex;align-items:center;justify-content:center;padding:${padding}px;background:transparent;line-height:normal;`;
  host.innerHTML = html;
  document.body.appendChild(host);

  try {
    if (document.fonts?.ready) await document.fonts.ready;

    const families = new Set<string>();
    const nodes = [host, ...Array.from(host.querySelectorAll('*'))];
    for (const node of nodes) {
      if (!node.textContent) continue;
      const family = getComputedStyle(node).fontFamily;
      for (const token of family.split(',')) {
        const clean = token.replace(/["']/g, '').trim();
        if (clean.startsWith('KaTeX_')) families.add(clean);
      }
    }

    const css = await collectKatexCss(families);
    const rect = host.getBoundingClientRect();
    const width = Math.max(1, Math.ceil(rect.width || host.offsetWidth));
    const height = Math.max(1, Math.ceil(rect.height || host.offsetHeight));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><foreignObject x="0" y="0" width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;background:transparent;"><style>${css.replace(/</g, '\\3c ')}</style>${host.innerHTML}</div></foreignObject></svg>`;
    return { svg, width, height };
  } finally {
    host.remove();
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function rasterizeSvg(
  svg: string,
  width: number,
  height: number,
  maxScale = 2
): Promise<RenderedImage> {
  const maxDim = Math.max(width, height);
  const scale = Math.max(1, Math.min(maxScale, 4096 / maxDim, Math.sqrt(4_000_000 / (width * height))));
  const outWidth = Math.max(1, Math.round(width * scale));
  const outHeight = Math.max(1, Math.round(height * scale));

  // Chromium taints canvases drawn from blob-URL SVGs containing foreignObject; data URLs stay origin-clean.
  const dataUrl = `data:image/svg+xml;base64,${bytesToBase64(new TextEncoder().encode(svg))}`;
  const image = new Image();
  image.decoding = 'async';
  image.src = dataUrl;
  await image.decode();

  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('canvas 2d unavailable');
  ctx.drawImage(image, 0, 0, outWidth, outHeight);
  const imageData = ctx.getImageData(0, 0, outWidth, outHeight);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('png encode failed'))),
      'image/png'
    );
  });
  return {
    blob,
    rgbaBase64: bytesToBase64(new Uint8Array(imageData.data.buffer)),
    width: outWidth,
    height: outHeight,
  };
}
