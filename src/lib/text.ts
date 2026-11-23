// Every piece of visible text is one item that holds both languages: { en, zh }.
// Delete the item and both go; leave one language out and the build stops (scripts/i18n-lock.ts).
import type { Lang } from './i18n.ts'

export type Text = { en: string; zh: string }

// Strings under these keys are data (ids, links), not text, so they need no translation.
const DATA_KEYS = new Set(['id', 'fears', 'href', 'size', 'value', 'slug'])

const isText = (v: unknown): v is Text =>
  typeof v === 'object' &&
  v !== null &&
  typeof (v as Text).en === 'string' &&
  typeof (v as Text).zh === 'string'
const isHalf = (v: unknown) =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && ('en' in v || 'zh' in v)

type Picked<T> = T extends Text ? string : T extends object ? { [K in keyof T]: Picked<T[K]> } : T

// The tree in one language: each { en, zh } becomes a string, with {placeholders} filled from `vars`.
// Stops on text written in one language only, or in none.
export function pick<T>(lang: Lang, tree: T, vars: Record<string, string | number> = {}): Picked<T> {
  const walk = (v: unknown, p: string, key: string): unknown => {
    if (isText(v)) return fill(v[lang], vars)
    if (isHalf(v)) throw new Error(`Text at ${p} has only one language. Write it as { en, zh }.`)
    if (typeof v === 'string' && !DATA_KEYS.has(key))
      throw new Error(`Text at ${p} has no language. Write it as { en, zh }.`)
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${p}.${i}`, key))
    if (typeof v === 'object' && v !== null && typeof v !== 'function')
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, p ? `${p}.${k}` : k, k)]))
    return v
  }
  return walk(tree, '', '') as Picked<T>
}

// Puts values into a text: fill('In {name}', { name: 'Ryde' }) -> 'In Ryde'.
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))

export type Entry = { key: string; en: string; zh: string }
export type Problem = { key: string; message: string }

// Every { en, zh } item in a tree, with its path as the key. `strict` also reports strings with no language.
export function collect(tree: unknown, prefix: string, strict: boolean) {
  const entries: Entry[] = []
  const problems: Problem[] = []
  const walk = (v: unknown, p: string, key: string) => {
    if (isText(v)) return void entries.push({ key: p, en: v.en, zh: v.zh })
    if (isHalf(v)) return void problems.push({ key: p, message: 'only one language' })
    if (typeof v === 'string' && strict && !DATA_KEYS.has(key))
      return void problems.push({ key: p, message: 'no language: write it as { en, zh }' })
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${p}.${i}`, key))
    else if (typeof v === 'object' && v !== null)
      for (const [k, x] of Object.entries(v)) walk(x, `${p}.${k}`, k)
  }
  walk(tree, prefix, '')
  return { entries, problems }
}

// Short fingerprint of a text (FNV-1a), so the lock file stays small and readable.
export const hash = (s: string) => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(16).padStart(8, '0')
}
export const lockValue = (e: Entry) => `${hash(e.en)} ${hash(e.zh)}`

// The rule: a pair seen in the lock is fine; a pair that is new in both languages is fine.
// If one language is still as it was in the lock but the other is new, the other was changed alone.
// Matched by content, not position, so moving or deleting items is never reported.
export function compare(entries: Entry[], lock: Record<string, string>, confirmed: string[] = []) {
  const pairs = new Set(Object.values(lock))
  const enSeen = new Set([...pairs].map((v) => v.split(' ')[0]))
  const zhSeen = new Set([...pairs].map((v) => v.split(' ')[1]))
  const problems: Problem[] = []
  for (const e of entries) {
    if (confirmed.includes(e.key) || pairs.has(lockValue(e))) continue
    if (enSeen.has(hash(e.en))) problems.push({ key: e.key, message: 'Chinese changed, English did not' })
    else if (zhSeen.has(hash(e.zh)))
      problems.push({ key: e.key, message: 'English changed, Chinese did not' })
  }
  return problems
}

export const makeLock = (entries: Entry[]) =>
  Object.fromEntries(entries.map((e) => [e.key, lockValue(e)]).sort(([a], [b]) => (a < b ? -1 : 1)))
