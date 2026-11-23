// Text for src/views/Bathrooms.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: { en: `Bathroom renovations, Sydney | ${site.brand}`, zh: `悉尼浴室翻新 | ${site.brandZh}` },
  description: {
    en: 'How a bathroom renovation is priced, built and handed over: three price bands, every layer explained, and a written list you check at the end.',
    zh: '浴室翻新怎么报价、怎么施工、怎么交付：三档价格，每一层的做法，以及最后用来验收的书面清单。',
  },
  h1: { en: 'Bathroom renovations', zh: '浴室翻新' },
  intro: {
    en: 'Full bathroom renovations in houses, terraces and homes built before 1950. Prices include GST and are a guide until I have seen the room.',
    zh: '独立屋、联排屋和 1950 年以前老房子的浴室全面翻新。价格含 GST，在我看过房间之前仅供参考。',
  },
  tiers: [
    [
      { en: 'Full renovation', zh: '全面翻新' },
      { en: 'From $20–30k', zh: '$2–3 万起' },
      {
        en: 'Stripped back, re-waterproofed and re-tiled. About four weeks.',
        zh: '拆到底，重做防水，重新贴砖。大约四周。',
      },
    ],
    [
      { en: 'Moving the toilet, shower or drains', zh: '移动马桶、淋浴或下水' },
      { en: '+ about $3k', zh: '+ 约 $3,000' },
      {
        en: 'When everything is coming out anyway, moving pipes adds little.',
        zh: '反正都要全部拆掉，移动水管增加不了多少。',
      },
    ],
    [
      { en: 'Just new tiles?', zh: '只换瓷砖？' },
      { en: 'Same as full', zh: '和全面翻新一样' },
      {
        en: 'Once the tiles come off, the waterproofing has to be redone, so it becomes a full renovation.',
        zh: '瓷砖一拆，防水就必须重做，所以就变成了全面翻新。',
      },
    ],
  ],
  layersTitle: { en: 'One layer at a time', zh: '一层一层地做' },
  layersLabel: {
    en: 'Section through a bathroom floor showing five layers, from the existing floor up to the tiles',
    zh: '浴室地面剖面图，从原有地面到瓷砖共五层',
  },
  layers: [
    [
      { en: 'What is already there', zh: '原有结构' },
      {
        en: 'Pipes, wiring, framing and the floor under the old tiles. What turns up here is sorted out before anything is covered again.',
        zh: '旧瓷砖下面的水管、电线、框架和地面。这里发现的问题，在重新封上之前全部处理好。',
      },
    ],
    [
      { en: 'Waterproofing', zh: '防水' },
      {
        en: 'The layer you never see. If it fails, the leak shows up next door or downstairs. I never save on it, and it is flood tested before tiling.',
        zh: '你永远看不到的一层。一旦失效，漏水会出现在隔壁或楼下。我从不省，贴砖前做闭水测试。',
      },
    ],
    [
      { en: 'The fall', zh: '找坡' },
      {
        en: 'The slope under the tiles. Without it, water sits in the corners.',
        zh: '瓷砖下面的坡度。没有它，水会积在角落。',
      },
    ],
    [
      { en: 'Adhesive', zh: '瓷砖胶' },
      {
        en: 'Full contact under every tile, so tiles do not sound hollow or crack.',
        zh: '每块瓷砖下面满浆粘贴，瓷砖不会空鼓或开裂。',
      },
    ],
    [
      { en: 'Tiles', zh: '瓷砖' },
      {
        en: 'Wall joints set out to meet floor joints, from one line.',
        zh: '从一条基准线放线，墙砖缝对齐地砖缝。',
      },
    ],
  ],
  listTitle: { en: 'What the list covers', zh: '清单包括' },
  list: [
    { en: 'What I will do', zh: '我做什么' },
    { en: "What I won't do", zh: '我不做什么' },
    { en: 'What I promise', zh: '我承诺什么' },
    { en: 'What might come up', zh: '可能遇到什么' },
    { en: 'The price and the dates', zh: '价格和日期' },
  ],
  halfwayTitle: { en: 'If something turns up halfway', zh: '如果做到一半发现问题' },
  halfway: {
    en: 'Asbestos, old pipes or faulty wiring that nobody could see before the walls were opened: I tell you first, with one or more ways to deal with it and a price for each. You decide whether it is fixed, and how. If you want to change something yourself, the price moves by the difference, up or down.',
    zh: '石棉、老化的水管或有问题的电线，墙打开之前谁也看不到：我先告诉你，并给出一种或几种处理方案，每种都有价格。修不修、怎么修，由你决定。如果你自己想改什么，价格只按差额增减。',
  },
  licenceTitle: { en: 'Licence, insurance and the contract', zh: '牌照、保险和合同' },
  licence: [
    {
      en: `NSW builder licence ${site.licence}. ${site.builder} also holds a carpentry licence.`,
      zh: `新州建筑商牌照 ${site.licence}。${site.builder} 同时持有木工牌照。`,
    },
    {
      en: 'Plumbing and electrical work is done by licensed tradespeople I work with all the time.',
      zh: '水电工程由我长期合作的持牌技工完成。',
    },
    { en: `${site.insurance.en} insurance.`, zh: `${site.insurance.zh}。` },
    {
      en: 'In NSW any job over $5,000 needs a written contract with a licensed contractor.',
      zh: '在新州，超过 $5,000 的工程必须和持牌承包商签书面合同。',
    },
    {
      en: 'Over $20,000 the contract includes a five business day cooling-off period and a Home Building Compensation certificate.',
      zh: '超过 $20,000 的合同包含五个工作日的冷静期，以及家居建筑赔偿保险（HBC）证书。',
    },
    { en: 'The deposit is never more than 10 per cent.', zh: '定金从不超过 10%。' },
  ],
  faqTitle: { en: 'Questions', zh: '常见问题' },
  faqs: [
    [
      { en: 'How much will it cost?', zh: '要花多少钱？' },
      {
        en: 'For an older home I come out once for free, talk through what you want, suggest some design ideas and give you a first price. Once every detail is settled you get the final price. Jobs that need council approval, such as a new house or an extension, get a full building contract with the price written in.',
        zh: '老房子我会免费上门一次，听你想怎么做，给一些设计建议，并给出初步价格。所有细节确定后，给你最终价格。需要市政府审批的工程，比如新建房屋或扩建，会签正式的建筑合同，价格写在合同里。',
      },
    ],
    [
      { en: 'How long does it take?', zh: '要多长时间？' },
      {
        en: 'About four weeks from strip-out to handover for a typical bathroom.',
        zh: '一间普通浴室，从拆除到交付大约四周。',
      },
    ],
    [
      {
        en: 'I saw it done differently in a video. Can we do it that way?',
        zh: '我在视频里看到别人不是这样做的，能照那样做吗？',
      },
      {
        en: 'Many online videos, Chinese ones especially, show styles, labour and material costs from overseas, and not all of it suits Australian homes. I show you what is usually done here for what you want, with a rough price.',
        zh: '网上很多视频，尤其是中文视频，展示的是海外的风格、人工和材料成本，不一定适合澳洲的房子。我会告诉你在这里通常怎么做才能达到你想要的效果，并给个大概的价格。',
      },
    ],
    [
      { en: 'How do I know the work will last?', zh: '怎么知道做得经久耐用？' },
      {
        en: 'You check everything before the final payment. And whether or not the job needed approval, you get the same warranty as a new house.',
        zh: '付尾款之前，你逐项检查。而且不管工程是否需要审批，你都享有和新房一样的保修。',
      },
    ],
  ],
}
