// Photo rules for the enquiry form, shared by the page (early warning) and the function (the real check).
// Returns a problem code; the message is errors.photos.<code> in the locale files.

// The mail provider allows 40 MB per email after Base64 (+33%), so 25 MB of photos leaves room.
export const PHOTO_MAX = { count: 5, totalMB: 25 }

type PhotoProblem = 'tooMany' | 'notImage' | 'tooBig'

export function checkPhotos(files: { type: string; size: number }[]): PhotoProblem | null {
  if (files.length > PHOTO_MAX.count) return 'tooMany'
  if (files.some((f) => !f.type.startsWith('image/'))) return 'notImage'
  if (files.reduce((sum, f) => sum + f.size, 0) > PHOTO_MAX.totalMB * 1024 * 1024) return 'tooBig'
  return null
}
