// Validation for the enquiry form. Kept free of platform code so it can be tested with `npm test`.
import { houseTypes, services, type JobSize } from '../data/site.ts'

export interface Enquiry {
  name: string
  phone: string
  email: string
  suburb: string
  houseType: string
  services: string[]
  message: string
}
export type Parsed = { ok: true; spam: boolean; value: Enquiry } | { ok: false; error: string }

// Errors in the language of the page that sent the form (its hidden `lang` field).
const errors = {
  en: {
    name: 'Please give your name.',
    phone: 'Please give a phone number.',
    email: 'That email address does not look right.',
    suburb: 'Please give your suburb.',
    houseType: 'Please choose a type of home from the list.',
    services: 'Please choose services from the list.',
  },
  zh: {
    name: '请填写姓名。',
    phone: '请填写电话号码。',
    email: '邮箱地址格式不对。',
    suburb: '请填写所在区（suburb）。',
    houseType: '请从列表中选择房屋类型。',
    services: '请从列表中选择服务项目。',
  },
}

// Single-line fields end up in the email subject and headers, so line breaks and control characters are removed.
const line = (v: unknown, max: number) =>
  String(v ?? '')
    // eslint-disable-next-line no-control-regex -- matching control characters is the point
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
  const e = errors[input.lang === 'zh' ? 'zh' : 'en']
  if (!value.name) return { ok: false, error: e.name }
  if (!/\d{6,}/.test(value.phone.replace(/\D/g, ''))) return { ok: false, error: e.phone }
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return { ok: false, error: e.email }
  if (!value.suburb) return { ok: false, error: e.suburb }
  if (value.houseType && !houseTypes.includes(value.houseType)) return { ok: false, error: e.houseType }
  if (new Set(ticked).size > value.services.length) return { ok: false, error: e.services }
  return { ok: true, spam: line(input.company, 10) !== '', value }
}

// The largest job ticked, so he can sort his inbox. Null when nothing was ticked.
export function jobSize(ids: string[]): JobSize | null {
  const sizes = services.filter((s) => ids.includes(s.id)).map((s) => s.size)
  return (['large', 'medium', 'small'] as const).find((z) => sizes.includes(z)) ?? null
}
