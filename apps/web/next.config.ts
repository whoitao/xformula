import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  experimental: { globalNotFound: true },
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@xformula/ui', '@xformula/core', '@xformula/i18n', '@xformula/formulas'],
};

export default nextConfig;
