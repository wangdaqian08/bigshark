// The builder's photos (src/assets/photos) and the boxes they fill. Alt text: `photos` in the locale files.
// shortcut: photos are spread over the boxes without matching each job's suburb (owner's call, 2026-11-28); swap in each job's own photos as they come.
import type { ImageMetadata } from 'astro'
import en from '../locales/en.json' with { type: 'json' }

export type PhotoName = keyof typeof en.photos

const files = import.meta.glob<ImageMetadata>('../assets/photos/*.jpg', { eager: true, import: 'default' })

// A name with alt text but no file stops the build.
export function photo(name: PhotoName): ImageMetadata {
  const file = files[`../assets/photos/${name}.jpg`]
  if (!file) throw new Error(`No file src/assets/photos/${name}.jpg for photos.${name}`)
  return file
}

// Which photo goes where follows the owner's three groups (2026-11-28):
// whole rooms and houses for main photos and the Ryde house; art (rooms) and line close-ups for details;
// abstract art (only stairs or the skylight) only where the page talks about craft. Uncategorised photos fill the gaps.

// Projects page: the photos in each case's carousel, in viewing order. The first is the main photo; the home cards reuse it.
export const projectPhotos: Record<string, [PhotoName, ...PhotoName[]]> = {
  newtown: ['rozelle-kitchen-1', 'rozelle-bedroom-1', 'rozelle-bathroom-1', 'paramatta-wine-bar-1'],
  // Ryde walks from outside in. Abstract stair shots stay out: this case talks about the whole house, not the craft.
  ryde: [
    'ryde-facade-1',
    'ryde-backyard-1',
    'ryde-pool-1',
    'ryde-open-plan-1',
    'ryde-living-room-1',
    'ryde-living-room-2',
    'ryde-kitchen-1',
    'ryde-kitchen-2',
    'ryde-pantry-1',
    'ryde-wine-bar-1',
    'ryde-media-room-1',
    'ryde-stairs-2',
    'ryde-stairs-1',
    'ryde-bathroom-1',
    'ryde-bathroom-2',
  ],
  maroubra: ['maroubra-kitchen-3', 'maroubra-living-room-2', 'maroubra-bathroom-1', 'maroubra-kitchen-1'],
  ashfield: ['ashfield-open-plan-1', 'ashfield-hallway-1', 'dundas-bathroom-1', 'paramatta-kitchen-1'],
}

// Area pages ("Bathroom renovations in …"): a bathroom each, in clearly different styles. Repeats with other pages are fine.
export const areaPhotos: Record<string, PhotoName> = {
  newtown: 'rozelle-bathroom-1',
  ryde: 'ryde-bathroom-1',
  'st-ives': 'paramatta-bathroom-1',
}

// "Look closely", in the order of home.details: curves (abstract art), waterproofing, small rooms (close-ups).
export const closePhotos: PhotoName[] = ['ryde-stairs-3', 'ryde-bathroom-2', 'paramatta-bathroom-1']

// Design and approvals page.
export const curveFinishPhoto: PhotoName = 'ryde-stairs-6'
// "A whole house in Ryde" carousel: the house as a whole, outside then in. The full set (rooms, bathrooms) is on Projects.
export const rydePhotos: PhotoName[] = [
  'ryde-facade-1',
  'ryde-backyard-1',
  'ryde-pool-1',
  'ryde-open-plan-1',
  'ryde-living-room-1',
  'ryde-living-room-2',
]
