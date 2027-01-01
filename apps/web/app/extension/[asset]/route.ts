import releasesSnapshot from '@/data/extension/releases.json';

// The site is a static export, so the extension manifest cannot be proxied at
// runtime. The extension release workflow writes this snapshot into
// apps/web/data/extension/releases.json (version 0.0.0 = not released yet).
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ asset: 'releases.json' }];
}

export function GET() {
  return new Response(`${JSON.stringify(releasesSnapshot, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
