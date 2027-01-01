'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useI18n } from '@xformula/i18n';
import type { Lang } from '@xformula/i18n';

const OPTIONS: Array<{ value: Lang; labelKey: 'lang.nameZh' | 'lang.nameEn' }> = [
  { value: 'zh', labelKey: 'lang.nameZh' },
  { value: 'en', labelKey: 'lang.nameEn' },
];

export function LanguageMenu() {
  const { lang, setLang, t } = useI18n();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="lang-btn" type="button" aria-label={t('lang.label')}>
          <Globe className="icon" aria-hidden="true" />
          <span className="lang-btn-label">{lang === 'en' ? t('lang.shortEn') : t('lang.shortZh')}</span>
          <ChevronDown className="icon chev" aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="xf-menu lang-pop"
          sideOffset={10}
          align="end"
          aria-label={t('lang.label')}
        >
          {OPTIONS.map((opt) => {
            const active = lang === opt.value;
            return (
              <DropdownMenu.Item
                key={opt.value}
                className="xf-menu-item lang-opt"
                data-active={active}
                onSelect={() => setLang(opt.value)}
              >
                <span className="lang-opt-name">{t(opt.labelKey)}</span>
                <Check className="xf-menu-check" aria-hidden="true" />
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
