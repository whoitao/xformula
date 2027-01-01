'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Heart, Mail } from 'lucide-react';
import type { Formula } from '@xformula/formulas';
import { readFavorites, renderFormulaHtml, toggleFavorite } from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import { CopyPanel } from './copy-panel';
import {
  categoryName,
  formulaConditions,
  formulaDescription,
  formulaExamples,
  formulaName,
  formulaPitfalls,
  formulaReferences,
  formulaVariables,
  localizedPath,
  stageName,
  subjectName,
} from '@/lib/localize';

interface DetailViewProps {
  formula: Formula;
  related: Formula[];
}

export function DetailView({ formula, related }: DetailViewProps) {
  const { lang, t } = useI18n();
  const name = formulaName(formula, lang);
  const sub = subjectName(formula.subject, lang);
  const cat = categoryName(formula.subject, formula.category, lang);
  const stage = stageName(formula.stage, lang);
  const description = formulaDescription(formula, lang);
  const variables = formulaVariables(formula, lang);
  const conditions = formulaConditions(formula, lang);
  const pitfalls = formulaPitfalls(formula, lang);
  const examples = formulaExamples(formula, lang);
  const references = formulaReferences(formula, lang);
  const html = useMemo(() => renderFormulaHtml(formula.latex, true), [formula.latex]);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    setFavorite(readFavorites().includes(formula.id));
  }, [formula.id]);

  const onToggleFavorite = () => {
    setFavorite(toggleFavorite(formula.id).includes(formula.id));
  };

  const aliases = formula.aliases.filter((a) => a !== formula.name && a !== formula.nameEn);
  const metaLabels = new Set([sub, stage, cat]);
  const extraTags = [...new Set(formula.tags)].filter((tag) => !metaLabels.has(tag));
  const secondaryLine =
    lang === 'zh'
      ? [formula.nameEn, aliases[0] ? `又称${aliases[0]}` : null].filter(Boolean).join(' · ')
      : [formula.nameEn ? formula.name : null, ...aliases.slice(0, 2)].filter(Boolean).join(' · ');

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href={localizedPath('/', lang)}>{t('nav.library')}</Link>
        <span aria-hidden="true">/</span>
        <Link href={localizedPath(`/s/${formula.subject}/`, lang)}>{sub}</Link>
        <span aria-hidden="true">/</span>
        <Link href={localizedPath(`/s/${formula.subject}/${formula.category}/`, lang)}>{cat}</Link>
        <span aria-hidden="true">/</span>
        <span className="current">{name}</span>
      </nav>

      <div className="detail-layout">
        <article className="detail-main">
          <section className={`detail-hero subject-${formula.subject}`}>
            <div className="detail-head">
              <div className="detail-title">
                <h1>{name}</h1>
                {secondaryLine && <span className="detail-en">（{secondaryLine}）</span>}
              </div>
              <button
                type="button"
                className={`detail-tool detail-fav${favorite ? ' active' : ''}`}
                onClick={onToggleFavorite}
                aria-pressed={favorite}
              >
                <Heart className="icon" fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
                {t(favorite ? 'detail.favorited' : 'detail.favorite')}
              </button>
            </div>
            <div className="detail-formula">
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
            <div className="detail-foot">
              <div className="subject-line">
                <span className="badge">{sub}</span>
                <span className="stage-tag">{stage}</span>
                <span className="tag">{cat}</span>
                <span className="card-id">{formula.id.toUpperCase()}</span>
                {extraTags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="detail-tools">
                <Link
                  className="detail-tool"
                  href={`${localizedPath('/about', lang)}?formula=${encodeURIComponent(formula.id)}#feedback`}
                >
                  <Mail className="icon" aria-hidden="true" />
                  {t('detail.feedback')}
                </Link>
              </div>
            </div>
          </section>

          <section className="detail-card">
            <h2>{t('detail.description')}</h2>
            <p>{description}</p>
          </section>

          {variables.length > 0 && (
            <section className="detail-card">
              <h2>{t('detail.variables')}</h2>
              <div className="table-scroll">
                <table className="var-table">
                  <thead>
                    <tr>
                      <th style={{ width: 96 }}>{t('detail.symbol')}</th>
                      <th>{t('detail.meaning')}</th>
                      <th style={{ width: 108 }}>{t('detail.unit')}</th>
                      <th style={{ width: '28%' }}>{t('detail.note')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variables.map((v, i) => (
                      <tr key={`${v.symbol}-${i}`}>
                        <td>
                          <span className="var-sym">{v.symbol}</span>
                        </td>
                        <td>{v.meaning}</td>
                        <td>{v.unit ?? '—'}</td>
                        <td>{v.note ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {conditions.length > 0 && (
            <section className="detail-card">
              <h2>{t('detail.conditions')}</h2>
              <ul className="list-clean">
                {conditions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {pitfalls.length > 0 && (
            <section className="detail-card">
              <h2>{t('detail.pitfalls')}</h2>
              <ul className="list-clean list-warn">
                {pitfalls.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {examples.length > 0 && (
            <section className="detail-card">
              <h2>{t('detail.examples')}</h2>
              <div className="example-box">{examples.join('\n')}</div>
            </section>
          )}

          {references.length > 0 && (
            <section className="detail-card">
              <h2>{t('detail.references')}</h2>
              <p className="ref-text">{references.join(lang === 'en' ? '; ' : '；')}</p>
            </section>
          )}
        </article>

        <CopyPanel formula={formula} related={related} />
      </div>
    </div>
  );
}
