// Lint config for the shared contract (src/). Each app lints its own folder and then runs this one (see apps/*/package.json).
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  // The four libraries copied from the skill are never edited here, so they are not linted here either.
  { ignores: ['src/lib/layout.ts', 'src/lib/match.ts', 'src/lib/mock-api.ts', 'src/lib/validation.ts', 'apps/**', 'node_modules', '.agents/**', '**/dist/**'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
)
