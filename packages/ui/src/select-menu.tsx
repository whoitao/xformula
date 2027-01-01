'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SelectMenuProps<T extends string> {
  label: string;
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export function SelectMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  disabled = false,
}: SelectMenuProps<T>) {
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="m-select" type="button" aria-label={ariaLabel ?? label} disabled={disabled}>
          <span className="m-select-label">{label}</span>
          <span className="m-select-value">{current?.label}</span>
          <ChevronDown className="icon chev" aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="xf-menu select-pop" sideOffset={6} align="start">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <DropdownMenu.Item
                key={opt.value}
                className="xf-menu-item"
                data-active={active}
                onSelect={() => onChange(opt.value)}
              >
                <span>{opt.label}</span>
                {typeof opt.count === 'number' && <span className="select-count">{opt.count}</span>}
                <Check className="xf-menu-check" aria-hidden="true" />
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
