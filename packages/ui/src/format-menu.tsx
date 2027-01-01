'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown } from 'lucide-react';
import { COPY_FORMATS, type CopyFormat } from '@xformula/core';
import { useI18n } from '@xformula/i18n';
import type { ReactNode } from 'react';

interface FormatMenuProps {
  value: CopyFormat;
  onChange: (format: CopyFormat) => void;
  triggerClassName?: string;
  triggerContent?: ReactNode;
  ariaLabel?: string;
  align?: 'start' | 'end' | 'center';
  matchTrigger?: boolean;
}

export function FormatMenu({
  value,
  onChange,
  triggerClassName = 'select-like',
  triggerContent,
  ariaLabel,
  align = 'end',
  matchTrigger = false,
}: FormatMenuProps) {
  const { t } = useI18n();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className={triggerClassName} type="button" aria-label={ariaLabel ?? t('card.copyMenuLabel')}>
          {triggerContent ?? (
            <>
              <span className="select-value">{t(`format.${value}` as const)}</span>
              <ChevronDown className="icon chev" aria-hidden="true" />
            </>
          )}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={`xf-menu${matchTrigger ? ' match-trigger' : ''}`}
          sideOffset={8}
          align={align}
          aria-label={t('card.copyMenuLabel')}
        >
          {COPY_FORMATS.map((format) => {
            const active = format === value;
            return (
              <DropdownMenu.Item
                key={format}
                className="xf-menu-item"
                data-active={active}
                onSelect={() => onChange(format)}
              >
                <span>{t(`format.${format}` as const)}</span>
                <Check className="xf-menu-check" aria-hidden="true" />
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
