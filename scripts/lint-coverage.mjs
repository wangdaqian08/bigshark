// Part of scripts/verify-lint.sh. Asks ESLint about every tracked source file and prints one line per problem:
// - the file is ignored (only design/, research/ and questionnaire/ may be);
// - comments can switch rules there (noInlineConfig is off);
// - a protected rule does not report on code that breaks it, linted AS that file, or reports in its one allowed file.
// Linting real code, not reading the config, also catches a parser or processor swapped for some files.
// Prints nothing when all is well; a crash exits non-zero, which the caller counts as a failure.
import { ESLint } from 'eslint'
import { execSync } from 'node:child_process'

const allowed = {
  'astro/no-set-html-directive': 'src/components/BusinessSchema.astro',
  'no-control-regex': 'src/lib/enquiry.ts',
}
const bad = {
  astro: {
    code: '<a href="/projects/">x</a>\n<div set:html={"x"} />\n',
    rules: ['local/internal-link', 'astro/no-set-html-directive'],
  },
  script: { code: 'export const r = /\\x01/\n', rules: ['no-control-regex'] },
}
const mayIgnore = ['design/', 'research/', 'questionnaire/']

const eslint = new ESLint()
const files = execSync("git ls-files '*.astro' '*.ts' '*.mjs'").toString().split('\n').filter(Boolean)
if (files.length < 20) throw new Error(`only ${files.length} files found: git ls-files did not work`)
for (const f of files) {
  if (await eslint.isPathIgnored(f)) {
    if (!mayIgnore.some((dir) => f.startsWith(dir)))
      console.log(`${f}: ignored by ESLint, so no rule checks it`)
    continue
  }
  const config = await eslint.calculateConfigForFile(f)
  if (config.linterOptions?.noInlineConfig !== true)
    console.log(`${f}: comments can switch rules here (noInlineConfig)`)
  const sample = f.endsWith('.astro') ? bad.astro : bad.script
  const [result] = await eslint.lintText(sample.code, { filePath: f })
  const fired = new Set(result.messages.map((m) => m.ruleId))
  for (const r of sample.rules) {
    const want = allowed[r] !== f
    if (fired.has(r) !== want)
      console.log(`${f}: ${r} ${want ? 'does not fire' : 'fires in its allowed file'}`)
  }
}
