// Text for src/views/Thanks.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: { en: `Enquiry received | ${site.brand}`, zh: `已收到咨询 | ${site.brandZh}` },
  description: { en: 'Your enquiry has been sent.', zh: '你的咨询已发送。' },
  h1: { en: 'Got it', zh: '收到了' },
  intro: { en: `Your enquiry is with ${site.builder}.`, zh: `你的咨询已经发给 ${site.builder}。` },
  next: [
    { en: 'I call you within one working day.', zh: '我会在一个工作日内给你回电。' },
    {
      en: `If you did not attach photos, you can send them to ${site.phone} by text, WeChat or WhatsApp.`,
      zh: `如果没有附上照片，可以通过短信、微信或 WhatsApp 发到 ${site.phone}。`,
    },
    {
      en: 'If the job suits us both, we book a site visit.',
      zh: '如果双方都觉得合适，我们约时间上门看现场。',
    },
  ],
  back: { en: 'Back to the home page', zh: '返回首页' },
}
