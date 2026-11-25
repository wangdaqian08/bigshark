// Same layering as ledger/web: recommended rules, TypeScript, the framework plugin, then Prettier last so style is
// Prettier's job and ESLint only reports real problems.
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import astro from 'eslint-plugin-astro'
import globals from 'globals'
import ts from 'typescript-eslint'

const LINK = "JSXOpeningElement[name.name='a'] > JSXAttribute[name.name='href']"

export default ts.config(
  { ignores: ['dist/**', '.astro/**', '.wrangler/**', 'design/**', 'research/**', 'questionnaire/**'] },
  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    files: ['**/*.astro'],
    rules: {
      // set:html skips escaping. The one allowed use (structured data) carries a disable comment saying why.
      'astro/no-set-html-directive': 'error',
      // An internal link written as plain text keeps one language, so a Chinese page sends readers to the English
      // site. Write it with href() or pathIn(). The build check (lang-link, dead-link) catches what slips through.
      'no-restricted-syntax': [
        'error',
        ...[
          `${LINK} > Literal[value=/^\\//]`,
          `${LINK} > JSXExpressionContainer > Literal[value=/^\\//]`,
          `${LINK} > JSXExpressionContainer > TemplateLiteral > TemplateElement:first-child[value.raw=/^\\//]`,
        ].map((selector) => ({
          selector,
          message: 'Internal link as plain text loses the language. Use href() or pathIn().',
        })),
      ],
    },
  },
  prettier,
)
