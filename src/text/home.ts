// Text for src/views/Home.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: {
    en: `${site.brand} | Bathroom renovations by a licensed builder, Sydney`,
    zh: `${site.brandZh} | 悉尼持牌建筑商的浴室翻新`,
  },
  description: {
    en: 'Bathroom renovations in Sydney by a licensed builder and civil engineer who also builds whole houses. One person from drawing to handover.',
    zh: '悉尼浴室翻新，由一位同时建造整栋房屋的持牌建筑商和土木工程师负责。从图纸到交付，全程一人。',
  },
  h1: { en: 'Builds whole houses. Renovates your bathroom.', zh: '能建整栋房子，也能翻新你的浴室。' },
  byline: {
    en: `${site.builder} · Licensed builder · Licence ${site.licence}`,
    zh: `${site.builder} · 持牌建筑商 · 牌照号 ${site.licence}`,
  },
  cta: { en: 'Ask about your bathroom', zh: '咨询浴室翻新' },
  splitLabel: {
    en: 'Drag the line: drawing on the left, the finished bathroom on the right',
    zh: '拖动中间的线：左边是图纸，右边是完工的浴室',
  },
  drawn: { en: 'Drawn', zh: '图纸' },
  built: { en: 'Built', zh: '完工' },
  drawingAlt: { en: 'Line drawing of the same bathroom', zh: '同一间浴室的线稿' },
  photoAlt: {
    en: '[Stand-in photo] A finished bathroom with a walk-in shower',
    zh: '[示意照片] 一间带步入式淋浴的完工浴室',
  },
  closeTitle: { en: 'Look closely', zh: '细节' },
  closePhoto: { en: 'Close-up photo', zh: '细节照片' },
  details: [
    { en: 'Curves in ceilings and stairs', zh: '天花板和楼梯的弧线' },
    { en: 'Waterproofing, never cut', zh: '防水，从不省' },
    { en: 'Small rooms, well laid out', zh: '小房间，布局合理' },
  ],
  builderPhoto: { en: 'Photo of the builder', zh: '建筑商本人照片' },
  personTitle: { en: 'The person who quotes is the person on site', zh: '报价的人，就是在工地干活的人' },
  person: [
    {
      en: `I'm ${site.builder}. I studied civil engineering to a master's in project management, and have spent more than ten years in building. I moved to Sydney to run my own jobs, and have worked from the far west to the eastern suburbs: renovations, alterations, extensions, rebuilds and the approvals behind them.`,
      zh: `我是 ${site.builder}。我学的是土木工程，读到项目管理硕士，在建筑行业做了十多年。我来悉尼是为了自己带项目，从远西区一直做到东区：翻新、改建、扩建、重建，以及背后的各种审批。`,
    },
    {
      en: "I never save on waterproofing or structure, and I build to the engineer's drawings. When a drawing has a problem I would rather change it early than build it as drawn: it saves money and often ends up better. And with the same budget as anyone else, a small extra, a feature wall or the right lighting, is what makes a room stand out.",
      zh: '防水和结构我从不省，并且严格按工程师的图纸施工。图纸有问题时，我宁愿早点改，也不照着错的图纸做：这样省钱，结果往往也更好。同样的预算，多一点小心思，一面特色墙或合适的灯光，就能让房间与众不同。',
    },
    { en: `NSW builder licence ${site.licence}.`, zh: `新州建筑商牌照 ${site.licence}。` },
  ],
  housesLink: { en: 'He also designs and builds whole houses', zh: '他也设计和建造整栋房屋' },
  awkwardTitle: { en: 'The awkward ones', zh: '难做的活' },
  projectPhoto: { en: 'Project photo', zh: '项目照片' },
  projects: [
    [
      { en: 'Extension, Newtown', zh: '扩建，Newtown' },
      {
        en: 'A very old house in a heritage area, propped up while the new part goes on.',
        zh: '遗产保护区内一栋非常老的房子，一边撑住老房子，一边加建新部分。',
      },
    ],
    [
      { en: 'Knock-down rebuild, Ryde', zh: '推倒重建，Ryde' },
      {
        en: 'Designed, approved and built by one person. Sold for a suburb record in 2026.',
        zh: '设计、审批、施工由一人完成。2026 年以该区创纪录的价格售出。',
      },
    ],
  ],
  startTitle: { en: 'How it starts', zh: '怎么开始' },
  steps: [
    [
      { en: 'Send an enquiry', zh: '提交咨询' },
      { en: 'Suburb, type of home, what you want done.', zh: '所在区、房屋类型、想做什么。' },
    ],
    [
      { en: 'A free visit and a quote', zh: '免费上门和报价' },
      {
        en: 'I come out once, free: ideas, advice and a quote.',
        zh: '我免费上门一次：给想法、给建议、给报价。',
      },
    ],
    [
      { en: 'A written list', zh: '书面清单' },
      {
        en: "If you like the quote: what I will do, what I won't, what I promise, what might come up, the price and the dates. $200, taken off the job if I build it. The list is yours to keep. We tick it off together at handover.",
        zh: '如果你认可报价：我做什么、不做什么、承诺什么、可能遇到什么、价格和日期，都写清楚。$200，如果由我施工，从工程款中扣除。清单归你所有。交付时我们一起逐项打勾。',
      },
    ],
  ],
  pricesLink: { en: 'Prices, the process and what is in the list', zh: '价格、流程和清单内容' },
  whereTitle: { en: 'Where I work', zh: '服务地区' },
  areaLink: { en: 'Bathroom renovations in {name}', zh: '{name} 浴室翻新' },
}
