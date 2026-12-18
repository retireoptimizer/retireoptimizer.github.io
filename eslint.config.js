import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  // D7: HiGHS (WebAssembly) is loaded only inside the engine worker. Mirrored by
  // src/engine/optimizer2/importBoundary.test.ts and scripts/checkBundle.mjs.
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    ignores: ['src/engine/optimizer2/**', 'src/engine/worker.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ regex: '^highs([/?].*)?$', message: 'highs may only be imported in src/engine/optimizer2/ and src/engine/worker.ts (D7).' }],
      }],
    },
  },
  // 2027 law-year plan D1: one as-of year per session. App code reads the year only through
  // asOfYear() (src/engine/asOf.ts); a Date year read would drift from the workers and ?asOf.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/engine/asOf.ts', 'src/**/*.test.{ts,tsx}', 'src/**/__*/**', 'src/test/**'],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: "CallExpression[callee.property.name=/^get(UTC)?FullYear$/]",
        message: 'Read the year through asOfYear() from src/engine/asOf.ts (one as-of year per session).',
      }],
    },
  },
])
