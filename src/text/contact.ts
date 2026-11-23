// Text for src/views/Contact.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: { en: `Contact | ${site.brand}`, zh: `联系我 | ${site.brandZh}` },
  description: {
    en: `Ask ${site.builder} about a bathroom renovation in Sydney. Call, text, WeChat or WhatsApp ${site.phone}. A call back within one working day.`,
    zh: `悉尼浴室翻新，直接联系 ${site.builder}。电话、短信、微信或 WhatsApp：${site.phone}。一个工作日内回电。`,
  },
  h1: { en: 'Contact', zh: '联系我' },
  intro: {
    en: `You deal with ${site.builder} from the first call to the last tile.`,
    zh: `从第一通电话到最后一块瓷砖，都是 ${site.builder} 本人和你对接。`,
  },
  phone: { en: 'Phone', zh: '电话' },
  when: { en: 'When', zh: '时间' },
  callBack: { en: 'Call back within one working day', zh: '一个工作日内回电' },
  language: { en: 'Language', zh: '语言' },
  licence: { en: 'Licence', zh: '牌照' },
  areas: {
    en: 'Working across the Ryde, Ku-ring-gai, Inner West and City of Sydney council areas, up to about an hour from home. Area pages: ',
    zh: '服务 Ryde、Ku-ring-gai、Inner West 和 City of Sydney 四个市政区，离我家大约一小时车程以内。各区页面：',
  },
}
