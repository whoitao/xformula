'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BookOpen, Info, PanelLeftClose, PanelLeftOpen, Star } from 'lucide-react';
import { BrandMark, LanguageMenu, ThemeToggle } from '@xformula/ui';
import { useI18n } from '@xformula/i18n';
import { localizedPath } from '@/lib/localize';

export function SiteHeader() {
  const { lang, t } = useI18n();
  const pathname = usePathname() ?? '/';
  const routePath =
    pathname === '/en' || pathname === '/en/'
      ? '/'
      : pathname.startsWith('/en/')
        ? pathname.slice(3)
        : pathname;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isAbout = routePath.startsWith('/about');
  const isFavorites = routePath.startsWith('/favorites');
  const isDownload = routePath.startsWith('/download');
  const isLibrary = !isAbout && !isFavorites && !isDownload;

  useEffect(() => {
    try {
      const saved = localStorage.getItem('xf:v1:desktop-sidebar');
      if (saved === 'collapsed') {
        setSidebarCollapsed(true);
        document.documentElement.dataset.sidebar = 'collapsed';
      }
    } catch {
      // ignore storage access errors
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      document.documentElement.dataset.sidebar = next ? 'collapsed' : 'expanded';
      try {
        localStorage.setItem('xf:v1:desktop-sidebar', next ? 'collapsed' : 'expanded');
      } catch {
        // ignore storage access errors
      }
      return next;
    });
  };

  return (
    <>
      <aside className="desktop-sidebar" aria-label="Primary">
        <div className="desktop-sidebar-top">
          <Link
            className="brand desktop-brand"
            href={localizedPath('/', lang)}
            aria-label={`${t('brand.name')} ${t('brand.sub')}`}
          >
            <BrandMark className="brand-mark" />
            <span className="brand-text">
              <span className="brand-name">{t('brand.name')}</span>
              <span className="brand-sub">{t('brand.sub')}</span>
            </span>
          </Link>
          <button
            type="button"
            className="desktop-sidebar-toggle"
            onClick={toggleSidebar}
            aria-label={t('nav.toggleSidebar')}
            aria-expanded={!sidebarCollapsed}
            title={t('nav.toggleSidebar')}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="icon" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="icon" aria-hidden="true" />
            )}
          </button>
        </div>
        <nav className="desktop-sidebar-nav">
          <Link
            className={`desktop-nav-link${isLibrary ? ' active' : ''}`}
            href={localizedPath('/', lang)}
            title={t('nav.library')}
          >
            <BookOpen className="icon" aria-hidden="true" />
            <span className="desktop-nav-label">{t('nav.library')}</span>
          </Link>
          <Link
            className={`desktop-nav-link${isFavorites ? ' active' : ''}`}
            href={localizedPath('/favorites', lang)}
            title={t('nav.favorites')}
          >
            <Star className="icon" aria-hidden="true" />
            <span className="desktop-nav-label">{t('nav.favorites')}</span>
          </Link>
          <Link
            className={`desktop-nav-link${isAbout ? ' active' : ''}`}
            href={localizedPath('/about', lang)}
            title={t('nav.about')}
          >
            <Info className="icon" aria-hidden="true" />
            <span className="desktop-nav-label">{t('nav.about')}</span>
          </Link>
        </nav>
        <div className="desktop-sidebar-bottom">
          <LanguageMenu />
          <ThemeToggle />
        </div>
      </aside>
      <header className="site-header">
        <div className="header-inner">
          <Link
            className="brand"
            href={localizedPath('/', lang)}
            aria-label={`${t('brand.name')} ${t('brand.sub')}`}
          >
            <BrandMark className="brand-mark" />
            <span className="brand-text">
              <span className="brand-name">{t('brand.name')}</span>
              <span className="brand-sub">{t('brand.sub')}</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <Link className={`nav-link${isLibrary ? ' active' : ''}`} href={localizedPath('/', lang)}>
              {t('nav.library')}
            </Link>
            <Link
              className={`nav-link${isDownload ? ' active' : ''}`}
              href={localizedPath('/download', lang)}
            >
              {t('nav.download')}
            </Link>
            <Link
              className={`nav-link${isFavorites ? ' active' : ''}`}
              href={localizedPath('/favorites', lang)}
            >
              {t('nav.favorites')}
            </Link>
            <Link className={`nav-link${isAbout ? ' active' : ''}`} href={localizedPath('/about', lang)}>
              {t('nav.about')}
            </Link>
            <LanguageMenu />
            <ThemeToggle />
          </nav>
        </div>
      </header>
    </>
  );
}
