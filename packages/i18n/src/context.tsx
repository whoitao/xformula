'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readLangPreference, writeLangPreference } from '@xformula/core';
import {
  DICTIONARIES,
  localeOf,
  translate,
  type Lang,
  type Locale,
  type TranslationKey,
} from './dictionaries';

interface I18nContextValue {
  lang: Lang;
  locale: Locale;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function applyDocumentLang(lang: Lang) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
  root.setAttribute('data-lang', lang);
  root.classList.remove('xf-lang-pending');
}

interface I18nProviderProps {
  children: ReactNode;
  /** 路由锁定的语言（如 /en 静态路由）；缺省时读取本地偏好。 */
  initialLang?: Lang;
  /** 返回 true 表示调用方已自行处理切换（例如跳转到 /en 静态路由），Provider 不再本地切换。 */
  onSwitchLang?: (next: Lang) => boolean;
}

export function I18nProvider({ children, initialLang, onSwitchLang }: I18nProviderProps) {
  const [lang, setLangState] = useState<Lang>(initialLang ?? 'zh');

  useEffect(() => {
    if (initialLang) {
      setLangState(initialLang);
      applyDocumentLang(initialLang);
      return;
    }
    const stored = readLangPreference();
    setLangState(stored);
    applyDocumentLang(stored);
    const onStorage = (event: StorageEvent) => {
      if (!event.key || !event.key.endsWith(':lang')) return;
      const next = readLangPreference();
      setLangState(next);
      applyDocumentLang(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [initialLang]);

  const setLang = useCallback(
    (next: Lang) => {
      writeLangPreference(next);
      if (onSwitchLang?.(next)) return;
      applyDocumentLang(next);
      setLangState(next);
    },
    [onSwitchLang]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      locale: localeOf(lang),
      t: (key, vars) => translate(lang, key, vars),
      setLang,
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

export function getDictionary(locale: Locale) {
  return DICTIONARIES[locale];
}
