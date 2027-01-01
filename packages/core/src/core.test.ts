import { describe, expect, it, vi } from 'vitest';
import {
  copyFormula,
  copyHtml,
  copyImage,
  copyText,
  createAnalytics,
  createFormulaSearch,
  isRichCopyFormat,
  resolveCopy,
  COPY_FORMATS,
} from './index';
import { getContentMeta, getSearchIndexJson, listFormulas } from '@xformula/formulas';
import {
  readCopyFormatPreference,
  readLangPreference,
  readThemePreference,
  writeCopyFormatPreference,
  writeLangPreference,
  writeThemePreference,
} from './preferences';
import { renderFormulaHtml } from './render';
import { STORAGE_KEYS, type StorageLike } from './storage';
import {
  LIBRARY_LIMIT,
  clearFavorites,
  clearRecent,
  readFavorites,
  readRecent,
  recordRecent,
  toggleFavorite,
} from './library';

function memoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

describe('copy formats', () => {
  const block = { latex: 'pV = nRT', displayMode: 'block' as const };
  const inline = { latex: 'S = \\pi r^2', displayMode: 'inline' as const };

  it('adaptive picks delimiters from displayMode', () => {
    expect(resolveCopy(block, 'adaptive')).toEqual({ mode: 'block', text: '$$\npV = nRT\n$$' });
    expect(resolveCopy(inline, 'adaptive')).toEqual({ mode: 'inline', text: '$S = \\pi r^2$' });
  });

  it('supports every copy format', () => {
    expect(COPY_FORMATS).toEqual([
      'adaptive',
      'original',
      'inline-dollar',
      'block-dollars',
      'inline-paren',
      'block-brackets',
      'mathml',
      'svg',
      'png',
    ]);
    expect(resolveCopy(block, 'original')).toEqual({ mode: 'block', text: 'pV = nRT' });
    expect(resolveCopy(block, 'inline-dollar')).toEqual({ mode: 'inline', text: '$pV = nRT$' });
    expect(resolveCopy(block, 'block-dollars')).toEqual({ mode: 'block', text: '$$\npV = nRT\n$$' });
    expect(resolveCopy(block, 'inline-paren')).toEqual({ mode: 'inline', text: '\\(pV = nRT\\)' });
    expect(resolveCopy(block, 'block-brackets')).toEqual({ mode: 'block', text: '\\[\npV = nRT\n\\]' });
    expect(resolveCopy(block, 'mathml')).toEqual({ mode: 'block', text: '$$\npV = nRT\n$$', rich: 'mathml' });
    expect(resolveCopy(inline, 'png')).toEqual({ mode: 'inline', text: '$S = \\pi r^2$', rich: 'png' });
    expect(isRichCopyFormat('svg')).toBe(true);
    expect(isRichCopyFormat('adaptive')).toBe(false);
  });
});

describe('local storage preferences', () => {
  it('uses versioned keys and falls back safely', () => {
    const storage = memoryStorage();
    expect(STORAGE_KEYS.theme).toBe('xf:v1:theme');
    expect(readThemePreference(storage)).toBe('light');
    expect(readLangPreference(storage)).toBe('zh');
    expect(readCopyFormatPreference(storage)).toBe('adaptive');

    writeThemePreference('dark', storage);
    writeLangPreference('en', storage);
    writeCopyFormatPreference('block-dollars', storage);
    expect(storage.getItem(STORAGE_KEYS.theme)).toBe('dark');
    expect(storage.getItem(STORAGE_KEYS.lang)).toBe('en');
    expect(readThemePreference(storage)).toBe('dark');
    expect(readLangPreference(storage)).toBe('en');
    expect(readCopyFormatPreference(storage)).toBe('block-dollars');

    storage.setItem(STORAGE_KEYS.copyFormat, 'garbage');
    expect(readCopyFormatPreference(storage)).toBe('adaptive');
  });
});

describe('favorites and recent usage', () => {
  it('toggles favorites, dedupes recent and caps at 200', () => {
    const storage = memoryStorage();
    expect(readFavorites(storage)).toEqual([]);
    expect(toggleFavorite('a', storage)).toEqual(['a']);
    expect(toggleFavorite('b', storage)).toEqual(['b', 'a']);
    expect(toggleFavorite('a', storage)).toEqual(['b']);

    expect(recordRecent('a', storage)).toEqual(['a']);
    expect(recordRecent('b', storage)).toEqual(['b', 'a']);
    expect(recordRecent('a', storage)).toEqual(['a', 'b']);

    const many = Array.from({ length: LIBRARY_LIMIT + 5 }, (_, i) => `id-${i}`);
    for (const id of many) toggleFavorite(id, storage);
    expect(readFavorites(storage)).toHaveLength(LIBRARY_LIMIT);
    expect(readFavorites(storage)[0]).toBe(`id-${LIBRARY_LIMIT + 4}`);
    for (const id of many) recordRecent(id, storage);
    expect(readRecent(storage)).toHaveLength(LIBRARY_LIMIT);
    expect(readRecent(storage)[0]).toBe(`id-${LIBRARY_LIMIT + 4}`);

    clearFavorites(storage);
    clearRecent(storage);
    expect(readFavorites(storage)).toEqual([]);
    expect(readRecent(storage)).toEqual([]);
  });

  it('handles corrupted storage safely', () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEYS.favorites, 'not-json');
    storage.setItem(STORAGE_KEYS.recent, '{"a":1}');
    expect(readFavorites(storage)).toEqual([]);
    expect(readRecent(storage)).toEqual([]);
  });
});

describe('formula search', () => {
  const search = createFormulaSearch(getSearchIndexJson());

  it('builds an index from generated content', () => {
    const meta = getContentMeta();
    expect(meta.total).toBeGreaterThanOrEqual(500);
    expect(meta.searchIndexBytes).toBeGreaterThan(0);
  });

  it('finds formulas by Chinese name, English name, pinyin initials, stage and subject', () => {
    expect(search.search('勾股')).toContain('math-0039');
    expect(search.search('Pythagorean')).toContain('math-0039');
    expect(search.search('ggdl')).toContain('math-0039');
    expect(search.search('理想气体状态方程')).toContain('physics-0047');
    expect(search.search('frac').length).toBeGreaterThan(0);

    const meta = getContentMeta();
    const primary = search.search('小学');
    expect(primary).toHaveLength(meta.byStage.primary);
    expect(primary).toContain('math-0037');

    const chemistry = search.search('化学');
    const chemistryIds = listFormulas()
      .filter((f) => f.subject === 'chemistry')
      .map((f) => f.id);
    expect(chemistryIds).toHaveLength(meta.bySubject.chemistry);
    expect(chemistry).toEqual(expect.arrayContaining(chemistryIds));
    expect(chemistry).toContain('chemistry-0001');
  });

  it('returns nothing for a blank query', () => {
    expect(search.search('   ')).toEqual([]);
  });
});

describe('latex rendering', () => {
  it('renders block formulas and mhchem reactions', () => {
    const html = renderFormulaHtml('pV = nRT', true);
    expect(html).toContain('katex-display');
    const reaction = renderFormulaHtml('\\ce{2H2 + O2 -> 2H2O}', true);
    expect(reaction).toContain('katex');
  });
});

describe('clipboard', () => {
  it('prefers the desktop native command', async () => {
    const tauriInvoke = vi.fn().mockResolvedValue(undefined);
    const clipboardWrite = vi.fn().mockResolvedValue(undefined);
    const ok = await copyText('x', { tauriInvoke, clipboardWrite });
    expect(ok).toBe(true);
    expect(tauriInvoke).toHaveBeenCalledWith('copy_text', { text: 'x' });
    expect(clipboardWrite).not.toHaveBeenCalled();
  });

  it('falls back to navigator clipboard then legacy copy', async () => {
    const clipboardWrite = vi.fn().mockRejectedValue(new Error('denied'));
    const legacyCopy = vi.fn().mockReturnValue(true);
    const ok = await copyText('y', { clipboardWrite, legacyCopy });
    expect(ok).toBe(true);
    expect(legacyCopy).toHaveBeenCalledWith('y');

    expect(await copyText('z', {})).toBe(false);
  });

  it('writes rich html and image through the preferred channel', async () => {
    const desktopCopyHtml = vi.fn().mockResolvedValue(undefined);
    expect(await copyHtml('<math></math>', '$x$', { desktopCopyHtml })).toBe(true);
    expect(desktopCopyHtml).toHaveBeenCalledWith('<math></math>', '$x$');

    const clipboardWriteHtml = vi.fn().mockResolvedValue(undefined);
    expect(await copyHtml('<b>x</b>', 'x', { clipboardWriteHtml })).toBe(true);
    expect(clipboardWriteHtml).toHaveBeenCalledWith('<b>x</b>', 'x');

    const desktopCopyImage = vi.fn().mockResolvedValue(undefined);
    const image = {
      blob: {} as Blob,
      mime: 'image/png',
      rgbaBase64: 'AAAA',
      width: 2,
      height: 2,
    };
    expect(await copyImage(image, 'x', { desktopCopyImage })).toBe(true);
    expect(desktopCopyImage).toHaveBeenCalledWith('AAAA', 2, 2);
    expect(await copyImage(image, 'x', {})).toBe(false);
  });
});

describe('rich formula copy', () => {
  const formula = { latex: 'E = mc^2', displayMode: 'inline' as const };

  it('copies text formats through the clipboard', async () => {
    const clipboardWrite = vi.fn().mockResolvedValue(undefined);
    const outcome = await copyFormula(formula, 'block-dollars', { clipboardWrite });
    expect(outcome).toMatchObject({
      ok: true,
      kind: 'text',
      resolved: { mode: 'block', text: '$$\nE = mc^2\n$$' },
      text: '$$\nE = mc^2\n$$',
    });
    expect(clipboardWrite).toHaveBeenCalledWith('$$\nE = mc^2\n$$');
  });

  it('copies MathML as html with a plain-text fallback', async () => {
    const desktopCopyHtml = vi.fn().mockResolvedValue(undefined);
    const outcome = await copyFormula(formula, 'mathml', { desktopCopyHtml });
    expect(outcome.ok).toBe(true);
    expect(outcome.kind).toBe('html');
    const [html, text] = desktopCopyHtml.mock.calls[0] as [string, string];
    expect(html.startsWith('<math')).toBe(true);
    expect(html).toContain('</math>');
    expect(text).toBe('$E = mc^2$');
  });

  it('reports failure without throwing when image rendering is unavailable', async () => {
    const outcome = await copyFormula(formula, 'svg', {});
    expect(outcome).toMatchObject({ ok: false, kind: 'image' });
  });
});

describe('analytics', () => {
  const copyEvent = {
    type: 'copy' as const,
    formulaId: 'math-0039',
    subject: 'math',
    stage: 'secondary',
    category: 'geometry',
    format: 'mathml',
    mode: 'inline' as const,
    kind: 'html' as const,
    surface: 'detail',
    lang: 'zh',
  };

  it('is a no-op without an endpoint', async () => {
    const transport = vi.fn();
    const analytics = createAnalytics({ transport });
    expect(analytics.enabled).toBe(false);
    analytics.track(copyEvent);
    expect(await analytics.flush()).toBe(true);
    expect(transport).not.toHaveBeenCalled();
  });

  it('batches events and posts anonymous json', async () => {
    const transport = vi.fn().mockResolvedValue(true);
    const analytics = createAnalytics({
      endpoint: '/api/events',
      transport,
      batchSize: 3,
      flushIntervalMs: 0,
    });
    expect(analytics.enabled).toBe(true);
    analytics.track(copyEvent);
    analytics.track({ type: 'search_no_result', query: '不存在的公式', lang: 'zh' });
    expect(transport).not.toHaveBeenCalled();
    analytics.track({ type: 'search_no_result', query: 'another', lang: 'en' });
    await Promise.resolve();
    await Promise.resolve();
    expect(transport).toHaveBeenCalledTimes(1);
    const [endpoint, body] = transport.mock.calls[0] as [string, string];
    expect(endpoint).toBe('/api/events');
    const parsed = JSON.parse(body) as { events: unknown[] };
    expect(parsed.events).toHaveLength(3);
    expect(parsed.events[0]).toEqual(copyEvent);
  });

  it('flushes remaining events and reports transport failures', async () => {
    const transport = vi.fn().mockResolvedValue(false);
    const analytics = createAnalytics({
      endpoint: '/api/events',
      transport,
      batchSize: 10,
      flushIntervalMs: 0,
    });
    analytics.track(copyEvent);
    expect(await analytics.flush()).toBe(false);
    expect(await analytics.flush()).toBe(true);
    expect(transport).toHaveBeenCalledTimes(1);
  });
});
