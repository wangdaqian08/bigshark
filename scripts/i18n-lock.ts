// Stops the build when the two language files do not match, or one language was changed and the other forgotten.
// Compares src/locales/en.json and zh.json key by key, and with src/locales/i18n.lock.json (the last recorded text).
//
//   node scripts/i18n-lock.ts                   check (runs first in `npm run build`)
//   node scripts/i18n-lock.ts --write           check, then record the current text (the commit hook does this)
//   node scripts/i18n-lock.ts --confirm <key>…  accept a change to one language only (a typo fix), then record
//   node scripts/i18n-lock.ts --ci              check, and also fail if the record is out of date (CI)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { check } from '../src/lib/text.ts'

const DIR = join(import.meta.dirname, '../src/locales')
const LOCK = join(DIR, 'i18n.lock.json')
const read = (f: string) => JSON.parse(readFileSync(join(DIR, f), 'utf8'))
const args = process.argv.slice(2)
const confirmIdx = args.indexOf('--confirm')
const confirmed = confirmIdx >= 0 ? args.slice(confirmIdx + 1) : []
const write = args.includes('--write') || confirmIdx >= 0

const current = existsSync(LOCK) ? readFileSync(LOCK, 'utf8') : ''
const { problems, lock } = check(
  read('en.json'),
  read('zh.json'),
  current ? JSON.parse(current) : {},
  confirmed,
)

if (problems.length) {
  console.error(`\nText check failed: ${problems.length} problem(s).\n`)
  for (const p of problems) console.error(`  ${p.key}: ${p.message}`)
  console.error(
    '\nFix the other language file too. If only one language needed the change (a typo fix), run:\n' +
      `  npm run i18n:confirm -- ${problems.map((p) => p.key).join(' ')}\n`,
  )
  process.exit(1)
}

const count = Object.keys(lock).length
const next = JSON.stringify(lock, null, 2) + '\n'
if (write) {
  if (next !== current) writeFileSync(LOCK, next)
  console.log(`Text check passed. ${count} texts recorded in src/locales/i18n.lock.json.`)
} else if (args.includes('--ci') && next !== current) {
  console.error('src/locales/i18n.lock.json is out of date. Run `npm run i18n:lock` and commit the file.')
  process.exit(1)
} else {
  console.log(`Text check passed: ${count} texts, the same keys in en.json and zh.json.`)
}
