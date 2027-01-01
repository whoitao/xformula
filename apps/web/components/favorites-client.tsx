'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { listFormulas, type Formula } from '@xformula/formulas';
import {
  clearFavorites,
  clearRecent,
  copyFormula,
  readCopyFormatPreference,
  readFavorites,
  readRecent,
  recordRecent,
  toggleFavorite,
  writeCopyFormatPreference,
  type CopyFormat,
} from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import { FormatMenu, Toast, type ToastState, useListKeyboard } from '@xformula/ui';
import { FormulaCard } from './formula-card';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { formulaName, localizedPath } from '@/lib/localize';
import { trackCopy } from '@/lib/analytics';

export function FavoritesClient() {
  const { lang, t } = useI18n();
  const formulas = useMemo(() => listFormulas(), []);
  const byId = useMemo(() => new Map(formulas.map((formula) => [formula.id, formula])), [formulas]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [format, setFormat] = useState<CopyFormat>('adaptive');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFormat(readCopyFormatPreference());
    setFavorites(readFavorites());
    setRecent(readRecent());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 1600);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  const favoriteFormulas = useMemo(
    () => favorites.map((id) => byId.get(id)).filter((item): item is Formula => Boolean(item)),
    [favorites, byId]
  );
  const recentFormulas = useMemo(
    () => recent.map((id) => byId.get(id)).filter((item): item is Formula => Boolean(item)),
    [recent, byId]
  );

  const handleFormatChange = useCallback((next: CopyFormat) => {
    setFormat(next);
    writeCopyFormatPreference(next);
  }, []);

  const handleToggleFavorite = useCallback((formula: Formula) => {
    setFavorites(toggleFavorite(formula.id));
  }, []);

  const handleCopy = useCallback(
    async (formula: Formula) => {
      const outcome = await copyFormula(formula, format);
      const ok = outcome.ok;
      const name = formulaName(formula, lang);
      const modeLabel =
        outcome.resolved.mode === 'block' ? t('detail.displayBlock') : t('detail.displayInline');
      setToast({
        id: Date.now(),
        ok,
        message: ok ? t('toast.copied', { name }) : t('toast.copyFailed'),
        code:
          ok && outcome.kind === 'text' && outcome.text
            ? outcome.text.replace(/\s+/g, ' ').trim().slice(0, 64)
            : undefined,
        meta: ok ? `${t(`format.${format}`)} · ${modeLabel}` : undefined,
      });
      if (ok) {
        setCopiedId(formula.id);
        setRecent(recordRecent(formula.id));
        trackCopy(formula, {
          format,
          mode: outcome.resolved.mode,
          kind: outcome.kind,
          surface: 'favorites',
          lang,
        });
      }
    },
    [format, lang, t]
  );

  const keyboardItems = useMemo(
    () => [...favoriteFormulas, ...recentFormulas],
    [favoriteFormulas, recentFormulas]
  );

  const keyboard = useListKeyboard({
    count: keyboardItems.length,
    onEnter: (index) => {
      const formula = keyboardItems[index];
      if (formula) void handleCopy(formula);
    },
    resetKey: `${favorites.join(',')}|${recent.join(',')}`,
  });

  const renderGrid = (items: Formula[], offset = 0) => (
    <div className="formula-grid">
      {items.map((formula, index) => (
        <FormulaCard
          key={formula.id}
          formula={formula}
          format={format}
          copied={copiedId === formula.id}
          onCopy={handleCopy}
          onFormatChange={handleFormatChange}
          favorite={favorites.includes(formula.id)}
          onToggleFavorite={handleToggleFavorite}
          kbdActive={keyboard.active === offset + index}
        />
      ))}
    </div>
  );

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="site-main">
        <div className="container">
          <div className="favorites-page">
            <div className="page-head">
              <div>
                <h1>{t('favorites.title')}</h1>
                <p>{t('favorites.lead')}</p>
              </div>
              <FormatMenu
                value={format}
                onChange={handleFormatChange}
                triggerClassName="select-like page-format"
                matchTrigger
                ariaLabel={t('sidebar.copyFormat')}
                align="end"
              />
            </div>

            <section className="fav-section" aria-labelledby="favorites-title">
              <div className="section-bar">
                <h2 id="favorites-title">{t('favorites.favoritesTitle')}</h2>
                {ready && favoriteFormulas.length > 0 && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      clearFavorites();
                      setFavorites([]);
                    }}
                  >
                    {t('favorites.clearFavorites')}
                  </button>
                )}
              </div>
              {ready && favoriteFormulas.length > 0 ? (
                renderGrid(favoriteFormulas, 0)
              ) : (
                <div className="empty-state">
                  <h2>{t('favorites.emptyFavorites')}</h2>
                  <p>{t('favorites.emptyFavoritesDesc')}</p>
                  <Link className="btn-secondary-sm" href={localizedPath('/', lang)}>
                    {t('favorites.browse')}
                  </Link>
                </div>
              )}
            </section>

            <section className="fav-section" id="recent" aria-labelledby="recent-title">
              <div className="section-bar">
                <h2 id="recent-title">{t('favorites.recentTitle')}</h2>
                {ready && recentFormulas.length > 0 && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      clearRecent();
                      setRecent([]);
                    }}
                  >
                    {t('favorites.clearRecent')}
                  </button>
                )}
              </div>
              {ready && recentFormulas.length > 0 ? (
                renderGrid(recentFormulas, favoriteFormulas.length)
              ) : (
                <div className="empty-state">
                  <h2>{t('favorites.emptyRecent')}</h2>
                  <p>{t('favorites.emptyRecentDesc')}</p>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
      <Toast toast={toast} />
    </div>
  );
}
