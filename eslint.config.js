// Lint för React, hooks och TypeScript. Kör med `npm run lint`.
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'test-results', '.lighthouseci']),
  {
    files: ['src/**/*.{ts,tsx}', '*.config.ts', 'scripts/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    // Contextfilerna exporterar hooks och hjälpfunktioner bredvid sin provider
    files: ['src/context/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    files: ['tests/**/*.js', 'eslint.config.js'],
    extends: [js.configs.recommended],
    // Testerna kör också kod i webbläsaren via page.evaluate
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
])
