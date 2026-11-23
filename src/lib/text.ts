// All visible text lives in src/locales/en.json and src/locales/zh.json, under the same keys.
// text(lang) gives one language. Site facts fill {placeholders}, and a key that does not exist stops the build.
// scripts/i18n-lock.ts checks that the two files match and that no language was changed alone.
import en from '../locales/en.json' with { type: 'json' }
import zh from '../locales/zh.json' with { type: 'json' }
import { site } from '../data/site.ts'
import { PHOTO_MAX } from './limits.ts'
import type { Lang } from './i18n.ts'

export type Locale = typeof en
export const locales: Record<Lang, Locale> = { en, zh }

// Puts values into a text: fill('In {name}', { name: 'Ryde' }) -> 'In Ryde'. Unknown placeholders stay.
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))

// Values every text may use, so the JSON files hold no code.
const facts = (lang: Lang) => ({
  brand: lang === 'zh' ? site.brandZh : site.brand, // the name a reader of that language uses
  company: site.company,
  builder: site.builder,
  licence: site.licence,
  abn: site.abn,
  phone: site.phone,
  insurance: locales[lang].site.insurance,
  count: PHOTO_MAX.count,
  mb: PHOTO_MAX.totalMB,
})

// Keys a framework may probe on any object; they are not text, so asking for them is not an error.
const PROBES = new Set(['then', 'toJSON', 'constructor', 'asymmetricMatch', '$$typeof'])

// One language of the text, with placeholders filled from site facts and `vars`.
// Reading a key that is not in the file throws, so a typo or a deleted key fails the build instead of showing blank.
// Use `'key' in t` for text that only some items have.
export function text(lang: Lang, vars: Record<string, string | number> = {}): Locale {
  const all = { ...facts(lang), ...vars }
  const guard = (v: unknown, path: string): unknown => {
    if (typeof v === 'string') return fill(v, all)
    if (v === null || typeof v !== 'object') return v
    return new Proxy(v, {
      get(target, key, receiver) {
        const x = Reflect.get(target, key, receiver)
        if (typeof key === 'symbol' || typeof x === 'function') return x
        if (key in target) return guard(x, `${path}.${key}`)
        if (PROBES.has(key)) return undefined
        throw new Error(`Text key "${path}.${key}" is not in src/locales/${lang}.json.`)
      },
    })
  }
  return guard(locales[lang], lang) as Locale
}

// ---- Checks used by scripts/i18n-lock.ts ----

// Every text in a locale as "dotted.key" -> string. Arrays use the index: faqs.0.1
export function flatten(tree: unknown, prefix = '', out: Record<string, unknown> = {}) {
  if (tree !== null && typeof tree === 'object')
    for (const [k, v] of Object.entries(tree)) flatten(v, prefix ? `${prefix}.${k}` : k, out)
  else out[prefix] = tree
  return out
}

export type Problem = { key: string; message: string }

// Short fingerprint of a text (FNV-1a), so the lock file stays small and readable.
export const hash = (s: string) => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(16).padStart(8, '0')
}
const placeholders = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(' ')

// The rules. `lock` holds "enHash zhHash" per key from the last commit. Returns the problems and the new lock.
export function check(
  enTree: unknown,
  zhTree: unknown,
  lock: Record<string, string>,
  confirmed: string[] = [],
) {
  const e = flatten(enTree)
  const z = flatten(zhTree)
  const problems: Problem[] = []
  const next: Record<string, string> = {}
  for (const key of [...new Set([...Object.keys(e), ...Object.keys(z)])].sort()) {
    const a = e[key]
    const b = z[key]
    if (!(key in z)) problems.push({ key, message: 'only in en.json' })
    else if (!(key in e)) problems.push({ key, message: 'only in zh.json' })
    else if (typeof a !== 'string' || typeof b !== 'string' || !a.trim() || !b.trim())
      problems.push({ key, message: 'empty, or not text' })
    else {
      if (placeholders(a) !== placeholders(b))
        problems.push({
          key,
          message: `placeholders differ: en "${placeholders(a) || 'none'}", zh "${placeholders(b) || 'none'}"`,
        })
      next[key] = `${hash(a)} ${hash(b)}`
      const old = lock[key]?.split(' ')
      if (old && !confirmed.includes(key)) {
        const enChanged = old[0] !== hash(a)
        const zhChanged = old[1] !== hash(b)
        if (enChanged && !zhChanged) problems.push({ key, message: 'English changed, Chinese did not' })
        if (zhChanged && !enChanged) problems.push({ key, message: 'Chinese changed, English did not' })
      }
    }
  }
  return { problems, lock: next }
}
