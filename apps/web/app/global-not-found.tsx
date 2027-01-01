import type { Metadata } from 'next';
import Link from 'next/link';
import 'katex/dist/katex.min.css';
import './globals.css';
import '@xformula/ui/styles.css';
import { BOOT_SCRIPT } from '@xformula/ui/boot';

export const metadata: Metadata = {
  title: '404 · XFormula',
  description: '页面不存在 / Page not found',
};

export default function GlobalNotFound() {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <div className="site-shell">
          <main className="site-main">
            <div className="container">
              <div className="about-page">
                <article className="about-card">
                  <h1>404</h1>
                  <p>页面不存在。 / Page not found.</p>
                  <p>
                    <Link className="link-btn" href="/">
                      XFormula · 公式库 / Library
                    </Link>
                  </p>
                </article>
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
