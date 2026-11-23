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
  zh: {
    tagline: '悉尼 · 浴室翻新',
    channels: '电话、短信、微信或 WhatsApp',
    languages: '英语和普通话',
    hours: '周一至周六，白天',
    insurance: '1000 万澳元公众责任险',
  },
}

export const nav = [
  { href: '/bathroom-renovations/', label: 'Bathrooms', zh: '浴室翻新' },
  { href: '/projects/', label: 'Projects', zh: '项目案例' },
  { href: '/design-and-approvals/', label: 'Houses', zh: '整屋建造' },
  { href: '/contact/', label: 'Contact', zh: '联系我' },
]

// The English value is what the form sends; the Chinese is only what a Chinese page shows.
export const houseTypes = ['House', 'Terrace', 'Apartment', 'Other']
export const houseTypesZh: Record<string, string> = {
  House: '独立屋',
  Terrace: '联排屋',
  Apartment: '公寓',
  Other: '其他',
}

// Enquiry services, largest job first. The size only sorts enquiries in his inbox; visitors never see it.
export type JobSize = 'large' | 'medium' | 'small'
export const services: { id: string; label: string; zh: string; size: JobSize }[] = [
  {
    id: 'house',
    label: 'A new house, extension or knock-down rebuild',
    zh: '新建房屋、扩建或推倒重建',
    size: 'large',
  },
  { id: 'new-bathroom', label: 'A new bathroom or ensuite', zh: '新增浴室或主卧卫生间', size: 'large' },
  { id: 'full', label: 'Full renovation of an existing bathroom', zh: '现有浴室全面翻新', size: 'large' },
  { id: 'kitchen', label: 'Kitchen renovation', zh: '厨房翻新', size: 'large' },
  { id: 'move', label: 'Moving pipes, drains or the layout', zh: '移动水管、下水或改布局', size: 'medium' },
  {
    id: 'refresh',
    label: 'New tiles and fittings, same layout',
    zh: '换瓷砖和洁具，布局不变',
    size: 'medium',
  },
  {
    id: 'lighting',
    label: 'Lights, exhaust fan or heated towel rail',
    zh: '灯具、排气扇或电热毛巾架',
    size: 'small',
  },
]

type Difficulty = { title: string; text: string }
export interface Area {
  slug: string
  name: string
  housing: string
  /** A real job in the suburb, in two or three sentences. */
  project?: string
  difficulties: Difficulty[]
  /** The same text in Chinese. The suburb name stays in English, as Sydney's Chinese readers write it. */
  zh: { housing: string; project?: string; difficulties: Difficulty[] }
}

// An area page is only published for a suburb where he has done real work. Difficulties come from his answers.
const oldHouse: Difficulty[] = [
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
const oldHouseZh: Difficulty[] = [
  {
    title: '石棉',
    text: '老房子的瓷砖后面和墙板里可能有石棉。一旦发现，我先停工、告诉你，并给出几种处理方案和各自的价格，再进行下一步。',
  },
  {
    title: '老化的水管和电线',
    text: '墙一打开，老化的水管和有问题的电线就会露出来。规则一样：我给你方案和价格，由你决定。',
  },
  {
    title: '老化的木框架',
    text: '旧的立柱和托梁有时要在旁边加新木料。如果因此影响完工日期，我会尽早告诉你，并给出新的日期。',
  },
  {
    title: '防水',
    text: '防水我从不省。即使规范要求较低的地方，比如地下室，我也宁愿多做一些。',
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
    zh: {
      housing: '遗产保护区内的联排屋和老房子',
      project: '遗产保护区内一栋非常老的房子的扩建，目前正在施工。设计、市政府审批和施工都由我负责。',
      difficulties: [
        {
          title: '遗产保护规定',
          text: '市政府规定了保护区内房子可以是什么样子。难点在于既满足这些规定，又把地块用到最好。',
        },
        {
          title: '新旧衔接',
          text: '新建部分要和非常老的房子接在一起，里外都看不出接缝。',
        },
        {
          title: '撑住老房子',
          text: '在旁边施工的同时，老房子要临时支撑，并加固地基。',
        },
        ...oldHouseZh.slice(0, 2),
      ],
    },
  },
  {
    slug: 'ryde',
    name: 'Ryde',
    housing: 'family houses',
    difficulties: oldHouse,
    project:
      'A knock-down rebuild: design, approvals, construction and interior design, all managed by me. It sold for a suburb record in 2026.',
    zh: {
      housing: '家庭独立屋',
      difficulties: oldHouseZh,
      project: '一栋推倒重建的房子：设计、审批、施工和室内设计都由我管理。2026 年以该区创纪录的价格售出。',
    },
  },
  // shortcut: chosen to cover Ku-ring-gai, one of his four focus councils; he named no job here. Confirm before launch.
  {
    slug: 'st-ives',
    name: 'St Ives',
    housing: 'family houses',
    difficulties: oldHouse,
    zh: { housing: '家庭独立屋', difficulties: oldHouseZh },
  },
]

export const areaPath = (a: Area) => `/bathroom-renovations-${a.slug}/`
