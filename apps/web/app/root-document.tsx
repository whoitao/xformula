import type { ReactNode } from 'react';
import 'katex/dist/katex.min.css';
import './globals.css';
import '@xformula/ui/styles.css';
import { BOOT_SCRIPT } from '@xformula/ui/boot';
import type { Lang } from '@xformula/i18n';
import { Providers } from './providers';

export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang === 'en' ? 'en' : 'zh-CN'} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <Providers initialLang={lang === 'en' ? 'en' : undefined}>{children}</Providers>
      </body>
    </html>
  );
}
