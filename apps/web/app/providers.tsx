'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { ThemeProvider } from '@xformula/ui';
import { I18nProvider, type Lang } from '@xformula/i18n';
import { getContentMeta } from '@xformula/formulas';

interface DesktopBridge {
  version?: string;
  platform?: string;
  setContentVersion?: (build: string) => Promise<unknown>;
  onMenu?: (handler: (action: string) => void) => () => void;
  log?: (level: string, message: string) => Promise<unknown>;
}

function shortHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function DesktopBridgeEffect() {
  useEffect(() => {
    const bridge = (window as unknown as { __XFORMULA_DESKTOP__?: DesktopBridge }).__XFORMULA_DESKTOP__;
    if (!bridge) return;
    document.documentElement.dataset.shell = 'desktop';
    const meta = getContentMeta();
    const label = `data-${shortHash(meta.contentVersion)}-n${meta.total}`;
    bridge.setContentVersion?.(label).catch(() => {});
    const off = bridge.onMenu?.((action) => {
      bridge.log?.('info', `menu ${action}`).catch(() => {});
    });
    return () => off?.();
  }, []);
  return null;
}

function stripEn(pathname: string): string {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3);
  return pathname;
}

function WebAnalytics() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const isDesktop =
      document.documentElement.dataset.shell === 'desktop' ||
      Boolean((window as unknown as { __XFORMULA_DESKTOP__?: unknown }).__XFORMULA_DESKTOP__);
    if (!isDesktop) setEnabled(true);
  }, []);
  return enabled ? <Analytics /> : null;
}

export function localizedPath(pathname: string, lang: Lang): string {
  const base = stripEn(pathname || '/');
  if (lang === 'en') return base === '/' ? '/en/' : `/en${base}`;
  return base;
}

export function Providers({ children, initialLang }: { children: ReactNode; initialLang?: Lang }) {
  const pathname = usePathname() ?? '/';
  const onSwitchLang = useCallback(
    (next: Lang) => {
      const isEnRoute = pathname === '/en' || pathname.startsWith('/en/');
      if ((next === 'en') === isEnRoute) return false;
      const target = localizedPath(pathname, next);
      if (typeof window !== 'undefined') {
        window.location.assign(`${target}${window.location.search}${window.location.hash}`);
      }
      return true;
    },
    [pathname]
  );
  return (
    <ThemeProvider>
      <I18nProvider initialLang={initialLang} onSwitchLang={onSwitchLang}>
        <DesktopBridgeEffect />
        <WebAnalytics />
        {children}
      </I18nProvider>
    </ThemeProvider>
  );
}
