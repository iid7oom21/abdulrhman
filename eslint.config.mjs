import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['**/node_modules/', 'dist/', '.render-site/', 'coverage/']),
  {
    files: [
      'src/**/*.{ts,tsx}',
      'vite.config.ts',
      'vitest.config.ts',
      'vitest.setup.ts',
    ],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
  {
    files: ['src/**/*.{ts,tsx}', 'vitest.setup.ts'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: [
      '*.mjs',
      'deploy/render/**/*.{js,mjs,cjs}',
      'scripts/**/*.{js,mjs,cjs}',
      'server/ai-dialogue/src/**/*.js',
      'server/ai-dialogue/tests/**/*.{js,cjs}',
    ],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  }
);
