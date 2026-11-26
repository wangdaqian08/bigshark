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

// The language switch hands its choice to the middleware as ?lang=, so it is remembered however the link is opened
// (a new tab, a middle-click, no script).
test('?lang= saves the choice and goes to that language, without the parameter', async () => {
  const { onRequest } = await import('../../functions/_middleware.ts')
  const call = (url: string, headers: Record<string, string> = {}) =>
    onRequest({ request: new Request(url, { headers }), next: async () => new Response('page') })

  const r = await call('https://bigshark.com.au/zh/projects/?lang=en', { 'accept-language': 'zh-CN' })
  assert.equal(r.status, 302)
  assert.equal(r.headers.get('location'), '/projects/')
  assert.match(r.headers.get('set-cookie') ?? '', /^lang=en; Path=\/; Max-Age=31536000; SameSite=Lax/)

  const zh = await call('https://bigshark.com.au/projects/?lang=zh&utm=x')
  assert.equal(zh.headers.get('location'), '/zh/projects/?utm=x') // other parameters stay
  assert.match(zh.headers.get('set-cookie') ?? '', /^lang=zh;/)

  // With the cookie, a Chinese browser stays on the English page it chose.
  const stay = await call('https://bigshark.com.au/projects/', {
    'accept-language': 'zh-CN',
    cookie: 'lang=en',
  })
  assert.equal(await stay.text(), 'page')

  // Anything else is not a hand-off.
  assert.equal(await (await call('https://bigshark.com.au/projects/?lang=fr')).text(), 'page')
})

test('?lang= never redirects to another site, and leaves other parameters as they were', async () => {
  const { onRequest } = await import('../../functions/_middleware.ts')
  const where = async (url: string) =>
    (await onRequest({ request: new Request(url), next: async () => new Response('page') })).headers.get(
      'location',
    )
  // "//evil.com/" is read by the browser as another site.
  assert.equal(await where('https://bigshark.com.au//evil.com/?lang=en'), '/evil.com/')
  assert.equal(await where('https://bigshark.com.au/zh//evil.com/?lang=en'), '/evil.com/')
  assert.equal(await where('https://bigshark.com.au/\\evil.com/?lang=zh'), '/zh/evil.com/')
  for (const p of ['//evil.com/', '/zh//evil.com/', '///evil.com/'])
    assert.ok(!(await where(`https://bigshark.com.au${p}?lang=en`))?.startsWith('//'), p)
  // Other parameters keep their exact spelling; an encoded "lang" is removed too, so it cannot loop.
  assert.equal(await where('https://bigshark.com.au/projects/?lang=en&q=a%20b&x'), '/projects/?q=a%20b&x')
  assert.equal(await where('https://bigshark.com.au/projects/?l%61ng=en&q=1'), '/projects/?q=1')
})
