// Text for src/components/EnquiryForm.astro. Each item holds both languages (src/lib/text.ts).
import { PHOTO_MAX } from '../lib/photos.ts'

export default {
  title: { en: 'Ask about your bathroom', zh: '咨询浴室翻新' },
  intro: {
    en: 'Tell me the suburb, the kind of home and what you want done. I call back within one working day.',
    zh: '告诉我你在哪个区、房子类型和想做什么。我会在一个工作日内回电。',
  },
  name: { en: 'Name', zh: '姓名' },
  phone: { en: 'Phone', zh: '电话' },
  email: { en: 'Email', zh: '邮箱' },
  suburb: { en: 'Suburb', zh: '所在区（Suburb）' },
  home: { en: 'Type of home', zh: '房屋类型' },
  choose: { en: 'Choose one', zh: '请选择' },
  need: { en: 'What do you need?', zh: '需要做什么？' },
  tick: { en: 'Tick all that apply.', zh: '可多选。' },
  more: { en: 'Anything else I should know?', zh: '还有什么需要我知道的吗？' },
  photos: { en: 'Photos of the room', zh: '房间照片' },
  photosNote: {
    en: `Optional. Up to ${PHOTO_MAX.count}, ${PHOTO_MAX.totalMB} MB in total.`,
    zh: `选填。最多 ${PHOTO_MAX.count} 张，总共不超过 ${PHOTO_MAX.totalMB} MB。`,
  },
  add: { en: 'Add photos', zh: '添加照片' },
  from: { en: 'Choose from your phone or computer', zh: '从手机或电脑中选择' },
  send: { en: 'Send enquiry', zh: '发送咨询' },
}
