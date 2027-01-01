import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, Copy, Search } from 'lucide-react';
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
  recordRecent,
  renderFormulaHtml,
  writeCopyFormatPreference,
  type CopyFormat,
} from '@xformula/core';
import { I18nProvider, useI18n } from '@xformula/i18n';
import {
  BrandMark,
  FormatMenu,
  SelectMenu,
  ThemeProvider,
  ThemeToggle,
  LanguageMenu,
  Toast,
  useListKeyboard,
  type ToastState,
} from '@xformula/ui';
import { categoryName, formulaName, stageName, subjectName } from './localize';

type SubjectFilter = '' | Subject;
type StageFilter = '' | Stage;
type CategoryFilter = string;

const LIMIT = 60;

function isSubject(value: string | null): value is Subject {
  return value !== null && (SUBJECTS as readonly string[]).includes(value);
}

function isStage(value: string | null): value is Stage {
  return value !== null && (STAGES as readonly string[]).includes(value);
}

function PopupView() {
  const { lang, t } = useI18n();
  const formulas = useMemo(() => listFormulas(), []);
  const search = useMemo(() => createFormulaSearch(getSearchIndexJson()), []);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [subject, setSubject] = useState<SubjectFilter>('');
  const [stage, setStage] = useState<StageFilter>('');
  const [category, setCategory] = useState<CategoryFilter>('');
  const [format, setFormat] = useState<CopyFormat>('adaptive');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setQuery(q);
    const s = params.get('subject');
    if (isSubject(s)) setSubject(s);
    const st = params.get('stage');
    if (isStage(st)) setStage(st);
    setFormat(readCopyFormatPreference());
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 120);
    return () => window.clearTimeout(timer);
  }, [query]);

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

  const results = useMemo(
    () =>
      matched.filter(
        (f) =>
          (!subject || f.subject === subject) &&
          (!stage || f.stage === stage) &&
          (!category || f.category === category)
      ),
    [matched, subject, stage, category]
  );

  const visible = results.slice(0, LIMIT);

  const subjectOptions = [
    { value: '' as SubjectFilter, label: t('sidebar.allSubjects') },
    ...taxonomy.subjects
      .filter((s) => (SUBJECTS as readonly string[]).includes(s.slug))
      .map((s) => ({ value: s.slug as SubjectFilter, label: subjectName(s.slug, lang) })),
  ];
  const stageOptions = [
    { value: '' as StageFilter, label: t('sidebar.allStages') },
    ...taxonomy.stages
      .filter((s) => (STAGES as readonly string[]).includes(s.slug))
      .map((s) => ({ value: s.slug as StageFilter, label: stageName(s.slug, lang) })),
  ];
  const categoryOptions = [
    { value: '', label: t('collection.allCategories') },
    ...taxonomy.categories
      .filter((c) => !subject || c.subject === subject)
      .map((c) => ({ value: c.slug, label: categoryName(c.subject, c.slug, lang) })),
  ];

  const handleSubjectChange = (next: SubjectFilter) => {
    setSubject(next);
    if (!next) {
      setCategory('');
      return;
    }
    if (category) {
      const stillValid = taxonomy.categories.some((c) => c.subject === next && c.slug === category);
      if (!stillValid) setCategory('');
    }
  };

  const handleFormatChange = (next: CopyFormat) => {
    setFormat(next);
    writeCopyFormatPreference(next);
  };

  const handleCopy = async (formula: Formula) => {
    const outcome = await copyFormula(formula, format);
    const ok = outcome.ok;
    const name = formulaName(formula, lang);
    setToast({
      id: Date.now(),
      ok,
      message: ok ? t('toast.copied', { name }) : t('toast.copyFailed'),
    });
    if (ok) {
      setCopiedId(formula.id);
      recordRecent(formula.id);
    }
  };

  const keyboard = useListKeyboard({
    count: visible.length,
    onEnter: (index) => {
      const formula = visible[index];
      if (formula) void handleCopy(formula);
    },
    resetKey: `${debouncedQuery}|${subject}|${stage}|${category}`,
    itemSelector: '.ext-item[data-kbd-active="true"]',
    onEscape: () => {
      if (query) setQuery('');
      else window.close();
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="ext-shell">
      <header className="ext-header">
        <div className="ext-brand">
          <BrandMark className="brand-mark" />
          <span className="ext-brand-name">{t('brand.name')}</span>
        </div>
        <div className="ext-actions">
          <LanguageMenu />
          <ThemeToggle />
        </div>
      </header>

      <form className="ext-search" role="search" onSubmit={onSubmit}>
        <Search className="icon search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('header.searchPlaceholder')}
          aria-label={t('hero.searchAria')}
        />
      </form>

      <div className="ext-controls">
        <SelectMenu
          label={t('sidebar.subjects')}
          value={subject}
          options={subjectOptions}
          onChange={handleSubjectChange}
          ariaLabel={t('sidebar.subjects')}
        />
        <SelectMenu
          label={t('sidebar.stages')}
          value={stage}
          options={stageOptions}
          onChange={setStage}
          ariaLabel={t('sidebar.stages')}
        />
        <SelectMenu
          label={t('extension.category')}
          value={category}
          options={categoryOptions}
          onChange={setCategory}
          ariaLabel={t('extension.category')}
          disabled={!subject}
        />
        <FormatMenu
          value={format}
          onChange={handleFormatChange}
          triggerClassName="m-select"
          matchTrigger
          ariaLabel={t('sidebar.copyFormat')}
          align="end"
          triggerContent={
            <>
              <span className="m-select-label">{t('sidebar.copyFormat')}</span>
              <span className="m-select-value">{t(`format.${format}` as const)}</span>
              <ChevronDown className="icon chev" aria-hidden="true" />
            </>
          }
        />
      </div>

      <div className="ext-summary">
        {results.length > LIMIT
          ? t('extension.showing', { shown: LIMIT, total: results.length })
          : `${results.length}`}
      </div>

      <div className="ext-results" aria-live="polite">
        {visible.length === 0 ? (
          <div className="empty-state compact">
            <h2>{t('empty.title')}</h2>
            <p>{t('empty.desc')}</p>
          </div>
        ) : (
          visible.map((formula, index) => {
            const name = formulaName(formula, lang);
            const copied = copiedId === formula.id;
            return (
              <article
                key={formula.id}
                className={`ext-item subject-${formula.subject}`}
                data-kbd-active={keyboard.active === index ? 'true' : undefined}
              >
                <div className="ext-item-head">
                  <h3 className="ext-item-name" title={`${name} (${formula.id.toUpperCase()})`}>
                    {name}
                    {lang === 'zh' && formula.nameEn && formula.nameEn !== formula.name && (
                      <span className="ext-item-en">（{formula.nameEn}）</span>
                    )}
                  </h3>
                  <button
                    type="button"
                    className={`ext-copy${copied ? ' copied' : ''}`}
                    onClick={() => handleCopy(formula)}
                    aria-label={t('card.copyAria', { name })}
                  >
                    {copied ? (
                      <Check className="icon" aria-hidden="true" />
                    ) : (
                      <Copy className="icon" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <div
                  className="ext-formula"
                  dangerouslySetInnerHTML={{
                    __html: renderFormulaHtml(formula.latex, formula.displayMode === 'block'),
                  }}
                />
                <div className="ext-meta">
                  <span className="badge">{subjectName(formula.subject, lang)}</span>
                  <span className="stage-tag">{stageName(formula.stage, lang)}</span>
                  <span className="tag">{categoryName(formula.subject, formula.category, lang)}</span>
                  <span className="card-id">{formula.id.toUpperCase()}</span>
                </div>
              </article>
            );
          })
        )}
      </div>
      <Toast toast={toast} />
    </div>
  );
}

export function Popup() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <PopupView />
      </I18nProvider>
    </ThemeProvider>
  );
}
