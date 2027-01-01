import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@xformula/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      '@xformula/formulas': path.resolve(__dirname, 'packages/formulas/src/index.ts'),
      '@xformula/i18n': path.resolve(__dirname, 'packages/i18n/src/index.ts'),
    },
  },
  test: {
    include: ['packages/**/*.test.ts', 'apps/web/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
  },
});
