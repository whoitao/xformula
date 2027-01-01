'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Formula } from '@xformula/formulas';
import {
  copyFormula,
  readCopyFormatPreference,
  recordRecent,
  renderFormulaHtml,
  resolveCopy,
  writeCopyFormatPreference,
  type CopyFormat,
} from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import { FormatMenu, Toast, type ToastState } from '@xformula/ui';
import { formulaName, localizedPath } from '@/lib/localize';
import { trackCopy } from '@/lib/analytics';

interface CopyPanelProps {
  formula: Formula;
  related: Formula[];
}

export function CopyPanel({ formula, related }: CopyPanelProps) {
  const { lang, t } = useI18n();
  const [format, setFormat] = useState<CopyFormat>('adaptive');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    setFormat(readCopyFormatPreference());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const resolved = useMemo(() => resolveCopy(formula, format), [formula, format]);
  const adaptiveFormat = resolveCopy(formula, 'adaptive');
  const formatLabel = t(`format.${format}`);
  const adaptiveHint = adaptiveFormat.mode === 'block' ? '$$…$$' : '$…$';

  const changeFormat = useCallback((next: CopyFormat) => {
    setFormat(next);
    writeCopyFormatPreference(next);
  }, []);

  const handleCopy = useCallback(
    async (target: Formula, markMain = true) => {
      const outcome = await copyFormula(target, format);
      const ok = outcome.ok;
      const modeLabel =
        outcome.resolved.mode === 'block' ? t('detail.displayBlock') : t('detail.displayInline');
      setToast({
        id: Date.now(),
        ok,
        message: ok ? t('toast.copied', { name: formulaName(target, lang) }) : t('toast.copyFailed'),
        code:
          ok && outcome.kind === 'text' && outcome.text
            ? outcome.text.replace(/\s+/g, ' ').trim().slice(0, 64)
            : undefined,
        meta: ok ? `${t(`format.${format}`)} · ${modeLabel}` : undefined,
      });
      if (ok) {
        recordRecent(target.id);
        if (markMain && target.id === formula.id) setCopied(true);
        trackCopy(target, {
          format,
          mode: outcome.resolved.mode,
          kind: outcome.kind,
          surface: markMain && target.id === formula.id ? 'detail' : 'detail_related',
          lang,
        });
      }
    },
    [format, formula.id, lang, t]
  );

  const renderRelated = (item: Formula) => ({
    __html: renderFormulaHtml(item.latex, false),
  });

  return (
    <>
      <aside className="copy-panel">
        <div className="copy-card">
          <div className="cc-title">
            <span>{t('detail.copyTitle')}</span>
            <span className="auto">{formatLabel}</span>
          </div>
          <FormatMenu
            value={format}
            onChange={changeFormat}
            triggerClassName="select-like"
            matchTrigger
            ariaLabel={t('detail.copyFormat')}
            align="start"
          />
          <div className="code-block">
            <span className="code-cap">{t('detail.copyPreview')}</span>
            {resolved.text}
          </div>
          <button
            type="button"
            className={`btn-primary${copied ? ' copied' : ''}`}
            onClick={() => handleCopy(formula)}
          >
            {copied ? (
              <Check className="icon" aria-hidden="true" />
            ) : (
              <Copy className="icon" aria-hidden="true" />
            )}
            {copied ? t('detail.copySuccess') : t('detail.copyButton')}
          </button>
          <p className="copy-note">
            {t('detail.copyNote', {
              display: formula.displayMode === 'block' ? t('detail.displayBlock') : t('detail.displayInline'),
              format: adaptiveHint,
            })}
          </p>
        </div>

        {related.length > 0 && (
          <div className="related-card">
            <h3>{t('detail.related')}</h3>
            {related.map((item) => {
              const name = formulaName(item, lang);
              return (
                <div className="related-row" key={item.id}>
                  <Link
                    className="related-link"
                    href={localizedPath(`/f/${item.id}`, lang)}
                    aria-label={name}
                  >
                    <span className="related-name">{name}</span>
                    <span
                      className="related-katex"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={renderRelated(item)}
                    />
                  </Link>
                  <button
                    type="button"
                    className="mini-copy"
                    aria-label={t('card.copyAria', { name })}
                    onClick={() => handleCopy(item, false)}
                  >
                    <Copy className="icon" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </aside>
      <Toast toast={toast} />
    </>
  );
}
