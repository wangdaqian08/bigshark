// Photo rules for the enquiry form, shared by the page (early warning) and the function (the real check).
// Returns a problem code; the message is errors.photos.<code> in the locale files.

// The function holds the photos, their Base64 (+33%) and the email body in memory at once, and a Worker has 128 MB:
// 10 MB of photos peaks near 50 MB. The page shrinks large photos before upload, so 5 phone photos fit.
export const PHOTO_MAX = { count: 5, totalMB: 10 }

type PhotoProblem = 'tooMany' | 'notImage' | 'tooBig'

// Some browsers give no type for an image they cannot show, e.g. an iPhone HEIC photo on Windows or Android: the page
// sees "", and the server sees application/octet-stream (what the browser sends for a file with no type).
// Then the extension decides. A type that is given and is not an image is still refused.
const IMAGE_EXT = /\.(jpe?g|png|gif|webp|heic|heif|avif|bmp|tiff?)$/i
const NO_TYPE = ['', 'application/octet-stream']
const isImage = (f: { type: string; name?: string }) =>
  NO_TYPE.includes(f.type) ? IMAGE_EXT.test(f.name ?? '') : f.type.startsWith('image/')

export function checkPhotos(files: { type: string; size: number; name?: string }[]): PhotoProblem | null {
  if (files.length > PHOTO_MAX.count) return 'tooMany'
  if (!files.every(isImage)) return 'notImage'
  if (files.reduce((sum, f) => sum + f.size, 0) > PHOTO_MAX.totalMB * 1024 * 1024) return 'tooBig'
  return null
}
