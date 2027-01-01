'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BookOpen, Clock3, Download, GraduationCap, Heart, Search } from 'lucide-react';
import {
  getSearchIndexJson,
  listFormulas,
  STAGES,
  SUBJECTS,
  taxonomy,
  type Formula,
  type Stage,
  type Subject,
} from '@xformula/formulas';
import {
  copyFormula,
  createFormulaSearch,
  readCopyFormatPreference,
  readFavorites,
  readRecent,
  recordRecent,
  toggleFavorite,
  writeCopyFormatPreference,
  type CopyFormat,
} from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import { Button, FormatMenu, SelectMenu, Toast, type ToastState, useListKeyboard } from '@xformula/ui';
import { FormulaCard } from './formula-card';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { formulaName, localizedPath, stageName, subjectName } from '@/lib/localize';
import { trackCopy, trackNoResultSearch } from '@/lib/analytics';

type SubjectFilter = '' | Subject;
type StageFilter = '' | Stage;

const HOT_TERMS: Record<'zh' | 'en', string[]> = {
  zh: ['勾股定理', '欧拉恒等式', '牛顿第二定律', '理想气体状态方程', '圆的面积', '\\frac', 'ggdl'],
  en: [
    'Pythagorean Theorem',
    "Euler's identity",
    "Newton's Second Law",
    'Ideal Gas Law',
    'Area of a Circle',
    '\\frac',
    'ggdl',
  ],
};

function isCodeTerm(term: string): boolean {
  return term.startsWith('\\') || /^[a-z]+$/.test(term);
}

function isSubject(value: string | null): value is Subject {
  return value !== null && (SUBJECTS as readonly string[]).includes(value);
}

function isStage(value: string | null): value is Stage {
  return value !== null && (STAGES as readonly string[]).includes(value);
}

export function HomeClient() {
  const { lang, t } = useI18n();
  const formulas = useMemo(() => listFormulas(), []);
  const search = useMemo(() => createFormulaSearch(getSearchIndexJson()), []);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [subject, setSubject] = useState<SubjectFilter>('');
  const [stage, setStage] = useState<StageFilter>('');
  const [format, setFormat] = useState<CopyFormat>('adaptive');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [desktopShell, setDesktopShell] = useState(false);
  const heroInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setQuery(q);
    const s = params.get('subject');
    if (isSubject(s)) setSubject(s);
    const st = params.get('stage');
    if (isStage(st)) setStage(st);
    setFormat(readCopyFormatPreference());
    setFavorites(readFavorites());
    setRecent(readRecent());
    setReady(true);
    setDesktopShell(
      document.documentElement.dataset.shell === 'desktop' ||
        Boolean((window as unknown as { __XFORMULA_DESKTOP__?: unknown }).__XFORMULA_DESKTOP__)
    );
  }, []);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (subject) params.set('subject', subject);
    if (stage) params.set('stage', stage);
    const qs = params.toString();
    window.history.replaceState(
      null,
      '',
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    );
  }, [ready, query, subject, stage]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const editing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;
      const isFind = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      if (!isFind) {
        if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || editing) return;
      }
      e.preventDefault();
      heroInputRef.current?.focus();
      heroInputRef.current?.select();
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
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

  const matched = useMemo(() => {
    const q = debouncedQuery.trim();
    if (!q) return formulas;
    const ids = search.search(q);
    const order = new Map(ids.map((id, i) => [id, i]));
    return formulas
      .filter((f) => order.has(f.id))
      .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  }, [formulas, debouncedQuery, search]);

  const subjectCounts = useMemo(() => {
    const counts: Record<Subject, number> = { math: 0, physics: 0, chemistry: 0, biology: 0 };
    for (const f of matched) {
      if (stage && f.stage !== stage) continue;
      counts[f.subject] += 1;
    }
    return counts;
  }, [matched, stage]);

  const stageCounts = useMemo(() => {
    const counts: Record<Stage, number> = { primary: 0, secondary: 0, university: 0 };
    for (const f of matched) {
      if (subject && f.subject !== subject) continue;
      counts[f.stage] += 1;
    }
    return counts;
  }, [matched, subject]);

  const subjectTotal = useMemo(
    () => (Object.values(subjectCounts) as number[]).reduce((a, b) => a + b, 0),
    [subjectCounts]
  );
  const stageTotal = useMemo(
    () => (Object.values(stageCounts) as number[]).reduce((a, b) => a + b, 0),
    [stageCounts]
  );

  const results = useMemo(
    () => matched.filter((f) => (!subject || f.subject === subject) && (!stage || f.stage === stage)),
    [matched, subject, stage]
  );

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (!q || matched.length > 0) return;
    trackNoResultSearch(q, lang);
  }, [debouncedQuery, matched, lang]);

  const hasFilter = Boolean(query.trim() || subject || stage);

  const clearFilters = useCallback(() => {
    setQuery('');
    setSubject('');
    setStage('');
  }, []);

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
          surface: 'home',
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
    resetKey: `${debouncedQuery}|${subject}|${stage}`,
    onEscape: () => {
      const activeElement = document.activeElement;
      if (!(activeElement instanceof HTMLInputElement) || !activeElement.closest('form[role="search"]'))
        return;
      if (query) setQuery('');
      else activeElement.blur();
    },
  });

  const hotTerms = HOT_TERMS[lang];

  const subjectOptions: Array<{ value: SubjectFilter; label: string; count: number }> = [
    { value: '', label: t('sidebar.allSubjects'), count: subjectTotal },
    ...taxonomy.subjects
      .filter((s) => (SUBJECTS as readonly string[]).includes(s.slug))
      .map((s) => ({
        value: s.slug as SubjectFilter,
        label: subjectName(s.slug, lang),
        count: subjectCounts[s.slug],
      })),
  ];

  const stageOptions: Array<{ value: StageFilter; label: string; count: number }> = [
    { value: '', label: t('sidebar.allStages'), count: stageTotal },
    ...taxonomy.stages
      .filter((s) => (STAGES as readonly string[]).includes(s.slug))
      .map((s) => ({
        value: s.slug as StageFilter,
        label: stageName(s.slug, lang),
        count: stageCounts[s.slug],
      })),
  ];

  const onSubmitHero = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="site-main">
        <section className="hero">
          <div className="hero-inner">
            <form className="hero-search" role="search" onSubmit={onSubmitHero}>
              <Search className="icon search-icon" aria-hidden="true" />
              <input
                ref={heroInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                aria-label={t('hero.searchAria')}
              />
              <kbd>⌘ K</kbd>
            </form>
            <div className="hot-row">
              <span className="hot-label">{t('hero.hotLabel')}</span>
              {hotTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  className={`hot-chip${isCodeTerm(term) ? ' code' : ''}`}
                  onClick={() => setQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="container">
          <div className="m-select-row">
            <SelectMenu
              label={t('sidebar.subjects')}
              value={subject}
              options={subjectOptions}
              onChange={setSubject}
              ariaLabel={t('sidebar.subjects')}
            />
            <SelectMenu
              label={t('sidebar.stages')}
              value={stage}
              options={stageOptions}
              onChange={setStage}
              ariaLabel={t('sidebar.stages')}
            />
          </div>

          <div className="home-layout">
            <aside className="sidebar">
              <div className="side-card">
                <h2 className="side-title">{t('sidebar.mine')}</h2>
                <div className="side-list">
                  <Link className="side-link" href={localizedPath('/favorites', lang)}>
                    <Heart className="icon" aria-hidden="true" />
                    <span>{t('sidebar.favorites')}</span>
                    <span className="side-count">{favorites.length}</span>
                  </Link>
                  <Link className="side-link" href={`${localizedPath('/favorites', lang)}#recent`}>
                    <Clock3 className="icon" aria-hidden="true" />
                    <span>{t('sidebar.recent')}</span>
                    <span className="side-count">{recent.length}</span>
                  </Link>
                </div>
              </div>

              <div className="side-card">
                <h2 className="side-title">{t('sidebar.subjects')}</h2>
                <div className="side-list">
                  <button
                    type="button"
                    className={`side-link${subject === '' ? ' active' : ''}`}
                    onClick={() => setSubject('')}
                    aria-pressed={subject === ''}
                  >
                    <BookOpen className="icon" aria-hidden="true" />
                    <span>{t('sidebar.allSubjects')}</span>
                    <span className="side-count">{subjectTotal}</span>
                  </button>
                  {taxonomy.subjects.map((s) => (
                    <button
                      key={s.slug}
                      type="button"
                      className={`side-link${subject === s.slug ? ' active' : ''}`}
                      onClick={() => setSubject(s.slug as Subject)}
                      aria-pressed={subject === s.slug}
                    >
                      <span
                        className="side-dot"
                        style={{
                          background: `var(--${s.slug === 'chemistry' ? 'chem' : s.slug === 'biology' ? 'bio' : s.slug})`,
                        }}
                        aria-hidden="true"
                      />
                      <span>{subjectName(s.slug, lang)}</span>
                      <span className="side-count">{subjectCounts[s.slug]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="side-card">
                <h2 className="side-title">{t('sidebar.stages')}</h2>
                <div className="side-list">
                  <button
                    type="button"
                    className={`side-link${stage === '' ? ' active' : ''}`}
                    onClick={() => setStage('')}
                    aria-pressed={stage === ''}
                  >
                    <GraduationCap className="icon" aria-hidden="true" />
                    <span>{t('sidebar.allStages')}</span>
                    <span className="side-count">{stageTotal}</span>
                  </button>
                  {taxonomy.stages.map((s) => (
                    <button
                      key={s.slug}
                      type="button"
                      className={`side-link${stage === s.slug ? ' active' : ''}`}
                      onClick={() => setStage(s.slug as Stage)}
                      aria-pressed={stage === s.slug}
                    >
                      <span className={`side-dot stage-${s.slug}`} aria-hidden="true" />
                      <span>{stageName(s.slug, lang)}</span>
                      <span className="side-count">{stageCounts[s.slug]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="side-card">
                <h2 className="side-title">{t('sidebar.copySettings')}</h2>
                <FormatMenu
                  value={format}
                  onChange={handleFormatChange}
                  triggerClassName="select-like"
                  matchTrigger
                  ariaLabel={t('sidebar.copyFormat')}
                  align="start"
                />
                <p className="side-hint">{t('sidebar.copySettingsHint')}</p>
              </div>

              {!desktopShell && (
                <div className="side-card side-download">
                  <div className="sd-title">
                    <Download className="icon" aria-hidden="true" />
                    {t('sidebar.desktopTitle')}
                  </div>
                  <p className="sd-desc">{t('sidebar.desktopDesc')}</p>
                  <Link className="sd-link" href={localizedPath('/download', lang)}>
                    {t('sidebar.desktopLink')} →
                  </Link>
                </div>
              )}
            </aside>

            <section className="results" aria-live="polite">
              {hasFilter && (
                <button type="button" className="link-btn results-clear" onClick={clearFilters}>
                  {t('filter.clear')}
                </button>
              )}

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
                  <h2>{t('empty.title')}</h2>
                  <p>{t('empty.desc')}</p>
                  <Button variant="secondary" size="sm" type="button" onClick={clearFilters}>
                    {t('filter.clear')}
                  </Button>
                  <Link
                    className="link-btn empty-feedback"
                    href={`${localizedPath('/about', lang)}${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}#feedback`}
                  >
                    {t('empty.feedback')}
                  </Link>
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
