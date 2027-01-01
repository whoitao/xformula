'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Package, Puzzle, RefreshCw } from 'lucide-react';
import { useI18n } from '@xformula/i18n';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';

interface DesktopDownload {
  platform: string;
  arch: string;
  label: string;
  url: string;
  size: number;
  sha256: string;
}

interface DesktopRelease {
  version: string;
  pubDate: string;
  notes?: string;
  downloads: DesktopDownload[];
  releasesUrl?: string;
}

type LoadState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; release: DesktopRelease | null };

function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string, locale: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return value;
  }
}

const ARCH_LABELS: Record<string, string> = {
  aarch64: 'Apple Silicon',
  x64: 'Intel',
  universal: 'Universal',
};

export function DownloadClient() {
  const { locale, t } = useI18n();
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const response = await fetch('/desktop/releases.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`status ${response.status}`);
      const data = (await response.json()) as Partial<DesktopRelease>;
      if (!data.version || !Array.isArray(data.downloads)) throw new Error('invalid manifest');
      if (data.downloads.length === 0 || data.version === '0.0.0') {
        setState({ status: 'ready', release: null });
        return;
      }
      setState({ status: 'ready', release: data as DesktopRelease });
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const release = state.status === 'ready' ? state.release : null;
  const platformLabel = (item: DesktopDownload) => {
    if (item.platform === 'macos') {
      const arch = ARCH_LABELS[item.arch];
      return arch ? `${t('download.macos')} · ${arch}` : t('download.macos');
    }
    if (item.platform === 'windows') return t('download.windows');
    return item.label;
  };

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="site-main">
        <div className="container">
          <div className="download-page">
            <div className="page-head">
              <div>
                <h1>{t('download.title')}</h1>
                <p>{t('download.lead')}</p>
              </div>
            </div>

            {state.status === 'loading' && (
              <div className="download-card download-placeholder" aria-busy="true" />
            )}

            {state.status === 'error' && (
              <article className="download-card download-state">
                <p>{t('download.loadError')}</p>
                <button type="button" className="btn-secondary-sm" onClick={() => void load()}>
                  <RefreshCw className="icon" aria-hidden="true" />
                  {t('download.retry')}
                </button>
              </article>
            )}

            {state.status === 'ready' && !release && (
              <article className="download-card download-state">
                <span className="download-state-icon" aria-hidden="true">
                  <Package className="icon" />
                </span>
                <h2>{t('download.noDataTitle')}</h2>
                <p>{t('download.noDataDesc')}</p>
              </article>
            )}

            {release && (
              <article className="download-card download-release">
                <div className="download-head">
                  <div className="download-title">
                    <h2>XFormula Desktop</h2>
                    <span className="download-version">v{release.version}</span>
                  </div>
                  <span className="download-date">
                    {t('download.published')} · {formatDate(release.pubDate, locale)}
                  </span>
                </div>

                <div className="download-list">
                  {release.downloads.map((item) => (
                    <div className="download-item" key={`${item.platform}-${item.arch}`}>
                      <div className="download-info">
                        <span className="download-platform">{platformLabel(item)}</span>
                        <div className="download-meta">
                          <span>
                            {t('download.size')} · {formatSize(item.size)}
                          </span>
                          <span className="download-sha" title={item.sha256}>
                            {t('download.sha256')} · {item.sha256.slice(0, 16)}…
                          </span>
                        </div>
                      </div>
                      <a
                        className="btn-primary download-btn"
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Download className="icon" aria-hidden="true" />
                        {t('download.download')}
                      </a>
                    </div>
                  ))}
                </div>

                {release.notes && (
                  <div className="download-notes">
                    <h3>{t('download.releaseNotes')}</h3>
                    <pre>{release.notes}</pre>
                  </div>
                )}

                <a
                  className="download-releases-link"
                  href={release.releasesUrl || 'https://github.com/whoitao/xformula/releases'}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t('download.releasesLink')}
                </a>
              </article>
            )}

            <article className="download-card">
              <div className="download-section-title">
                <span className="download-section-icon" aria-hidden="true">
                  <Package className="icon" />
                </span>
                <h2>{t('download.firstLaunch')}</h2>
              </div>
              <h3>macOS</h3>
              <p>{t('download.macosNote')}</p>
              <h3>Windows</h3>
              <p>{t('download.windowsNote')}</p>
            </article>

            <article className="download-card">
              <div className="download-section-title">
                <span className="download-section-icon" aria-hidden="true">
                  <Puzzle className="icon" />
                </span>
                <h2>{t('download.extensionTitle')}</h2>
              </div>
              <p>{t('download.extensionDesc')}</p>
              <p className="download-hint">{t('download.extensionNote')}</p>
            </article>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
