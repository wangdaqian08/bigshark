// Text for src/views/Projects.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: { en: `Projects | ${site.brand}`, zh: `项目案例 | ${site.brandZh}` },
  description: {
    en: 'Extensions, rebuilds and renovations of older Sydney homes: what made each one difficult and how it was solved.',
    zh: '悉尼老房子的扩建、重建和翻新：每个项目难在哪里，又是怎么解决的。',
  },
  h1: { en: 'Projects', zh: '项目案例' },
  intro: {
    en: 'Old houses, heritage rules and whole new homes. The harder the job, the more it helps that one person designs, gets it approved and builds it.',
    zh: '老房子、遗产保护规定和整栋新房。活越难，由一个人设计、报批并施工的好处就越明显。',
  },
  hardTitle: { en: 'What made it hard', zh: '难在哪里' },
  didTitle: { en: 'What I did', zh: '我做了什么' },
  splitLabel: {
    en: 'Drag the line: before on the left, after on the right',
    zh: '拖动中间的线：左边是施工前，右边是施工后',
  },
  before: { en: 'Before', zh: '施工前' },
  after: { en: 'After', zh: '施工后' },
  beforePhoto: { en: 'Before photo', zh: '施工前照片' },
  afterPhoto: { en: 'After photo, same view', zh: '施工后照片，同一角度' },
  finishedPhoto: { en: 'Finished photo', zh: '完工照片' },
  detailPhoto: { en: 'Detail photo', zh: '细节照片' },
  projects: [
    {
      title: { en: 'Extension, Newtown', zh: '扩建，Newtown' },
      meta: { en: 'Heritage conservation area · Under way', zh: '遗产保护区 · 施工中' },
      hard: {
        en: "Council's rules for a house in a conservation area, while getting the most out of the land. Then joining new work to a very old house so the two read as one, and holding the old house up, with its footings strengthened, while building beside it.",
        zh: '市政府对保护区内房子的规定，同时还要把地块用到最好。然后把新建部分和一栋非常老的房子接在一起，看起来浑然一体；并且在旁边施工时撑住老房子、加固地基。',
      },
      did: {
        en: 'Design, council approval and the build are all mine, so the heritage rules shaped the drawings from the start and the drawings can change on site when the old house asks for it.',
        zh: '设计、市政府审批和施工都由我负责，所以遗产保护规定从一开始就体现在图纸里；老房子在现场出现情况时，图纸也能随时调整。',
      },
      before: true,
    },
    {
      title: { en: 'Knock-down rebuild, Ryde', zh: '推倒重建，Ryde' },
      meta: {
        en: 'New house · Completed · Suburb record sale, 2026',
        zh: '新建房屋 · 已完工 · 2026 年创该区成交纪录',
      },
      hard: {
        en: 'A whole house to design, take through approval, build and fit out, with no gaps between the people doing each part.',
        zh: '一整栋房子要设计、报批、施工和室内装修，每个环节之间不能脱节。',
      },
      did: {
        en: 'I ran it as the project manager: design, approvals, construction and the interior design. The house sold for a suburb record in 2026.',
        zh: '我作为项目经理全程负责：设计、审批、施工和室内设计。2026 年这栋房子以该区创纪录的价格售出。',
      },
      before: false,
    },
    {
      title: { en: 'Extension, Maroubra', zh: '扩建，Maroubra' },
      meta: { en: '[Details to come]', zh: '[详情待补充]' },
      hard: { en: '[What made it hard.]', zh: '[难在哪里。]' },
      did: { en: '[What I did.]', zh: '[我做了什么。]' },
      before: true,
    },
    {
      title: { en: 'Alterations, Ashfield', zh: '改建，Ashfield' },
      meta: { en: '[Details to come]', zh: '[详情待补充]' },
      hard: { en: '[What made it hard.]', zh: '[难在哪里。]' },
      did: { en: '[What I did.]', zh: '[我做了什么。]' },
      before: false,
    },
  ],
}
