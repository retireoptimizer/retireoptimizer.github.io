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
])
