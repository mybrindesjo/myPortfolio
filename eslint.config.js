// Lint för React och hooks. Kör med `npm run lint`.
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'test-results', '.lighthouseci']),
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    // Contextfilerna exporterar hooks och hjälpfunktioner bredvid sin provider
    files: ['src/chat.jsx', 'src/settings.jsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    files: ['tests/**/*.js', '*.config.js'],
    extends: [js.configs.recommended],
    // Testerna kör också kod i webbläsaren via page.evaluate
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
])
