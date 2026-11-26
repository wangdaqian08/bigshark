// Cloudflare Pages Function: receives the enquiry form and emails it to the builder. No database.
import { parseEnquiry, jobSize } from '../../src/lib/enquiry.ts'
import { services, site } from '../../src/data/site.ts'
import { testSecretOnLiveSite } from '../../src/lib/turnstile.ts'
import { checkPhotos, PHOTO_MAX } from '../../src/lib/photos.ts'
import { text } from '../../src/lib/text.ts'

interface Env {
  RESEND_API_KEY?: string // secret
  ENQUIRY_TO?: string // the builder's inbox
  ENQUIRY_FROM?: string // a sender on a domain verified with the mail provider
  ENQUIRY_DEMO?: string // "1" = accept without sending: local preview and preview deployments, never production
  TURNSTILE_SECRET?: string // secret: Cloudflare Turnstile, the form's spam check
}

// Asks Cloudflare whether the widget's token is from a person. False on any failure, Cloudflare unreachable included:
// an unchecked enquiry is never sent, and the reply tells the visitor to call instead.
async function isPerson(token: string, secret: string, ip: string | null) {
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, ...(ip && { remoteip: ip }) }),
    })
    const out = (await res.json()) as { success?: boolean }
    return out.success === true
  } catch {
    return false
  }
}

// Native Base64 (Uint8Array.toBase64): 10 MB in about 1 ms in the Workers runtime, against about 250 ms for the
// loop, which stays only as a fallback for a runtime without it.
const base64 = (buf: ArrayBuffer) => {
  const bytes = new Uint8Array(buf) as Uint8Array & { toBase64?: () => string }
  if (bytes.toBase64) return bytes.toBase64()
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
const safeName = (name: string, i: number) =>
  name.replace(/[^\w.\- ]+/g, '_').slice(-80) || `photo-${i + 1}.jpg`

// The largest real enquiry: the photo limit, plus room for the text fields and the form's own framing.
const MAX_BODY = (PHOTO_MAX.totalMB + 1) * 1024 * 1024

const reply = (zh: boolean, message: string, status: number) =>
  new Response(`${message}\n\n${text(zh ? 'zh' : 'en').errors.reply.retry}`, {
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  // Until the form is read, its lang field is unknown: the page that sent it (Referer) gives the language.
  const fromZh = /^https?:\/\/[^/]+\/zh\//.test(request.headers.get('referer') ?? '')
  const early = text(fromZh ? 'zh' : 'en').errors
  // Refuse an oversized upload before reading it, when its stated length already says so.
  if (Number(request.headers.get('content-length')) > MAX_BODY) return reply(fromZh, early.photos.tooBig, 413)
  // Read the body through a counter that stops at MAX_BODY, so a body with no stated length cannot fill memory.
  let total = 0
  const counted = request.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, out) {
        total += chunk.byteLength
        if (total > MAX_BODY) out.error(new RangeError('body over the limit'))
        else out.enqueue(chunk)
      },
    }),
  )
  let form: FormData
  try {
    const type = request.headers.get('content-type') ?? ''
    form = await new Response(counted, { headers: { 'content-type': type } }).formData()
  } catch {
    if (total > MAX_BODY) return reply(fromZh, early.photos.tooBig, 413)
    // Not a form, or an upload cut off on a weak connection: say so instead of crashing with a 500.
    return reply(fromZh, early.reply.badForm, 400)
  }
  const zh = form.get('lang') === 'zh' // the hidden field on Chinese pages
  const t = text(zh ? 'zh' : 'en').errors
  const sorry = (message: string, status: number) => reply(zh, message, status)

  const parsed = parseEnquiry({ ...Object.fromEntries(form), services: form.getAll('service') }) // fromEntries keeps only one ticked box
  if (!parsed.ok) return sorry(parsed.error, 400)
  // An empty file input still sends one nameless, empty file.
  const photos = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0)
  const photoError = checkPhotos(photos)
  if (photoError) return sorry(t.photos[photoError], 400)

  // The spam check comes after the checks above: they cost no network call, and a token works only once, so a form
  // refused for a mistake must not spend it. Demo mode (local preview, preview deployments) may run without a secret; a live site without one is
  // not set up, and never sends an unchecked enquiry.
  if (
    env.TURNSTILE_SECRET &&
    testSecretOnLiveSite(env.TURNSTILE_SECRET, { skeleton: site.skeleton, demo: env.ENQUIRY_DEMO === '1' })
  )
    return sorry(t.reply.notSetUp, 503) // a test secret lets every token pass: no spam check, so not set up
  if (env.TURNSTILE_SECRET) {
    const token = String(form.get('cf-turnstile-response') ?? '')
    if (!(await isPerson(token, env.TURNSTILE_SECRET, request.headers.get('cf-connecting-ip'))))
      return sorry(t.reply.notVerified, 403)
  } else if (env.ENQUIRY_DEMO !== '1') return sorry(t.reply.notSetUp, 503)

  const thanks = Response.redirect(new URL(zh ? '/zh/thanks/' : '/thanks/', request.url).toString(), 303)
  if (parsed.spam || env.ENQUIRY_DEMO === '1') return thanks // bots get the same answer as people

  // Never say "sent" when nothing was sent: an unconfigured site must fail loudly, not lose enquiries.
  if (!env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) return sorry(t.reply.notSetUp, 503)

  const e = parsed.value
  // The subject starts with the largest job ticked, so small jobs can be sorted or filtered in his inbox.
  const size = jobSize(e.services)
  const tag = size ? `[${size[0].toUpperCase()}${size.slice(1)} job]` : '[Job not stated]'
  const labels = text('en').services as Record<string, string> // the email is in English for him
  const ticked = services
    .filter((s) => e.services.includes(s.id))
    .map((s) => `  - ${labels[s.id]} (${s.size})`)
  // One photo at a time, so each photo's bytes can be freed once its Base64 is made.
  const attachments: { filename: string; content: string }[] = []
  for (const [i, f] of photos.entries())
    attachments.push({ filename: safeName(f.name, i), content: base64(await f.arrayBuffer()) })
  // A network failure is a failed send too: answer in the visitor's language, never with a bare 500.
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.ENQUIRY_FROM,
      to: env.ENQUIRY_TO,
      ...(e.email && { reply_to: e.email }),
      subject: `${tag}${zh ? ' [中文]' : ''} Enquiry: ${e.name}, ${e.suburb}`,
      text: [
        `Name: ${e.name}`,
        `Phone: ${e.phone}`,
        `Email: ${e.email || '-'}`,
        `Suburb: ${e.suburb}`,
        `Home: ${e.houseType || '-'}`,
        'Wants:',
        ...(ticked.length ? ticked : ['  - (nothing ticked)']),
        `Photos: ${photos.length} attached`,
        '',
        e.message || '(no message)',
      ].join('\n'),
      attachments,
    }),
  }).catch(() => null)
  return res?.ok ? thanks : sorry(t.reply.notSent, 502)
}
