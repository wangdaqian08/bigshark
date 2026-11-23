import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pick, fill, collect, compare, makeLock } from './text.ts'

test('pick gives one language and keeps data', () => {
  const tree = {
    title: { en: 'Hi', zh: '你好' },
    list: [{ id: 'a', t: { en: 'A', zh: '甲' } }],
    n: 3,
    ok: true,
  }
  assert.deepEqual(pick('zh', tree), { title: '你好', list: [{ id: 'a', t: '甲' }], n: 3, ok: true })
  assert.deepEqual(pick('en', tree).list[0].t, 'A')
})

test('pick stops on text in one language or none', () => {
  assert.throws(() => pick('en', { a: { en: 'x' } }), /a has only one language/)
  assert.throws(() => pick('en', { a: [{ zh: 'x' }] }), /a\.0 has only one language/)
  assert.throws(() => pick('en', { a: 'plain' }), /a has no language/)
})

test('fill puts values in', () => {
  assert.equal(fill('In {name}, point {n}', { name: 'Ryde', n: 2 }), 'In Ryde, point 2')
})

const lockOf = (tree: unknown) => makeLock(collect(tree, 'p', true).entries)
const check = (before: unknown, after: unknown, confirmed?: string[]) =>
  compare(collect(after, 'p', true).entries, lockOf(before), confirmed)
const base = { a: { en: 'Hello', zh: '你好' }, b: { en: 'Bye', zh: '再见' } }

test('nothing changed, or both languages changed: passes', () => {
  assert.deepEqual(check(base, base), [])
  assert.deepEqual(check(base, { ...base, a: { en: 'Hi', zh: '嗨' } }), [])
})

test('one language changed alone: fails and names the item', () => {
  assert.deepEqual(check(base, { ...base, a: { en: 'Hi', zh: '你好' } }), [
    { key: 'p.a', message: 'English changed, Chinese did not' },
  ])
  assert.deepEqual(check(base, { ...base, b: { en: 'Bye', zh: '拜拜' } }), [
    { key: 'p.b', message: 'Chinese changed, English did not' },
  ])
})

test('a confirmed item passes', () => {
  assert.deepEqual(check(base, { ...base, a: { en: 'Hello!', zh: '你好' } }, ['p.a']), [])
})

test('new items, deleted items and moved items pass', () => {
  assert.deepEqual(check(base, { ...base, c: { en: 'New', zh: '新' } }), [])
  assert.deepEqual(check(base, { b: base.b }), [])
  const list = { l: [base.a, base.b] }
  assert.deepEqual(check(list, { l: [base.b, base.a] }), [])
  assert.deepEqual(check(list, { l: [base.b] }), [])
})

test('collect reports text in one language or none', () => {
  const { problems } = collect({ a: { en: 'x' }, b: 'plain', id: 'data' }, 'p', true)
  assert.deepEqual(problems, [
    { key: 'p.a', message: 'only one language' },
    { key: 'p.b', message: 'no language: write it as { en, zh }' },
  ])
  assert.deepEqual(collect({ b: 'plain' }, 'p', false).problems, [])
})
