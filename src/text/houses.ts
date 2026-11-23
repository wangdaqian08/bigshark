// Text for src/views/Houses.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: {
    en: `Design, approvals and whole houses | ${site.brand}`,
    zh: `设计、审批和整屋建造 | ${site.brandZh}`,
  },
  description: {
    en: 'The same licensed builder designs, gets the approvals and builds whole houses. See how a curve is set out and built, and a completed home in Ryde.',
    zh: '同一位持牌建筑商负责设计、审批和整栋房屋的建造。看看弧线是怎么放线和施工的，以及 Ryde 一栋已完工的房子。',
  },
  h1: { en: 'One person draws it, gets it approved and builds it', zh: '一个人画图、报批、施工' },
  intro: [
    {
      en: 'When I manage the whole project I work out the design with the designer myself, and keep improving the drawings during the build. Nothing gets lost between designer, certifier and builder, and problems are fixed on paper before they cost money on site.',
      zh: '由我管理整个项目时，我会亲自和设计师一起确定设计，并在施工过程中不断完善图纸。设计师、认证师和建筑商之间不会有信息丢失，问题在图纸上就解决，不会到了工地才花冤枉钱。',
    },
    {
      en: 'If you only need a builder, bring your own drawings, or I can introduce a designer I have worked with for years.',
      zh: '如果你只需要建筑商，可以带上自己的图纸；也可以由我介绍合作多年的设计师。',
    },
  ],
  curveTitle: { en: 'How a curve gets built', zh: '弧线是怎么做出来的' },
  curveLabel: {
    en: 'A curved ceiling shown in three stages: set out, framed and finished',
    zh: '弧形天花板的三个阶段：放线、框架、完成面',
  },
  stages: [
    [
      { en: 'Set out', zh: '放线' },
      {
        en: 'The curve is marked from one centre point before anything is cut.',
        zh: '下料之前，从一个圆心点把弧线画出来。',
      },
    ],
    [
      { en: 'Frame', zh: '框架' },
      {
        en: 'Ribs cut to that line hold the curve true along its whole length.',
        zh: '按这条线切出的龙骨，让整条弧线保持准确。',
      },
    ],
    [
      { en: 'Finish', zh: '完成面' },
      {
        en: 'The lining follows the ribs, so the finished surface has no flat spots.',
        zh: '面板顺着龙骨走，完成后的表面没有平点。',
      },
    ],
  ],
  stagePhoto: { en: '{stage} photo', zh: '{stage}照片' },
  rydeTitle: { en: 'A whole house in Ryde', zh: 'Ryde 的一整栋房子' },
  ryde: {
    en: 'A knock-down rebuild. I managed the design, approvals, construction and interior design. In 2026 it sold for a record price for the suburb.',
    zh: '推倒重建。设计、审批、施工和室内设计都由我管理。2026 年以该区创纪录的价格售出。',
  },
  rydePhoto: { en: 'Interior or detail photo', zh: '室内或细节照片' },
  approvalsTitle: { en: 'Approvals I handle', zh: '我负责的审批' },
  approvals: [
    { en: 'Complying Development Certificate (CDC)', zh: '合规开发证书（CDC）' },
    { en: 'Development Application (DA)', zh: '开发申请（DA）' },
    { en: 'CDC and DA modifications', zh: 'CDC 和 DA 修改' },
    { en: 'Construction Certificate', zh: '施工证书（CC）' },
    { en: 'Occupation Certificate', zh: '入住证书（OC）' },
    { en: 'Heritage conservation areas', zh: '遗产保护区' },
  ],
  handsTitle: { en: 'The same hands on your bathroom', zh: '同样的手艺，用在你的浴室' },
  hands: {
    en: 'The setting-out that builds a house builds your bathroom: the same curves, the same waterproofing, the same eye for keeping the budget under control.',
    zh: '建房子的放线功夫，同样用在你的浴室：同样的弧线，同样的防水，同样把预算控制住的眼光。',
  },
  handsLink: { en: 'How a bathroom renovation works', zh: '浴室翻新是怎么做的' },
}
