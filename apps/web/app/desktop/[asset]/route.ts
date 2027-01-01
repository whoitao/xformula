import latestSnapshot from '@/data/desktop/latest.json';
import releasesSnapshot from '@/data/desktop/releases.json';

// The site is a static export, so the manifests cannot be proxied at runtime.
// The desktop release workflow writes these snapshots into apps/web/data/desktop/
// (latest.json = Tauri updater manifest, releases.json = download page manifest).
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ asset: 'latest.json' }, { asset: 'releases.json' }];
}

const SNAPSHOTS = {
  'latest.json': latestSnapshot as Record<string, unknown>,
  'releases.json': releasesSnapshot as Record<string, unknown>,
} as const;

export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  const data = asset === 'latest.json' ? SNAPSHOTS['latest.json'] : SNAPSHOTS['releases.json'];
  return new Response(`${JSON.stringify(data, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
