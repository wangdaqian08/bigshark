// The enquiry function (functions/api/enquiry.ts), called with real Requests as Cloudflare would call it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onRequestPost } from '../../functions/api/enquiry.ts'
import { PHOTO_MAX } from './photos.ts'
import { text } from './text.ts'

const URL_ = 'https://bigshark.com.au/api/enquiry'
const demo = { ENQUIRY_DEMO: '1' }

function form(fields: Record<string, string> = {}) {
  const f = new FormData()
  const all = { lang: 'en', name: 'Sam Lee', phone: '0400 000 000', suburb: 'Newtown', ...fields }
  for (const [k, v] of Object.entries(all)) f.append(k, v)
  return f
}
const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request(URL_, { method: 'POST', body, headers })

test('a body that is not a form gets a 400 with the reason, not a crash', async () => {
  const r = await onRequestPost({ request: post('x', { 'content-type': 'text/plain' }), env: demo })
  assert.equal(r.status, 400)
  assert.match(await r.text(), new RegExp(text('en').errors.reply.badForm))
})

test('a cut-off upload gets a 400, not a crash', async () => {
  const cut = '--b\r\nContent-Disposition: form-data; name="name"\r\n\r\nSam' // no closing boundary
  const r = await onRequestPost({
    request: post(cut, { 'content-type': 'multipart/form-data; boundary=b' }),
    env: demo,
  })
  assert.equal(r.status, 400)
})

test('the reply to a broken form from a Chinese page is in Chinese', async () => {
  const r = await onRequestPost({
    request: post('x', { 'content-type': 'text/plain', referer: 'https://bigshark.com.au/zh/contact/' }),
    env: demo,
  })
  assert.match(await r.text(), new RegExp(text('zh').errors.reply.badForm))
})

test('a body far over the photo limit is refused before it is read', async () => {
  const tooBig = String((PHOTO_MAX.totalMB + 2) * 1024 * 1024)
  const r = await onRequestPost({ request: post(form(), { 'content-length': tooBig }), env: demo })
  assert.equal(r.status, 413)
  assert.match(await r.text(), new RegExp(text('en').errors.photos.tooBig))
})

test('an iPhone photo with no type gets through the real form round trip', async () => {
  // The browser sends a file with no type as application/octet-stream, so the server never sees an empty type.
  const f = form()
  f.append('photos', new File([new Uint8Array(1000)], 'IMG_1234.HEIC', { type: '' }))
  const r = await onRequestPost({ request: post(f), env: demo })
  assert.equal(r.status, 303, await r.clone().text())
  const pdf = form()
  pdf.append('photos', new File([new Uint8Array(1000)], 'quote.pdf', { type: '' }))
  assert.equal((await onRequestPost({ request: post(pdf), env: demo })).status, 400)
})

test('a body with no stated length is cut off at the limit, not read whole', async () => {
  const chunk = new Uint8Array(1024 * 1024)
  let sent = 0
  const endless = new ReadableStream<Uint8Array>({
    pull(c) {
      sent++
      c.enqueue(chunk) // never ends: only the limit stops it
    },
  })
  const request = new Request(URL_, {
    method: 'POST',
    body: endless,
    headers: { 'content-type': 'multipart/form-data; boundary=b' },
    duplex: 'half',
  } as RequestInit)
  const r = await onRequestPost({ request, env: demo })
  assert.equal(r.status, 413)
  assert.ok(sent <= PHOTO_MAX.totalMB + 4, `read ${sent} MB before stopping`)
})

test('a good form goes to the thanks page (demo mode sends nothing)', async () => {
  const r = await onRequestPost({ request: post(form()), env: demo })
  assert.equal(r.status, 303)
  assert.equal(r.headers.get('location'), 'https://bigshark.com.au/thanks/')
})

// The send path, with the mail provider's API replaced: the photo must arrive byte for byte, with the native
// Base64 and with the fallback loop a runtime without Uint8Array.toBase64 would use.
for (const native of [true, false]) {
  test(`photos reach the email intact (${native ? 'native Base64' : 'fallback loop'})`, async () => {
    const photo = new Uint8Array(300_000).map((_, i) => (i * 2654435761) & 255) // over one 0x8000 chunk
    const f = form({ 'cf-turnstile-response': 'token-from-widget' })
    f.append('photos', new File([photo], 'kitchen.jpg', { type: 'image/jpeg' }))
    const proto = Uint8Array.prototype as Uint8Array & { toBase64?: () => string }
    const saved = proto.toBase64
    const realFetch = globalThis.fetch
    let sent: { attachments: { filename: string; content: string }[] } | undefined
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      if (String(url).includes('turnstile')) return new Response(JSON.stringify({ success: true }))
      sent = JSON.parse(String(init.body))
      return new Response('{}', { status: 200 })
    }) as typeof fetch
    if (!native) delete proto.toBase64
    try {
      const env = {
        RESEND_API_KEY: 'k',
        ENQUIRY_TO: 'to@example.com',
        ENQUIRY_FROM: 'from@example.com',
        TURNSTILE_SECRET: 's',
      }
      const r = await onRequestPost({ request: post(f), env })
      assert.equal(r.status, 303)
    } finally {
      globalThis.fetch = realFetch
      if (saved) proto.toBase64 = saved
    }
    assert.equal(sent?.attachments[0].filename, 'kitchen.jpg')
    assert.deepEqual(
      Uint8Array.from(atob(sent!.attachments[0].content), (c) => c.charCodeAt(0)),
      photo,
    )
  })
}

// Cloudflare Turnstile: the form's spam check. The verify call and the mail API are both stand-ins here.
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
async function withApis(verify: () => Response | Promise<Response>, run: (calls: string[]) => Promise<void>) {
  const realFetch = globalThis.fetch
  const calls: string[] = []
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push(String(url))
    if (String(url) === SITEVERIFY) {
      const body = new URLSearchParams(String(init.body))
      assert.equal(body.get('secret'), 'secret-key')
      assert.equal(body.get('response'), 'token-from-widget')
      return verify()
    }
    return new Response('{}', { status: 200 })
  }) as typeof fetch
  try {
    await run(calls)
  } finally {
    globalThis.fetch = realFetch
  }
}
const live = {
  RESEND_API_KEY: 'k',
  ENQUIRY_TO: 'to@x.au',
  ENQUIRY_FROM: 'from@x.au',
  TURNSTILE_SECRET: 'secret-key',
}
const passed = () => new Response(JSON.stringify({ success: true }))

test('Turnstile passed: the enquiry is sent', async () => {
  await withApis(passed, async (calls) => {
    const r = await onRequestPost({
      request: post(form({ 'cf-turnstile-response': 'token-from-widget' })),
      env: live,
    })
    assert.equal(r.status, 303)
    assert.deepEqual(calls, [SITEVERIFY, 'https://api.resend.com/emails'])
  })
})

test('Turnstile failed or missing: 403 with the reason, nothing sent', async () => {
  await withApis(
    () => new Response(JSON.stringify({ success: false, 'error-codes': ['invalid-input-response'] })),
    async (calls) => {
      const bad = await onRequestPost({
        request: post(form({ 'cf-turnstile-response': 'token-from-widget' })),
        env: live,
      })
      assert.equal(bad.status, 403)
      assert.match(await bad.text(), new RegExp(text('en').errors.reply.notVerified))
      const none = await onRequestPost({ request: post(form()), env: live }) // no widget token at all
      assert.equal(none.status, 403)
      assert.ok(!calls.includes('https://api.resend.com/emails'))
    },
  )
})

test('Turnstile unreachable: 403, not a crash and not sent', async () => {
  await withApis(
    () => Promise.reject(new TypeError('network down')),
    async (calls) => {
      const r = await onRequestPost({
        request: post(form({ 'cf-turnstile-response': 'token-from-widget' })),
        env: live,
      })
      assert.equal(r.status, 403)
      assert.ok(!calls.includes('https://api.resend.com/emails'))
    },
  )
})

test('no Turnstile secret on a live site: 503 not set up, never sent unchecked', async () => {
  const noSecret = { ...live, TURNSTILE_SECRET: undefined }
  const r = await onRequestPost({ request: post(form({ 'cf-turnstile-response': 't' })), env: noSecret })
  assert.equal(r.status, 503)
})

test('a form with a mistake is refused before the spam check, so the token is not spent', async () => {
  // Each token works once: spending it on a form that is then refused would make the corrected form fail with 403.
  await withApis(passed, async (calls) => {
    const noName = await onRequestPost({
      request: post(form({ name: '', 'cf-turnstile-response': 'token-from-widget' })),
      env: live,
    })
    assert.equal(noName.status, 400)
    const pdf = form({ 'cf-turnstile-response': 'token-from-widget' })
    pdf.append('photos', new File([new Uint8Array(10)], 'quote.pdf', { type: 'application/pdf' }))
    assert.equal((await onRequestPost({ request: post(pdf), env: live })).status, 400)
    assert.deepEqual(calls, [], 'the spam check was not asked')
  })
})

test('mail API unreachable: 502 "could not be sent" in the page language, not a crash', async () => {
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (url: string) => {
    if (String(url) === SITEVERIFY) return passed()
    throw new TypeError('network down') // api.resend.com cannot be reached
  }) as typeof fetch
  try {
    const r = await onRequestPost({
      request: post(form({ lang: 'zh', 'cf-turnstile-response': 'token-from-widget' })),
      env: live,
    })
    assert.equal(r.status, 502)
    assert.match(await r.text(), new RegExp(text('zh').errors.reply.notSent))
  } finally {
    globalThis.fetch = realFetch
  }
})
