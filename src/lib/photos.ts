// Photo rules for the enquiry form, shared by the page (early warning) and the function (the real check).
// The mail provider allows 40 MB per email after Base64 (+33%), so 25 MB of photos leaves room.
export const PHOTO_MAX = { count: 5, totalMB: 25 }

export function checkPhotos(
  files: { type: string; size: number }[],
  lang: 'en' | 'zh' = 'en',
): string | null {
  const zh = lang === 'zh'
  if (files.length > PHOTO_MAX.count)
    return zh ? `最多选 ${PHOTO_MAX.count} 张照片。` : `Please choose up to ${PHOTO_MAX.count} photos.`
  if (files.some((f) => !f.type.startsWith('image/')))
    return zh ? '只能上传照片。' : 'Only photos can be attached.'
  if (files.reduce((sum, f) => sum + f.size, 0) > PHOTO_MAX.totalMB * 1024 * 1024)
    return zh
      ? `照片总大小超过 ${PHOTO_MAX.totalMB} MB，请少选几张。`
      : `The photos add up to more than ${PHOTO_MAX.totalMB} MB. Please choose fewer.`
  return null
}
