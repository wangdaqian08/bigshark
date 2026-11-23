// Site facts, from the builder's answers (docs/builder-answers-2026-11-23.md). Values in [brackets] are still waiting on him.

export const site = {
  brand: 'Big Shark Buildings',
  brandZh: '大鲨鱼施工公司',
  company: 'Big Shark Buildings Pty Ltd',
  tagline: 'Bathroom renovations · Sydney',
  // While true every page carries noindex, so mock content cannot reach Google. Set to false at launch.
  skeleton: true,
  styleSwitcher: true, // style buttons at the bottom of every page, while the look is being chosen
  builder: 'Collin',
  licence: '235778C',
  abn: '86 696 903 189',
  phone: '0431 888 288',
  // His email is not shown on the site; enquiries reach it through the form (ENQUIRY_TO at deploy time).
  channels: 'Call, text, WeChat or WhatsApp',
  languages: 'English and Mandarin',
  hours: 'Weekdays and Saturday, daytime',
  insurance: '$10 million public liability',
}

export const nav = [
  { href: '/bathroom-renovations/', label: 'Bathrooms' },
  { href: '/projects/', label: 'Projects' },
  { href: '/design-and-approvals/', label: 'Houses' },
  { href: '/contact/', label: 'Contact' },
]

export const houseTypes = ['House', 'Terrace', 'Apartment', 'Other']

// Enquiry services, largest job first. The size only sorts enquiries in his inbox; visitors never see it.
export type JobSize = 'large' | 'medium' | 'small'
export const services: { id: string; label: string; size: JobSize }[] = [
  { id: 'house', label: 'A new house, extension or knock-down rebuild', size: 'large' },
  { id: 'new-bathroom', label: 'A new bathroom or ensuite', size: 'large' },
  { id: 'full', label: 'Full renovation of an existing bathroom', size: 'large' },
  { id: 'kitchen', label: 'Kitchen renovation', size: 'large' },
  { id: 'move', label: 'Moving pipes, drains or the layout', size: 'medium' },
  { id: 'refresh', label: 'New tiles and fittings, same layout', size: 'medium' },
  { id: 'lighting', label: 'Lights, exhaust fan or heated towel rail', size: 'small' },
]

export interface Area {
  slug: string
  name: string
  housing: string
  /** A real job in the suburb, in two or three sentences. */
  project?: string
  difficulties: { title: string; text: string }[]
}

// An area page is only published for a suburb where he has done real work. Difficulties come from his answers.
const oldHouse = [
  {
    title: 'Asbestos',
    text: 'Older homes can have asbestos behind tiles and in wall sheets. If it turns up, I stop, tell you, and give you options with prices before anything else happens.',
  },
  {
    title: 'Old pipes and wiring',
    text: 'Tired pipes and faulty wiring show up once the walls are open. Same rule: you get the options and the prices, and you decide.',
  },
  {
    title: 'Framing that has had its day',
    text: 'Old studs and joists sometimes need new timber beside them. If that moves the finish date, you hear it from me early, with a new date.',
  },
  {
    title: 'Waterproofing',
    text: 'I never save on it. Where the code asks for less, such as basements, I would rather do more.',
  },
]
export const areas: Area[] = [
  {
    slug: 'newtown',
    name: 'Newtown',
    housing: 'terraces and old houses in a heritage conservation area',
    project:
      'An extension to a very old house in the heritage conservation area, under way now. Design, council approval and the build are all mine.',
    difficulties: [
      {
        title: 'Heritage rules',
        text: 'Council sets what a house in a conservation area may look like. The work is getting the most out of the site while meeting those rules.',
      },
      {
        title: 'Old meets new',
        text: 'New work has to sit with a very old house so the join does not show, inside or out.',
      },
      {
        title: 'Holding up the old house',
        text: 'The old house is propped and its footings strengthened while new work goes on beside it.',
      },
      ...oldHouse.slice(0, 2),
    ],
  },
  {
    slug: 'ryde',
    name: 'Ryde',
    housing: 'family houses',
    difficulties: oldHouse,
    project:
      'A knock-down rebuild: design, approvals, construction and interior design, all managed by me. It sold for a suburb record in 2026.',
  },
  // shortcut: chosen to cover Ku-ring-gai, one of his four focus councils; he named no job here. Confirm before launch.
  { slug: 'st-ives', name: 'St Ives', housing: 'family houses', difficulties: oldHouse },
]

export const areaPath = (a: Area) => `/bathroom-renovations-${a.slug}/`
