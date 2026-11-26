// Same layering as ledger/web: recommended rules, TypeScript, the framework plugin, then Prettier last so style is
// Prettier's job and ESLint only reports real problems.
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import astro from 'eslint-plugin-astro'
import globals from 'globals'
import ts from 'typescript-eslint'

// The parts of an <a href> value that are an internal path written as text ("/…"): a string, a template, either
// branch of a ternary or a logical, or the left of a "+" join. A call such as href('/x') or pathIn(lang, '/x') is
// the right way, so the walk stops at it.
function plainPaths(node) {
  switch (node?.type) {
    case 'Literal':
      return typeof node.value === 'string' && node.value.startsWith('/') ? [node] : []
    case 'TemplateLiteral':
      return node.quasis[0].value.raw.startsWith('/') ? [node] : []
    case 'JSXExpressionContainer':
      return plainPaths(node.expression)
    case 'ConditionalExpression':
      return [...plainPaths(node.consequent), ...plainPaths(node.alternate)]
    case 'LogicalExpression':
      return [...plainPaths(node.left), ...plainPaths(node.right)]
    case 'BinaryExpression':
      return node.operator === '+' ? plainPaths(node.left) : []
    default:
      return []
  }
}
// Rules of this repo. internal-link: an internal link written as plain text keeps one language, so a Chinese page
// sends readers to the English site. The build check (lang-link, dead-link) catches what lint cannot see.
const local = {
  rules: {
    'internal-link': {
      meta: {
        type: 'problem',
        messages: { plain: 'Internal link as plain text loses the language. Use href() or pathIn().' },
      },
      create: (context) => ({
        JSXAttribute(node) {
          if (node.name.name !== 'href' || node.parent.name?.name !== 'a') return
          for (const n of plainPaths(node.value)) context.report({ node: n, messageId: 'plain' })
        },
      }),
    },
  },
}

export default ts.config(
  { ignores: ['dist/**', '.astro/**', '.wrangler/**', 'design/**', 'research/**', 'questionnaire/**'] },
  js.configs.recommended,
  ts.configs.recommended,
  astro.configs.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  // Comments in the code cannot switch rules off or change them (eslint-disable, /* eslint … */): every exception
  // is a files override below, where a reviewer sees it.
  { linterOptions: { noInlineConfig: true } },
  {
    files: ['**/*.astro'],
    plugins: { local },
    rules: {
      // set:html skips escaping. The one allowed use (structured data) is a files override at the end of this file.
      'astro/no-set-html-directive': 'error',
      'local/internal-link': 'error',
    },
  },
  // The exceptions, each for one file and one reason.
  // Structured data is JSON in a script tag: "<" is escaped there, and its text cannot be set any other way.
  { files: ['src/components/BusinessSchema.astro'], rules: { 'astro/no-set-html-directive': 'off' } },
  // The form check strips control characters from single-line fields: matching them is the point.
  { files: ['src/lib/enquiry.ts'], rules: { 'no-control-regex': 'off' } },
  prettier,
)
