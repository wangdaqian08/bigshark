// Text for src/views/Area.astro. Each item holds both languages (src/lib/text.ts).
import { site } from '../data/site.ts'

export default {
  title: { en: `Bathroom renovations in {name} | ${site.brand}`, zh: `{name} 浴室翻新 | ${site.brandZh}` },
  description: {
    en: 'Bathroom renovations in {name} {housing}: what makes them difficult and how a licensed builder handles each one.',
    zh: '{name} {housing}的浴室翻新：难在哪里，持牌建筑商怎么逐一处理。',
  },
  h1: { en: 'Bathroom renovations in {name}', zh: '{name} 浴室翻新' },
  intro: {
    en: `${site.builder} works on {housing} in {name}. Behind the tiles of an older home there is usually something that is not on any drawing. This is what turns up, and what I do about it.`,
    zh: `${site.builder} 在 {name} 做{housing}的工程。老房子的瓷砖后面，通常藏着图纸上没有的东西。下面是常见的问题，以及我怎么处理。`,
  },
  hardTitle: { en: 'What makes these homes hard', zh: '这些房子难在哪里' },
  drawingLabel: {
    en: 'Section through a typical {name} home with the difficult spots numbered',
    zh: '{name} 典型房屋剖面图，难点已编号',
  },
  goTo: { en: 'Go to point {n}', zh: '跳到第 {n} 点' },
  jobTitle: { en: 'A job in {name}', zh: '{name} 的项目' },
  jobPhoto: { en: 'Photo of a real project in {name}', zh: '{name} 真实项目照片' },
  jobMissing: {
    en: `[A job in {name}: to come from ${site.builder}.]`,
    zh: `[{name} 的项目：待 ${site.builder} 提供。]`,
  },
  allProjects: { en: 'See all projects', zh: '查看全部项目' },
}
