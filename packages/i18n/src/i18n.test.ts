import { describe, expect, it } from 'vitest';
import { DICTIONARIES, translate, validateDictionaries } from './dictionaries';

describe('i18n dictionaries', () => {
  it('zh-CN and en-US keys match with no empty values', () => {
    for (const [locale, dict] of Object.entries(DICTIONARIES)) {
      if (locale === 'zh-CN') continue;
      expect(validateDictionaries(DICTIONARIES['zh-CN'], dict)).toEqual([]);
    }
  });

  it('fails when a key is missing or extra', () => {
    const base = { a: '甲', b: '乙' };
    expect(validateDictionaries(base, { a: 'A' })).toContain('缺少翻译 key: b');
    expect(validateDictionaries(base, { a: 'A', b: 'B', c: 'C' })).toContain('多余翻译 key: c');
  });

  it('fails on empty values and placeholder mismatch', () => {
    expect(validateDictionaries({ a: '甲' }, { a: '  ' })).toContain('翻译为空: a');
    expect(validateDictionaries({ a: '共 {count} 条' }, { a: 'Total' })[0]).toContain('占位符不一致');
  });

  it('interpolates variables', () => {
    expect(translate('zh', 'toast.copied', { name: '加法交换律' })).toBe('已复制 加法交换律');
    expect(translate('en', 'toast.copied', { name: 'Ideal Gas Law' })).toBe('Copied Ideal Gas Law');
  });
});
