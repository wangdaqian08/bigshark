// Photo rules for the enquiry form, shared by the page (early warning) and the function (the real check).
// Returns a problem code; the message is errors.photos.<code> in the locale files.
import { PHOTO_MAX } from './limits.ts'

export { PHOTO_MAX }
export type PhotoProblem = 'tooMany' | 'notImage' | 'tooBig'

export function checkPhotos(files: { type: string; size: number }[]): PhotoProblem | null {
  if (files.length > PHOTO_MAX.count) return 'tooMany'
  if (files.some((f) => !f.type.startsWith('image/'))) return 'notImage'
  if (files.reduce((sum, f) => sum + f.size, 0) > PHOTO_MAX.totalMB * 1024 * 1024) return 'tooBig'
  return null
}
