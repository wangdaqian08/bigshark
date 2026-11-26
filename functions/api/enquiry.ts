// Cloudflare Pages Function: receives the enquiry form and emails it to the builder. No database.
import { parseEnquiry, jobSize } from '../../src/lib/enquiry.ts'
import { services } from '../../src/data/site.ts'
import { checkPhotos, PHOTO_MAX } from '../../src/lib/photos.ts'
import { text } from '../../src/lib/text.ts'

interface Env {
  RESEND_API_KEY?: string // secret
  ENQUIRY_TO?: string // the builder's inbox
  ENQUIRY_FROM?: string // a sender on a domain verified with the mail provider
  ENQUIRY_DEMO?: string // "1" = accept without sending, for local preview only
}

// Workers have no Buffer without nodejs_compat; chunks keep String.fromCharCode under the argument limit.
const base64 = (buf: ArrayBuffer) => {
  const bytes = new Uint8Array(buf)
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
  // Refuse an oversized upload before reading it into memory. A body sent without a length is read and checked below.
  if (Number(request.headers.get('content-length')) > MAX_BODY)
    return reply(fromZh, text(fromZh ? 'zh' : 'en').errors.photos.tooBig, 413)
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    // Not a form, or an upload cut off on a weak connection: say so instead of crashing with a 500.
    return reply(fromZh, text(fromZh ? 'zh' : 'en').errors.reply.badForm, 400)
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
      attachments: await Promise.all(
        photos.map(async (f, i) => ({
          filename: safeName(f.name, i),
          content: base64(await f.arrayBuffer()),
        })),
      ),
    }),
  })
  return res.ok ? thanks : sorry(t.reply.notSent, 502)
}
