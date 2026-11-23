// Same layering as ledger/web: recommended rules, TypeScript, the framework plugin, then Prettier last so style is
// Prettier's job and ESLint only reports real problems.
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import astro from 'eslint-plugin-astro'
import globals from 'globals'
import ts from 'typescript-eslint'

export default ts.config(
  { ignores: ['dist/**', '.astro/**', '.wrangler/**', 'design/**', 'research/**', 'questionnaire/**'] },
  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  prettier,
)
