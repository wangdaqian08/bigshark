import { test } from 'node:test'
import assert from 'node:assert/strict'
import { text, fill, check } from './text.ts'

test('text gives one language with site facts filled in', () => {
  assert.equal(text('en').thanks.h1, 'Got it')
  assert.equal(text('zh').thanks.h1, '已收到')
  assert.match(text('en').home.title, /\| Big Shark Buildings$/)
  assert.match(text('zh').home.title, /\| 大鲨鱼施工公司$/)
  assert.equal(text('zh', { name: 'Ryde' }).area.h1, 'Ryde 浴室翻新')
})

test('a key that is not in the file throws, naming the key', () => {
  const t = text('zh')
  assert.throws(
    () => (t.home as Record<string, unknown>).titel,
    /"zh\.home\.titel" is not in src\/locales\/zh\.json/,
  )
  assert.equal('meta' in t.timeline.steps.enquiry, false) // optional text is tested with `in`, never read blind
})

test('fill puts values in and leaves unknown placeholders', () => {
  assert.equal(fill('In {name}, point {n} {x}', { name: 'Ryde', n: 2 }), 'In Ryde, point 2 {x}')
})

const en = { a: 'Hello {name}', b: 'Bye', list: ['One', 'Two'] }
const zh = { a: '你好 {name}', b: '再见', list: ['一', '二'] }
const lock = check(en, zh, {}).lock
const run = (e: object, z: object, confirmed?: string[]) => check(e, z, lock, confirmed).problems

test('matching files pass; both languages changed passes', () => {
  assert.deepEqual(run(en, zh), [])
  assert.deepEqual(run({ ...en, b: 'Bye now' }, { ...zh, b: '回见' }), [])
})

test('one language changed alone fails and names the key', () => {
  assert.deepEqual(run({ ...en, b: 'Bye now' }, zh), [
    { key: 'b', message: 'English changed, Chinese did not' },
  ])
  assert.deepEqual(run(en, { ...zh, b: '拜拜' }), [{ key: 'b', message: 'Chinese changed, English did not' }])
  assert.deepEqual(run({ ...en, b: 'Bye now' }, zh, ['b']), []) // confirmed typo fix
})

test('a key in one file only, an empty text and different placeholders fail', () => {
  assert.deepEqual(run({ ...en, c: 'New' }, zh), [{ key: 'c', message: 'only in en.json' }])
  assert.deepEqual(run(en, { ...zh, list: ['一', '二', '三'] }), [
    { key: 'list.2', message: 'only in zh.json' },
  ])
  assert.deepEqual(run({ ...en, b: ' ' }, zh), [{ key: 'b', message: 'empty, or not text' }])
  assert.deepEqual(run({ ...en, d: 'Hi' }, { ...zh, d: '嗨 {name}' }), [
    { key: 'd', message: 'placeholders differ: en "none", zh "{name}"' },
  ])
})

test('deleting a key from both files passes', () => {
  const without = (o: object) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'b'))
  assert.deepEqual(run(without(en), without(zh)), [])
})
