'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { useI18n } from '@xformula/i18n';
import { localizedPath } from '@/lib/localize';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';

const FEEDBACK_EMAIL = 'whoitao@163.com';

export function AboutClient() {
  const { lang, t } = useI18n();
  const [formulaId, setFormulaId] = useState('');
  const [query, setQuery] = useState('');
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFormulaId(params.get('formula') ?? '');
    setQuery(params.get('q') ?? '');
    setPageUrl(window.location.href);
  }, []);

  const subject = formulaId
    ? lang === 'zh'
      ? `XFormula 公式纠错：${formulaId}`
      : `XFormula formula issue: ${formulaId}`
    : query
      ? lang === 'zh'
        ? `XFormula 缺失公式：${query}`
        : `XFormula missing formula: ${query}`
      : lang === 'zh'
        ? 'XFormula 反馈'
        : 'XFormula feedback';
  const bodyLines = [
    formulaId ? t('about.feedbackFormula', { id: formulaId }) : null,
    query ? t('about.feedbackQuery', { query }) : null,
    pageUrl || null,
    '',
  ].filter((line): line is string => line !== null);
  const mailto = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="site-main">
        <div className="container">
          <div className="about-page">
            <Link className="about-back" href={localizedPath('/', lang)}>
              <ArrowLeft className="icon" aria-hidden="true" />
              {t('about.back')}
            </Link>
            <article className="about-card">
              <h1>{t('about.title')}</h1>
              <p className="about-lead">{t('about.lead')}</p>
              <p>{t('about.body1')}</p>
              <p>{t('about.body2')}</p>
              <h2 id="feedback">{t('about.feedbackTitle')}</h2>
              <p>{t('about.feedbackDesc')}</p>
              {(formulaId || query) && (
                <div className="feedback-context">
                  {formulaId && <span>{t('about.feedbackFormula', { id: formulaId })}</span>}
                  {query && <span>{t('about.feedbackQuery', { query })}</span>}
                </div>
              )}
              <a className="btn-primary feedback-mail" href={mailto}>
                <Mail className="icon" aria-hidden="true" />
                {t('about.feedbackAction')}
              </a>
              <p className="feedback-hint">{t('about.feedbackEmailHint')}</p>
            </article>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
