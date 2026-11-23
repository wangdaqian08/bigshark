import type { Text } from '../lib/text.ts'

// Site facts, from the builder's answers (docs/builder-answers-2026-11-23.md). Values in [brackets] are still waiting on him.

export const site = {
  brand: 'Big Shark Buildings',
  brandZh: '大鲨鱼施工公司',
  company: 'Big Shark Buildings Pty Ltd',
  tagline: { en: 'Bathroom renovations · Sydney', zh: '悉尼 · 浴室翻新' },
  // While true every page carries noindex, so mock content cannot reach Google. Set to false at launch.
  skeleton: true,
  styleSwitcher: true, // style buttons at the bottom of every page, while the look is being chosen
  builder: 'Collin',
  licence: '235778C',
  abn: '86 696 903 189',
  phone: '0431 888 288',
  // His email is not shown on the site; enquiries reach it through the form (ENQUIRY_TO at deploy time).
  channels: { en: 'Call, text, WeChat or WhatsApp', zh: '电话、短信、微信或 WhatsApp' },
  languages: { en: 'English and Mandarin', zh: '英语和普通话' },
  hours: { en: 'Weekdays and Saturday, daytime', zh: '周一至周六，白天' },
  insurance: { en: '$10 million public liability', zh: '1000 万澳元公众责任险' },
}

export const nav = [
  { href: '/bathroom-renovations/', label: { en: 'Bathrooms', zh: '浴室翻新' } },
  { href: '/projects/', label: { en: 'Projects', zh: '项目案例' } },
  { href: '/design-and-approvals/', label: { en: 'Houses', zh: '整屋建造' } },
  { href: '/contact/', label: { en: 'Contact', zh: '联系我' } },
]

// value is what the form sends and the email shows; label is what the visitor sees.
export const houseTypes = [
  { value: 'House', label: { en: 'House', zh: '独立屋' } },
  { value: 'Terrace', label: { en: 'Terrace', zh: '联排屋' } },
  { value: 'Apartment', label: { en: 'Apartment', zh: '公寓' } },
  { value: 'Other', label: { en: 'Other', zh: '其他' } },
]

// Enquiry services, largest job first. The size only sorts enquiries in his inbox; visitors never see it.
export type JobSize = 'large' | 'medium' | 'small'
export const services: { id: string; label: Text; size: JobSize }[] = [
  {
    id: 'house',
    label: { en: 'A new house, extension or knock-down rebuild', zh: '新建房屋、扩建或推倒重建' },
    size: 'large',
  },
  {
    id: 'new-bathroom',
    label: { en: 'A new bathroom or ensuite', zh: '新增浴室或主卧卫生间' },
    size: 'large',
  },
  {
    id: 'full',
    label: { en: 'Full renovation of an existing bathroom', zh: '现有浴室全面翻新' },
    size: 'large',
  },
  { id: 'kitchen', label: { en: 'Kitchen renovation', zh: '厨房翻新' }, size: 'large' },
  {
    id: 'move',
    label: { en: 'Moving pipes, drains or the layout', zh: '移动水管、下水或改布局' },
    size: 'medium',
  },
  {
    id: 'refresh',
    label: { en: 'New tiles and fittings, same layout', zh: '换瓷砖和洁具，布局不变' },
    size: 'medium',
  },
  {
    id: 'lighting',
    label: { en: 'Lights, exhaust fan or heated towel rail', zh: '灯具、排气扇或电热毛巾架' },
    size: 'small',
  },
]

type Difficulty = { title: Text; text: Text }
export interface Area {
  slug: string
  /** The suburb name stays in English on both languages, as Sydney's Chinese readers write it. */
  name: string
  housing: Text
  /** A real job in the suburb, in two or three sentences. */
  project?: Text
  difficulties: Difficulty[]
}

// An area page is only published for a suburb where he has done real work. Difficulties come from his answers.
const oldHouse: Difficulty[] = [
  {
    title: { en: 'Asbestos', zh: '石棉' },
    text: {
      en: 'Older homes can have asbestos behind tiles and in wall sheets. If it turns up, I stop, tell you, and give you options with prices before anything else happens.',
      zh: '老房子的瓷砖后面和墙板里可能有石棉。一旦发现，我先停工、告诉你，并给出几种处理方案和各自的价格，再进行下一步。',
    },
  },
  {
    title: { en: 'Old pipes and wiring', zh: '老化的水管和电线' },
    text: {
      en: 'Tired pipes and faulty wiring show up once the walls are open. Same rule: you get the options and the prices, and you decide.',
      zh: '墙一打开，老化的水管和有问题的电线就会露出来。规则一样：我给你方案和价格，由你决定。',
    },
  },
  {
    title: { en: 'Framing that has had its day', zh: '老化的木框架' },
    text: {
      en: 'Old studs and joists sometimes need new timber beside them. If that moves the finish date, you hear it from me early, with a new date.',
      zh: '旧的立柱和托梁有时要在旁边加新木料。如果因此影响完工日期，我会尽早告诉你，并给出新的日期。',
    },
  },
  {
    title: { en: 'Waterproofing', zh: '防水' },
    text: {
      en: 'I never save on it. Where the code asks for less, such as basements, I would rather do more.',
      zh: '防水我从不省。即使规范要求较低的地方，比如地下室，我也宁愿多做一些。',
    },
  },
]
export const areas: Area[] = [
  {
    slug: 'newtown',
    name: 'Newtown',
    housing: {
      en: 'terraces and old houses in a heritage conservation area',
      zh: '遗产保护区内的联排屋和老房子',
    },
    project: {
      en: 'An extension to a very old house in the heritage conservation area, under way now. Design, council approval and the build are all mine.',
      zh: '遗产保护区内一栋非常老的房子的扩建，目前正在施工。设计、市政府审批和施工都由我负责。',
    },
    difficulties: [
      {
        title: { en: 'Heritage rules', zh: '遗产保护规定' },
        text: {
          en: 'Council sets what a house in a conservation area may look like. The work is getting the most out of the site while meeting those rules.',
          zh: '市政府规定了保护区内房子可以是什么样子。难点在于既满足这些规定，又把地块用到最好。',
        },
      },
      {
        title: { en: 'Old meets new', zh: '新旧衔接' },
        text: {
          en: 'New work has to sit with a very old house so the join does not show, inside or out.',
          zh: '新建部分要和非常老的房子接在一起，里外都看不出接缝。',
        },
      },
      {
        title: { en: 'Holding up the old house', zh: '撑住老房子' },
        text: {
          en: 'The old house is propped and its footings strengthened while new work goes on beside it.',
          zh: '在旁边施工的同时，老房子要临时支撑，并加固地基。',
        },
      },
      ...oldHouse.slice(0, 2),
    ],
  },
  {
    slug: 'ryde',
    name: 'Ryde',
    housing: { en: 'family houses', zh: '家庭独立屋' },
    project: {
      en: 'A knock-down rebuild: design, approvals, construction and interior design, all managed by me. It sold for a suburb record in 2026.',
      zh: '一栋推倒重建的房子：设计、审批、施工和室内设计都由我管理。2026 年以该区创纪录的价格售出。',
    },
    difficulties: oldHouse,
  },
  // shortcut: chosen to cover Ku-ring-gai, one of his four focus councils; he named no job here. Confirm before launch.
  {
    slug: 'st-ives',
    name: 'St Ives',
    housing: { en: 'family houses', zh: '家庭独立屋' },
    difficulties: oldHouse,
  },
]

export const areaPath = (a: Area) => `/bathroom-renovations-${a.slug}/`
