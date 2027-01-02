'use client';

import Link from 'next/link';
import { BrandMark } from '@xformula/ui';
import { useI18n } from '@xformula/i18n';
import { localizedPath } from '@/lib/localize';

export function SiteFooter() {
  const { lang, t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span className="foot-brand">
          <BrandMark className="brand-mark" />
          XFormula
        </span>
        <span>{t('footer.tagline')}</span>
        <div className="foot-links">
          <Link href={localizedPath('/', lang)}>{t('footer.library')}</Link>
          <Link href={`${localizedPath('/about', lang)}#feedback`}>{t('footer.about')}</Link>
          <a href="/donate.jpg" target="_blank" rel="noreferrer">
            {t('footer.donate')}
          </a>
        </div>
      </div>
    </footer>
  );
}
