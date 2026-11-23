// Text for src/components/ProcessTimeline.astro. Each item holds both languages (src/lib/text.ts).
// Each step also lists the worries it answers (fears), so a step and its text cannot drift apart.
import type { Text } from '../lib/text.ts'

export type Fear = 'price' | 'strip' | 'corner' | 'delay'
type Step = { title: Text; text: Text; meta?: Text; fears: Fear[]; more: Text; points: Text[] }

export default {
  heading: {
    title: { en: 'From first call to handover', zh: '从第一通电话到交付' },
    intro: {
      en: 'Tap what worries you most, and see the steps that deal with it.',
      zh: '点一下你最担心的事，看看哪些步骤在解决它。',
    },
    legend: { en: 'What worries you most?', zh: '你最担心什么？' },
    all: { en: 'Show all steps', zh: '显示全部步骤' },
  },
  fears: [
    { id: 'price', label: { en: 'The price creeping up', zh: '价格越做越高' } },
    { id: 'strip', label: { en: 'Being told everything has to go', zh: '被告知全部都要拆' } },
    { id: 'corner', label: { en: 'Corners cut', zh: '偷工减料' } },
    { id: 'delay', label: { en: 'Delays, or a builder who disappears', zh: '拖延工期，或者人找不到' } },
  ] as { id: Fear; label: Text }[],
  tagLabel: {
    price: { en: 'Price', zh: '价格' },
    strip: { en: 'Everything has to go', zh: '全部要拆' },
    corner: { en: 'Corners cut', zh: '偷工减料' },
    delay: { en: 'Delays or disappearing', zh: '拖延或失联' },
  },
  phases: [
    {
      name: { en: 'Before you sign', zh: '签约之前' },
      steps: [
        {
          title: { en: 'Enquiry and a call', zh: '咨询和通话' },
          text: {
            en: 'Send the form, or call, text, WeChat or WhatsApp me. I call back within one working day to talk through the room, the home and a rough budget.',
            zh: '提交表单，或者给我打电话、发短信、微信或 WhatsApp。我会在一个工作日内回电，聊聊房间、房子和大概的预算。',
          },
          fears: [],
          more: { en: 'What you get', zh: '你会得到' },
          points: [
            {
              en: 'A straight answer on whether the job suits me, before anyone visits.',
              zh: '上门之前，就直接告诉你这活适不适合我做。',
            },
          ],
        },
        {
          title: { en: 'A free visit and a quote', zh: '免费上门和报价' },
          text: {
            en: 'I come out once, free. I listen to what you want, suggest a few design ideas and give you a quote.',
            zh: '我免费上门一次。听你想怎么做，给几个设计建议，然后报价。',
          },
          fears: ['price', 'strip'],
          more: { en: 'What you get', zh: '你会得到' },
          points: [
            {
              en: 'Ideas that suit Australian homes and Australian costs. A lot of online videos are based on styles, labour and materials from overseas.',
              zh: '适合澳洲房子、符合澳洲成本的方案。网上很多视频是按海外的风格、人工和材料来做的。',
            },
            {
              en: 'If the tiles come off, the waterproofing has to be redone too. I tell you that now, not halfway through.',
              zh: '如果瓷砖要拆，防水也必须重做。这一点我现在就告诉你，不会做到一半才说。',
            },
          ],
        },
        {
          title: { en: 'The written list', zh: '书面清单' },
          text: {
            en: "If you like the quote, I write the job out in detail: what I will do, what I won't, what I promise, what might come up, the price and the dates.",
            zh: '如果你认可报价，我会把整个工程详细写下来：我做什么、不做什么、承诺什么、可能遇到什么、价格和日期。',
          },
          meta: { en: '$200 · taken off the job if I build it', zh: '$200 · 如果由我施工，从工程款中扣除' },
          fears: ['price', 'strip', 'corner'],
          more: { en: 'What protects you', zh: '对你的保障' },
          points: [
            {
              en: "The list is yours to keep, so the $200 is not refunded if you don't go ahead.",
              zh: '清单归你所有，所以如果你不继续，这 $200 不退。',
            },
            { en: 'One price for everything on the list.', zh: '清单上的所有内容，一个总价。' },
            {
              en: 'Change your mind during the job and the price moves by the difference, up or down. No surprise mark-ups.',
              zh: '施工中你改主意，价格只按差额增减。没有意外加价。',
            },
            { en: 'The list is what we check at handover.', zh: '交付时，我们就按这份清单验收。' },
          ],
        },
        {
          title: { en: 'Contract and start date', zh: '签合同，定开工日期' },
          text: {
            en: 'A written contract with the list attached and a start date.',
            zh: '书面合同，附上清单，并写明开工日期。',
          },
          meta: { en: 'Deposit no more than 10%', zh: '定金不超过 10%' },
          fears: ['price', 'delay'],
          more: { en: 'What protects you', zh: '对你的保障' },
          points: [
            {
              en: 'Over $20,000 you get five business days to change your mind.',
              zh: '超过 $20,000 的工程，你有五个工作日的冷静期。',
            },
            {
              en: 'Over $20,000 I take out Home Building Compensation cover before I start or ask for payment. It covers you if the builder dies, disappears or becomes insolvent.',
              zh: '超过 $20,000 的工程，我在开工或收款之前先购买家居建筑赔偿保险（HBC）。如果建筑商去世、失联或破产，它保障你。',
            },
          ],
        },
      ],
    },
    {
      name: { en: 'During the work', zh: '施工期间' },
      steps: [
        {
          title: { en: 'Strip-out', zh: '拆除' },
          text: {
            en: 'The old room comes out. In an older home, asbestos, tired pipes or faulty wiring can turn up behind the walls.',
            zh: '把旧的浴室拆掉。老房子的墙后面，可能会发现石棉、老化的水管或有问题的电线。',
          },
          fears: ['price', 'strip'],
          more: { en: 'If something turns up', zh: '如果发现问题' },
          points: [
            {
              en: 'I tell you first, with one or more ways to deal with it and a price for each.',
              zh: '我先告诉你，并给出一种或几种处理方案，每种都有价格。',
            },
            { en: 'You decide whether it is fixed, and how.', zh: '修不修、怎么修，由你决定。' },
          ],
        },
        {
          title: { en: 'Built layer by layer', zh: '一层一层地做' },
          text: {
            en: 'Waterproofing, the fall, then tiles. I never save on waterproofing.',
            zh: '防水、找坡，然后贴砖。防水我从不省。',
          },
          meta: { en: 'A progress report at least once a week', zh: '至少每周汇报一次进度' },
          fears: ['corner', 'delay'],
          more: { en: 'What protects you', zh: '对你的保障' },
          points: [
            {
              en: 'The waterproofing is flood tested before tiling. On jobs with council approval a certifier inspects it and a waterproofing certificate follows. On other jobs you can have the certificate when the work is finished.',
              zh: '贴砖前先做闭水测试。需要市政府审批的工程，由认证师检查，之后出具防水证书。其他工程，完工后你也可以拿到证书。',
            },
            {
              en: 'If something like old framing pushes the date back, I tell you early and give you a new date.',
              zh: '如果老框架之类的问题推迟了工期，我会尽早告诉你，并给出新的日期。',
            },
          ],
        },
      ],
    },
    {
      name: { en: 'Handover and after', zh: '交付和之后' },
      steps: [
        {
          title: { en: 'Walk-through against the list', zh: '对照清单验收' },
          text: {
            en: 'We go through the list together, item by item. Anything not right is fixed and checked again before sign-off.',
            zh: '我们一起按清单逐项检查。有不对的地方，修好再查一遍，然后才签字。',
          },
          meta: { en: 'Final payment once everything is checked', zh: '全部检查完才付尾款' },
          fears: ['price', 'corner'],
          more: { en: 'What you keep', zh: '你会留下' },
          points: [{ en: 'The ticked list.', zh: '打好勾的清单。' }],
        },
        {
          title: { en: 'After handover', zh: '交付之后' },
          text: {
            en: 'The same warranty as a new house, whether or not the job needed council approval. A contract cannot take it away.',
            zh: '不管工程是否需要市政府审批，都享有和新房一样的保修。合同也不能把它取消。',
          },
          meta: { en: '6 years major defects · 2 years everything else', zh: '重大缺陷 6 年 · 其他 2 年' },
          fears: ['corner'],
          more: { en: 'And after that', zh: '之后' },
          points: [
            {
              en: 'I come back after three months to see how it is holding up.',
              zh: '三个月后我会回访，看看使用情况。',
            },
          ],
        },
      ],
    },
  ] as { name: Text; steps: Step[] }[],
}
