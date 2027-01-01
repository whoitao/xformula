'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { listFormulas, STAGES, taxonomy, type Formula, type Stage, type Subject } from '@xformula/formulas';
import {
  copyFormula,
  readCopyFormatPreference,
  readFavorites,
  recordRecent,
  toggleFavorite,
  writeCopyFormatPreference,
  type CopyFormat,
} from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import { FormatMenu, SelectMenu, Toast, type ToastState, useListKeyboard } from '@xformula/ui';
import { FormulaCard } from './formula-card';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { categoryName, formulaName, localizedPath, stageName, subjectName } from '@/lib/localize';
import { trackCopy } from '@/lib/analytics';

type StageFilter = '' | Stage;

interface CollectionClientProps {
  subject: Subject;
  category: string | null;
}

export function CollectionClient({ subject, category }: CollectionClientProps) {
  const { lang, t } = useI18n();
  const allFormulas = useMemo(() => listFormulas(), []);
  const subjectFormulas = useMemo(
    () => allFormulas.filter((f) => f.subject === subject),
    [allFormulas, subject]
  );
  const categories = useMemo(
    () => taxonomy.categories.filter((c) => c.subject === subject).sort((a, b) => a.order - b.order),
    [subject]
  );
  const [stage, setStage] = useState<StageFilter>('');
  const [format, setFormat] = useState<CopyFormat>('adaptive');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setFormat(readCopyFormatPreference());
    setFavorites(readFavorites());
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

  const scoped = useMemo(
    () => (category ? subjectFormulas.filter((f) => f.category === category) : subjectFormulas),
    [subjectFormulas, category]
  );
  const results = useMemo(() => (stage ? scoped.filter((f) => f.stage === stage) : scoped), [scoped, stage]);

  const stageOptions = useMemo(() => {
    const counts: Record<Stage, number> = { primary: 0, secondary: 0, university: 0 };
    for (const f of scoped) counts[f.stage] += 1;
    return [
      { value: '' as StageFilter, label: t('sidebar.allStages'), count: scoped.length },
      ...taxonomy.stages
        .filter((s) => (STAGES as readonly string[]).includes(s.slug))
        .map((s) => ({
          value: s.slug as StageFilter,
          label: stageName(s.slug, lang),
          count: counts[s.slug],
        })),
    ];
  }, [scoped, lang, t]);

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
        recordRecent(formula.id);
        trackCopy(formula, {
          format,
          mode: outcome.resolved.mode,
          kind: outcome.kind,
          surface: 'collection',
          lang,
        });
      }
    },
    [format, lang, t]
  );

  const keyboard = useListKeyboard({
    count: results.length,
    onEnter: (index) => {
      const formula = results[index];
      if (formula) void handleCopy(formula);
    },
    resetKey: `${category ?? ''}|${stage}`,
  });

  const title = subjectName(subject, lang);

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="site-main">
        <div className="container">
          <div className="collection-page">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href={localizedPath('/', lang)}>{t('nav.library')}</Link>
              <span aria-hidden="true">/</span>
              {category ? (
                <>
                  <Link href={localizedPath(`/s/${subject}/`, lang)}>{title}</Link>
                  <span aria-hidden="true">/</span>
                  <span className="current">{categoryName(subject, category, lang)}</span>
                </>
              ) : (
                <span className="current">{title}</span>
              )}
            </nav>

            <div className="page-head">
              <div>
                <h1>{category ? categoryName(subject, category, lang) : title}</h1>
              </div>
              <div className="collection-tools">
                <SelectMenu
                  label={t('sidebar.stages')}
                  value={stage}
                  options={stageOptions}
                  onChange={setStage}
                  ariaLabel={t('sidebar.stages')}
                />
                <FormatMenu
                  value={format}
                  onChange={handleFormatChange}
                  triggerClassName="select-like page-format"
                  matchTrigger
                  ariaLabel={t('sidebar.copyFormat')}
                  align="end"
                />
              </div>
            </div>

            <div className="cat-tabs" role="navigation" aria-label={title}>
              <Link
                className={`cat-tab${category ? '' : ' active'}`}
                href={localizedPath(`/s/${subject}/`, lang)}
              >
                {t('collection.allCategories')}
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  className={`cat-tab${category === c.slug ? ' active' : ''}`}
                  href={localizedPath(`/s/${subject}/${c.slug}/`, lang)}
                >
                  {lang === 'en' ? c.nameEn : c.name}
                </Link>
              ))}
            </div>

            {results.length > 0 ? (
              <div className="formula-grid">
                {results.map((formula, index) => (
                  <FormulaCard
                    key={formula.id}
                    formula={formula}
                    format={format}
                    copied={copiedId === formula.id}
                    onCopy={handleCopy}
                    onFormatChange={handleFormatChange}
                    favorite={favorites.includes(formula.id)}
                    onToggleFavorite={handleToggleFavorite}
                    kbdActive={keyboard.active === index}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>{t('collection.empty')}</h2>
                <Link className="link-btn" href={localizedPath('/', lang)}>
                  {t('collection.backHome')}
                  <ChevronRight className="icon" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
      <Toast toast={toast} />
    </div>
  );
}
