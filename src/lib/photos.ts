// Photo rules for the enquiry form, shared by the page (early warning) and the function (the real check).
// The mail provider allows 40 MB per email after Base64 (+33%), so 25 MB of photos leaves room.
import { pick } from './text.ts'
import errors from '../text/errors.ts'

export const PHOTO_MAX = { count: 5, totalMB: 25 }

export function checkPhotos(
  files: { type: string; size: number }[],
  lang: 'en' | 'zh' = 'en',
): string | null {
  const t = pick(lang, errors.photos, { count: PHOTO_MAX.count, mb: PHOTO_MAX.totalMB })
  if (files.length > PHOTO_MAX.count) return t.tooMany
  if (files.some((f) => !f.type.startsWith('image/'))) return t.notImage
  if (files.reduce((sum, f) => sum + f.size, 0) > PHOTO_MAX.totalMB * 1024 * 1024) return t.tooBig
  return null
}
