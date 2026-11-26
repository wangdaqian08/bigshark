import { test } from 'node:test'
import assert from 'node:assert/strict'
import { langOf, pathIn, redirectFor } from './i18n.ts'

test('langOf reads the path prefix', () => {
  assert.equal(langOf('/'), 'en')
  assert.equal(langOf('/projects/'), 'en')
  assert.equal(langOf('/zh/'), 'zh')
  assert.equal(langOf('/zh'), 'zh')
  assert.equal(langOf('/zh/projects/'), 'zh')
  assert.equal(langOf('/zhong/'), 'en')
})

test('pathIn maps a page to the other language', () => {
  assert.equal(pathIn('zh', '/'), '/zh/')
  assert.equal(pathIn('zh', '/projects/'), '/zh/projects/')
  assert.equal(pathIn('en', '/zh/projects/'), '/projects/')
  assert.equal(pathIn('en', '/zh/'), '/')
  assert.equal(pathIn('zh', '/zh/contact/'), '/zh/contact/')
})

test('a Chinese browser goes to the Chinese copy', () => {
  assert.equal(redirectFor('/', null, 'zh-CN,zh;q=0.9,en;q=0.8'), '/zh/')
  assert.equal(redirectFor('/projects/', null, 'zh-TW'), '/zh/projects/')
  assert.equal(redirectFor('/', null, 'en;q=0.5,zh-CN;q=0.9'), '/zh/') // highest q wins, not the first listed
})

test('a language marked q=0 (not wanted) is never chosen', () => {
  assert.equal(redirectFor('/', null, 'zh;q=0'), null)
  assert.equal(redirectFor('/', null, 'zh-CN;q=0, en;q=0'), null)
  assert.equal(redirectFor('/', null, 'zh;q=0.0, fr'), null)
  assert.equal(redirectFor('/', null, 'zh-CN;q=0.001'), '/zh/') // low, but still wanted
  assert.equal(redirectFor('/', null, 'zh;q=abc'), null) // an unreadable q is not a yes
})

test('other browsers, bots and missing headers stay in English', () => {
  assert.equal(redirectFor('/', null, 'en-AU,en;q=0.9,zh-CN;q=0.8'), null)
  assert.equal(redirectFor('/', null, null), null)
  assert.equal(redirectFor('/', null, ''), null)
})

test('the switch cookie wins over the browser language', () => {
  assert.equal(redirectFor('/', 'lang=en', 'zh-CN'), null)
  assert.equal(redirectFor('/contact/', 'a=1; lang=zh', 'en-AU'), '/zh/contact/')
})

test('Chinese pages, assets and the API are never redirected', () => {
  assert.equal(redirectFor('/zh/', 'lang=en', 'en'), null)
  assert.equal(redirectFor('/_astro/x.css', null, 'zh-CN'), null)
  assert.equal(redirectFor('/favicon.svg', null, 'zh-CN'), null)
  assert.equal(redirectFor('/api/enquiry', null, 'zh-CN'), null)
})
