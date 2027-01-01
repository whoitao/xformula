export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://xformula.whoitao.top').replace(
  /\/+$/,
  ''
);

export function absoluteUrl(path: string): string {
  if (!path || path === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
