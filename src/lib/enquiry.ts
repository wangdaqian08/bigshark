// Validation for the enquiry form. Kept free of platform code so it can be tested with `npm test`.
import { houseTypes, services, type JobSize } from '../data/site.ts'
import { text } from './text.ts'

export interface Enquiry {
  name: string
  phone: string
  email: string
  suburb: string
  houseType: string
  services: string[]
  message: string
}
// The spam trap's field name. People never see the field; bots fill every field. Not a word that browser autofill
// or a password manager knows (company, name, url…), or they would fill it and a real enquiry would be dropped.
export const HONEYPOT = 'hp_field'

type Parsed = { ok: true; spam: boolean; value: Enquiry } | { ok: false; error: string }

// Single-line fields end up in the email subject and headers, so line breaks and control characters are removed.
const line = (v: unknown, max: number) =>
  String(v ?? '')
    // Control characters on purpose: no-control-regex is off for this file in eslint.config.mjs.
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, max)

// `services` is every ticked box (FormData.getAll), so it can be missing, one string or several.
export function parseEnquiry(input: Record<string, unknown>): Parsed {
  const ticked = [input.services ?? []].flat().map((s) => line(s, 40))
  const value: Enquiry = {
    name: line(input.name, 100),
    phone: line(input.phone, 30),
    email: line(input.email, 200),
    suburb: line(input.suburb, 80),
    houseType: line(input.houseType, 20),
    services: services.filter((s) => ticked.includes(s.id)).map((s) => s.id), // list order, no duplicates
    message: String(input.message ?? '')
      .trim()
      .slice(0, 2000),
  }
  // Errors in the language of the page that sent the form (its hidden `lang` field).
  const e = text(input.lang === 'zh' ? 'zh' : 'en').errors.form
  if (!value.name) return { ok: false, error: e.name }
  if (!/\d{6,}/.test(value.phone.replace(/\D/g, ''))) return { ok: false, error: e.phone }
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return { ok: false, error: e.email }
  if (!value.suburb) return { ok: false, error: e.suburb }
  if (value.houseType && !(houseTypes as readonly string[]).includes(value.houseType))
    return { ok: false, error: e.houseType }
  if (new Set(ticked).size > value.services.length) return { ok: false, error: e.services }
  return { ok: true, spam: line(input[HONEYPOT], 10) !== '', value }
}

// The largest job ticked, so he can sort his inbox. Null when nothing was ticked.
export function jobSize(ids: string[]): JobSize | null {
  const sizes = services.filter((s) => ids.includes(s.id)).map((s) => s.size)
  return (['large', 'medium', 'small'] as const).find((z) => sizes.includes(z)) ?? null
}
