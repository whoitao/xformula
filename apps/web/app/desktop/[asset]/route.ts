const RELEASES_LATEST = 'https://github.com/whoitao/xformula/releases/latest/download';
const RELEASES_PAGE = 'https://github.com/whoitao/xformula/releases';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ asset: 'latest.json' }, { asset: 'releases.json' }];
}

type Asset = 'latest.json' | 'releases.json';

const FALLBACK: Record<Asset, Record<string, unknown>> = {
  'latest.json': {
    version: '0.0.0',
    notes: 'No desktop release yet',
    pub_date: '1970-01-01T00:00:00.000Z',
    platforms: {},
  },
  'releases.json': {
    version: '0.0.0',
    pubDate: '1970-01-01T00:00:00.000Z',
    notes: '',
    downloads: [],
    releasesUrl: RELEASES_PAGE,
  },
};

async function fetchReleaseAsset(asset: Asset): Promise<Record<string, unknown>> {
  const remote = asset === 'latest.json' ? asset : 'desktop.json';
  try {
    const response = await fetch(`${RELEASES_LATEST}/${remote}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return FALLBACK[asset];
    const data = (await response.json()) as Record<string, unknown>;
    if (asset === 'latest.json' && typeof data.version !== 'string') return FALLBACK[asset];
    if (asset === 'releases.json' && (!Array.isArray(data.downloads) || typeof data.version !== 'string')) {
      return FALLBACK[asset];
    }
    return data;
  } catch {
    return FALLBACK[asset];
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  const key: Asset = asset === 'latest.json' ? 'latest.json' : 'releases.json';
  const data = await fetchReleaseAsset(key);
  return new Response(`${JSON.stringify(data, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
