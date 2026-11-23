// Stops the build when one language of a text was changed and the other was forgotten.
// Reads every { en, zh } item in src/text/*.ts and src/data/site.ts and compares it with src/text/i18n.lock.json.
//
//   node scripts/i18n-lock.ts                   check (runs first in `npm run build`)
//   node scripts/i18n-lock.ts --write           check, then record the current text (the commit hook does this)
//   node scripts/i18n-lock.ts --confirm <key>…  accept a change to one language only (a typo fix), then record
//   node scripts/i18n-lock.ts --ci              check, and also fail if the record is out of date (CI)
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { collect, compare, makeLock, type Entry, type Problem } from '../src/lib/text.ts'

const ROOT = join(import.meta.dirname, '..')
const TEXT = join(ROOT, 'src/text')
const LOCK = join(TEXT, 'i18n.lock.json')
const args = process.argv.slice(2)
const confirmIdx = args.indexOf('--confirm')
const confirmed = confirmIdx >= 0 ? args.slice(confirmIdx + 1) : []
const write = args.includes('--write') || confirmIdx >= 0
const ci = args.includes('--ci')

const entries: Entry[] = []
const problems: Problem[] = []
const add = (tree: unknown, prefix: string, strict: boolean) => {
  const r = collect(tree, prefix, strict)
  entries.push(...r.entries)
  problems.push(...r.problems)
}
// Text modules hold only text, so a string with no language is an error there. site.ts also holds data.
for (const file of readdirSync(TEXT)
  .filter((f) => f.endsWith('.ts'))
  .sort())
  add((await import(join(TEXT, file))).default, file.replace(/\.ts$/, ''), true)
const siteData = await import(join(ROOT, 'src/data/site.ts'))
for (const name of Object.keys(siteData).sort()) add(siteData[name], `site.${name}`, false)

const lock: Record<string, string> = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : {}
problems.push(...compare(entries, lock, confirmed))

if (problems.length) {
  console.error(`\nText check failed: ${problems.length} problem(s).\n`)
  for (const p of problems) console.error(`  ${p.key}: ${p.message}`)
  console.error(
    '\nChange the other language too. If only one language needed the change (a typo fix), run:\n' +
      `  npm run i18n:confirm -- ${problems.map((p) => p.key).join(' ')}\n`,
  )
  process.exit(1)
}

const next = JSON.stringify(makeLock(entries), null, 2) + '\n'
const current = existsSync(LOCK) ? readFileSync(LOCK, 'utf8') : ''
if (write) {
  if (next !== current) writeFileSync(LOCK, next)
  console.log(`Text check passed. ${entries.length} texts recorded in src/text/i18n.lock.json.`)
} else if (ci && next !== current) {
  console.error('src/text/i18n.lock.json is out of date. Run `npm run i18n:lock` and commit the file.')
  process.exit(1)
} else {
  console.log(`Text check passed: ${entries.length} texts, each in English and Chinese.`)
}
