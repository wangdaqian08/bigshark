// Site facts and data, from the builder's answers (docs/builder-answers-2026-11-23.md). All visible text is in src/locales/*.json.

export const site = {
  brand: 'Big Shark Buildings',
  brandZh: '大鲨鱼施工公司',
  company: 'Big Shark Buildings Pty Ltd',
  // While true every page carries noindex, so mock content cannot reach Google. Set to false at launch.
  skeleton: true,
  styleSwitcher: true, // style buttons at the bottom of every page, while the look is being chosen
  // Cloudflare Turnstile, the form's spam check. Stand-in: Cloudflare's public test key, which always passes (see
  // launchTodo). The secret is TURNSTILE_SECRET in the Cloudflare Pages settings, never in the code.
  turnstileSiteKey: '1x00000000000000000000AA',
  builder: 'Collin',
  licence: '235778C',
  abn: '86 696 903 189',
  phone: '0431 888 288',
  // His email is not shown on the site; enquiries reach it through the form (ENQUIRY_TO at deploy time).
}

export const nav = [
  { id: 'bathrooms', href: '/bathroom-renovations/' },
  { id: 'projects', href: '/projects/' },
  { id: 'houses', href: '/design-and-approvals/' },
  { id: 'contact', href: '/contact/' },
] as const

// The value the form sends and the email shows. The label is houseTypes.<value> in the locale files.
export const houseTypes = ['House', 'Terrace', 'Apartment', 'Other'] as const

// Enquiry services, largest job first. The size only sorts enquiries in his inbox; visitors never see it.
// The label is services.<id> in the locale files.
export type JobSize = 'large' | 'medium' | 'small'
export const services: { id: string; size: JobSize }[] = [
  { id: 'house', size: 'large' },
  { id: 'new-bathroom', size: 'large' },
  { id: 'full', size: 'large' },
  { id: 'kitchen', size: 'large' },
  { id: 'move', size: 'medium' },
  { id: 'refresh', size: 'medium' },
  { id: 'lighting', size: 'small' },
]

// An area page is only published for a suburb where he has done real work. Difficulties come from his answers.
// Text: areas.<slug> (housing, and project when there is a real job) and difficulties.<id> in the locale files.
export interface Area {
  slug: string
  /** The suburb name stays in English on both languages, as Sydney's Chinese readers write it. */
  name: string
  difficulties: string[]
}
const oldHouse = ['asbestos', 'pipes', 'framing', 'waterproofing']
export const areas: Area[] = [
  { slug: 'newtown', name: 'Newtown', difficulties: ['heritage', 'oldNew', 'propping', 'asbestos', 'pipes'] },
  { slug: 'ryde', name: 'Ryde', difficulties: oldHouse },
  // shortcut: chosen to cover Ku-ring-gai, one of his four focus councils; he named no job here. Confirm before launch.
  { slug: 'st-ives', name: 'St Ives', difficulties: oldHouse },
]

export const areaPath = (a: Area) => `/bathroom-renovations-${a.slug}/`

// Business facts for search engines (structured data on the home and contact pages).
// null = not known yet: left out of the page until filled in (see launchTodo).
export const listing = {
  councils: ['City of Ryde', 'Ku-ring-gai Council', 'Inner West Council', 'City of Sydney'],
  locality: null as string | null, // suburb of the business address
  postcode: null as string | null,
  googleBusinessUrl: null as string | null,
}

// Open before launch: facts and content we do not have yet. The pages use stand-ins until then.
// While this list is not empty, turning `skeleton` off stops the build, so no stand-in reaches Google.
export const launchTodo: string[] = [
  'Projects: Maroubra and Ashfield text (projects.items.* in the locale files) and photos',
  'Photos still to come: the hero photo and its line drawing (src/views/Home.astro), the builder portrait, the curve set-out and framing photos, and before/after pairs for the projects slider',
  'Share image: replace public/og.jpg (a crop of the mock photo) with his own photo, 1200 x 630, and update og:image:alt in src/layouts/Base.astro (now the hero photo alt) to describe it',
  'Area St Ives: confirm he wants a page for it (see areas above)',
  'Turnstile: create a widget for bigshark.com.au in his Cloudflare account; put its site key in site.turnstileSiteKey and its secret in the Pages setting TURNSTILE_SECRET (production). After launch a test secret is refused ("not set up"); preview deployments keep the test secret with ENQUIRY_DEMO=1. Builds on Cloudflare (CF_PAGES=1) carry the real site key, so also add the <project>.pages.dev preview hostname to the widget',
  'Business address: suburb and postcode (listing.locality, listing.postcode)',
  'Google Business Profile: create it with the same name and phone as the site, then set listing.googleBusinessUrl',
]
if (!site.skeleton && launchTodo.length) {
  throw new Error(
    `Not ready to launch. Still open in src/data/site.ts launchTodo:\n- ${launchTodo.join('\n- ')}`,
  )
}
