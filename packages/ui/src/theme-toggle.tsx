'use client';

import { Moon, Sun } from 'lucide-react';
import { useI18n } from '@xformula/i18n';
import { useTheme } from './theme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const label = theme === 'dark' ? t('nav.themeToLight') : t('nav.themeToDark');
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={theme === 'dark'}
    >
      <Sun className="icon icon-sun" aria-hidden="true" />
      <Moon className="icon icon-moon" aria-hidden="true" />
    </button>
  );
}
