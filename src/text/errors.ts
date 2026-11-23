// Messages from the enquiry form check (src/lib/enquiry.ts, src/lib/photos.ts) and the enquiry function.
// Each item holds both languages (src/lib/text.ts).
export default {
  form: {
    name: { en: 'Please give your name.', zh: '请填写姓名。' },
    phone: { en: 'Please give a phone number.', zh: '请填写电话号码。' },
    email: { en: 'That email address does not look right.', zh: '邮箱地址格式不对。' },
    suburb: { en: 'Please give your suburb.', zh: '请填写所在区（suburb）。' },
    houseType: { en: 'Please choose a type of home from the list.', zh: '请从列表中选择房屋类型。' },
    services: { en: 'Please choose services from the list.', zh: '请从列表中选择服务项目。' },
  },
  photos: {
    tooMany: { en: 'Please choose up to {count} photos.', zh: '最多选 {count} 张照片。' },
    notImage: { en: 'Only photos can be attached.', zh: '只能上传照片。' },
    tooBig: {
      en: 'The photos add up to more than {mb} MB. Please choose fewer.',
      zh: '照片总大小超过 {mb} MB，请少选几张。',
    },
  },
  reply: {
    retry: { en: 'Please go back and try again, or call instead.', zh: '请返回重试，或直接打电话。' },
    notSetUp: { en: 'The enquiry form is not set up yet.', zh: '咨询表单尚未设置好。' },
    notSent: { en: 'Your enquiry could not be sent.', zh: '咨询没能发送出去。' },
  },
}
