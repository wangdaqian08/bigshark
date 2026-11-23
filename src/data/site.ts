// One place for everything that is still a placeholder. Values in [brackets] are waiting on the builder.

export const site = {
  brand: 'Bigshark',
  tagline: 'Bathroom renovations · Sydney Inner West',
  // While true every page carries noindex, so mock content cannot reach Google. Set to false at launch.
  skeleton: true,
  styleSwitcher: true, // style buttons at the bottom of every page, while the look is being chosen
  builder: '[Builder name]',
  licence: '[Licence no.]',
  abn: '[ABN]',
  phone: '[Phone]',
  email: '[Email]',
  hours: '[Contact hours]',
};

export const nav = [
  { href: '/bathroom-renovations/', label: 'Bathrooms' },
  { href: '/projects/', label: 'Projects' },
  { href: '/design-and-approvals/', label: 'Houses' },
  { href: '/contact/', label: 'Contact' },
];

export const houseTypes = ['House', 'Terrace', 'Apartment', 'Other'];

// Enquiry services, largest job first. The size only sorts enquiries in his inbox; visitors never see it.
export type JobSize = 'large' | 'medium' | 'small';
export const services: { id: string; label: string; size: JobSize }[] = [
  { id: 'house', label: 'A new house or knock-down rebuild', size: 'large' },
  { id: 'new-bathroom', label: 'A new bathroom or ensuite', size: 'large' },
  { id: 'full', label: 'Full renovation of an existing bathroom', size: 'large' },
  { id: 'move', label: 'Moving pipes, drains or the layout', size: 'medium' },
  { id: 'refresh', label: 'New tiles and fittings, same layout', size: 'medium' },
  { id: 'bath', label: 'Adding or replacing a bath', size: 'medium' },
  { id: 'lighting', label: 'Lights, exhaust fan or heated towel rail', size: 'small' },
  { id: 'repair', label: 'A leak, re-grouting or re-sealing', size: 'small' },
];

export interface Area {
  slug: string;
  name: string;
  housing: string;
  /** false = suburb not chosen yet; the page exists only to show the skeleton */
  confirmed: boolean;
  difficulties: { title: string; text: string }[];
}

// An area page is only published for a suburb where he has a real bathroom job.
export const areas: Area[] = [
  {
    slug: 'newtown',
    name: 'Newtown',
    housing: 'terrace houses',
    confirmed: true,
    // Draft wording, to be confirmed by the builder.
    difficulties: [
      { title: 'Getting materials in', text: '[How tiles, sheets and a bath get through a narrow front door and up a tight stair.]' },
      { title: 'Old pipes', text: '[What is usually found behind the wall in a house this age, and what is replaced.]' },
      { title: 'Floors that are not level', text: '[How a timber floor is prepared so water runs to the drain.]' },
      { title: 'The wall you share with next door', text: '[What can and cannot be fixed to a party wall, and how noise and dust are handled.]' },
      { title: 'Heritage rules', text: '[What needs approval in a conservation area, and who lodges it.]' },
    ],
  },
  ...['2', '3'].map((n) => ({
    slug: `area-${n}`,
    name: `[Area ${n}]`,
    housing: '[housing type]',
    confirmed: false,
    difficulties: [1, 2, 3, 4].map((i) => ({ title: `[Difficulty ${i}]`, text: '[How he handles it.]' })),
  })),
];

export const areaPath = (a: Area) => `/bathroom-renovations-${a.slug}/`;
