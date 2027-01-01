'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { Check, ChevronDown, Copy, Heart } from 'lucide-react';
import type { Formula } from '@xformula/formulas';
import { renderFormulaHtml, type CopyFormat } from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import { FormatMenu } from '@xformula/ui';
import { categoryName, formulaName, localizedPath, stageName, subjectName } from '@/lib/localize';

interface FormulaCardProps {
  formula: Formula;
  format: CopyFormat;
  copied: boolean;
  onCopy: (formula: Formula) => void;
  onFormatChange: (format: CopyFormat) => void;
  favorite?: boolean;
  onToggleFavorite?: (formula: Formula) => void;
  kbdActive?: boolean;
}

export function FormulaCard({
  formula,
  format,
  copied,
  onCopy,
  onFormatChange,
  favorite = false,
  onToggleFavorite,
  kbdActive = false,
}: FormulaCardProps) {
  const { lang, t } = useI18n();
  const name = formulaName(formula, lang);
  const html = useMemo(
    () => renderFormulaHtml(formula.latex, formula.displayMode === 'block'),
    [formula.latex, formula.displayMode]
  );

  const displayId = formula.id.toUpperCase();
  const subjectLabel = subjectName(formula.subject, lang);
  const stageLabel = stageName(formula.stage, lang);
  const categoryLabel = categoryName(formula.subject, formula.category, lang);
  const englishName =
    lang === 'zh' && formula.nameEn && formula.nameEn !== formula.name ? formula.nameEn : null;

  return (
    <article
      className={`formula-card subject-${formula.subject}`}
      data-kbd-active={kbdActive ? 'true' : undefined}
    >
      <Link className="card-link" href={localizedPath(`/f/${formula.id}`, lang)} aria-label={name} />
      <div className="card-top">
        <h3 className="card-name">
          {name}
          {englishName && <span>（{englishName}）</span>}
        </h3>
        {onToggleFavorite && (
          <button
            type="button"
            className={`card-fav${favorite ? ' active' : ''}`}
            onClick={() => onToggleFavorite(formula)}
            aria-label={t(favorite ? 'card.unfavoriteAria' : 'card.favoriteAria', { name })}
            aria-pressed={favorite}
          >
            <Heart className="icon" fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="formula-body" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="card-foot">
        <div className="card-meta">
          <span className="badge">{subjectLabel}</span>
          <span className="stage-tag">{stageLabel}</span>
          <span className="tag">{categoryLabel}</span>
          <span className="card-id" title={displayId}>
            {displayId}
          </span>
        </div>
        <div className="card-actions">
          <button
            type="button"
            className={`copy-btn${copied ? ' copied' : ''}`}
            onClick={() => onCopy(formula)}
            aria-label={t('card.copyAria', { name })}
          >
            {copied ? (
              <Check className="icon" aria-hidden="true" />
            ) : (
              <Copy className="icon" aria-hidden="true" />
            )}
            {copied ? t('detail.copySuccess') : t('card.copy')}
          </button>
          <FormatMenu
            value={format}
            onChange={onFormatChange}
            triggerClassName="copy-chevron"
            triggerContent={<ChevronDown className="icon" aria-hidden="true" />}
            ariaLabel={t('card.copyFormatAria', { name })}
            align="end"
          />
        </div>
      </div>
    </article>
  );
}
