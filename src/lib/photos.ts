// Photo rules for the enquiry form, shared by the page (early warning) and the function (the real check).
// Returns a problem code; the message is errors.photos.<code> in the locale files.

// The mail provider allows 40 MB per email after Base64 (+33%), so 25 MB of photos leaves room.
export const PHOTO_MAX = { count: 5, totalMB: 25 }

type PhotoProblem = 'tooMany' | 'notImage' | 'tooBig'

// Some browsers send no type for an image they cannot show, e.g. an iPhone HEIC photo on Windows or Android.
// Then the extension decides. A type that is given and is not an image is still refused.
const IMAGE_EXT = /\.(jpe?g|png|gif|webp|heic|heif|avif|bmp|tiff?)$/i
const isImage = (f: { type: string; name?: string }) =>
  f.type ? f.type.startsWith('image/') : IMAGE_EXT.test(f.name ?? '')

export function checkPhotos(files: { type: string; size: number; name?: string }[]): PhotoProblem | null {
  if (files.length > PHOTO_MAX.count) return 'tooMany'
  if (!files.every(isImage)) return 'notImage'
  if (files.reduce((sum, f) => sum + f.size, 0) > PHOTO_MAX.totalMB * 1024 * 1024) return 'tooBig'
  return null
}
