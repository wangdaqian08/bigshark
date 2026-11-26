// Checks the built site in dist/ and stops the build when a rule is broken. Runs last in `npm run build`, so CI and
// the Cloudflare Pages deploy both stop on a broken page. Each rule exists because the bug it names once happened.
// scripts/verify-site.sh breaks every rule on purpose and fails if one stays silent.
//
//   node scripts/check-site.ts [dir]     check dir (default dist)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { site } from '../src/data/site.ts'
import { siteUrl } from '../src/data/url.ts'
import { isTestKey } from '../src/lib/turnstile.ts'
import { turnstileKey } from '../src/data/build.ts'

const DIST = process.argv[2] ?? join(import.meta.dirname, '../dist')
// Pages that must stay out of search: they carry noindex and name no canonical or language copies.
const PRIVATE = new Set(['/404.html', '/thanks/', '/zh/thanks/'])
// Pages that must carry the business structured data.
const LD_PAGES = ['/', '/zh/', '/contact/', '/zh/contact/']

type Problem = { rule: string; page: string; message: string }
const problems: Problem[] = []
const fail = (rule: string, page: string, message: string) => problems.push({ rule, page, message })

const decode = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
// All <name ...> tags in the page, each as a map of its attributes. Astro writes every attribute in double quotes
// and leaves ">" unescaped inside them, so a quoted value is read whole before the tag may end.
function tags(html: string, name: string) {
  return [...html.matchAll(new RegExp(`<${name}\\b((?:"[^"]*"|[^">])*)>`, 'g'))].map((m) => {
    const attrs = new Map<string, string>()
    for (const a of m[1].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs.set(a[1], decode(a[2] ?? ''))
    return attrs
  })
}
const meta = (html: string, key: string) =>
  tags(html, 'meta')
    .find((m) => m.get('name') === key || m.get('property') === key)
    ?.get('content')

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) =>
    statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)],
  )
}
// dist/x/index.html -> /x/, dist/404.html -> /404.html
const urlPath = (file: string) => {
  const rel = '/' + relative(DIST, file).split(sep).join('/')
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel
}

// Width and height from a JPEG's frame header.
// null when the file is not a JPEG: no start marker (FF D8), or a segment that does not begin with FF.
function jpegSize(buf: Buffer) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null
  for (let i = 2; i < buf.length - 9;) {
    if (buf[i] !== 0xff) return null
    const marker = buf[i + 1]
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
    i += 2 + buf.readUInt16BE(i + 2)
  }
  return null
}

if (!existsSync(DIST)) {
  console.error(`No build found at ${DIST}. Run astro build first.`)
  process.exit(1)
}
const pages = new Map<string, string>()
for (const f of walk(DIST)) if (f.endsWith('.html')) pages.set(urlPath(f), readFileSync(f, 'utf8'))
const ids = new Map(
  [...pages].map(([p, html]) => [p, new Set(tags(html, '[a-zA-Z0-9-]+').map((a) => a.get('id')))]),
)
const indexable = [...pages.keys()].filter((p) => !PRIVATE.has(p))

// 404: without dist/404.html, Cloudflare Pages answers every missing address with the home page and status 200.
if (!pages.has('/404.html')) fail('404', '/404.html', 'missing: add src/pages/404.astro')

// A link as the browser reads it on page `from` (relative, root or full address): its path and #id on this site,
// or null for another site, tel: or mailto:.
const origin = new URL(siteUrl).origin
function onSite(from: string, href: string) {
  const u = new URL(href, siteUrl + from)
  return u.origin === origin
    ? { path: decodeURI(u.pathname), frag: decodeURIComponent(u.hash.slice(1)) }
    : null
}

// dead-link: every link on every page leads to a file (not a folder) that exists, and its #id exists on that page.
function resolves(from: string, href: string) {
  const t = onSite(from, href)
  if (!t) return true
  const file = join(DIST, t.path.endsWith('/') ? t.path + 'index.html' : t.path)
  if (!existsSync(file) || !statSync(file).isFile()) return false
  return !t.frag || (ids.get(urlPath(file))?.has(t.frag) ?? false)
}
for (const [p, html] of pages) {
  for (const a of tags(html, 'a')) {
    const href = a.get('href')
    if (href && !resolves(p, href)) fail('dead-link', p, `<a href="${href}"> leads nowhere`)
  }
  for (const l of tags(html, 'link')) {
    const href = l.get('href')
    if (href && ['canonical', 'alternate'].includes(l.get('rel') ?? '') && !resolves(p, href))
      fail('dead-link', p, `<link rel="${l.get('rel')}" href="${href}"> leads nowhere`)
  }
}

// lang-link: a link stays in the page's language. Only the language switch (it has hreflang) crosses over.
// The 404 page holds both languages, so it is left out.
for (const [p, html] of pages) {
  if (p === '/404.html') continue
  const zh = p.startsWith('/zh/')
  for (const a of tags(html, 'a')) {
    const href = a.get('href')
    const t = href && !a.has('hreflang') ? onSite(p, href) : null
    if (!t || /\.[a-z0-9]+$/i.test(t.path)) continue // the switch, other sites, files such as og.jpg
    if (zh !== t.path.startsWith('/zh/'))
      fail(
        'lang-link',
        p,
        `<a href="${href}"> leaves the ${zh ? 'Chinese' : 'English'} pages; use href()/pathIn()`,
      )
  }
}

// noindex: private pages always carry it and name no canonical or language copies. Before launch (skeleton) every
// page carries it; after launch no public page does.
for (const [p, html] of pages) {
  const noindex = /noindex/.test(meta(html, 'robots') ?? '')
  if (PRIVATE.has(p)) {
    if (!noindex) fail('noindex', p, 'a private page must carry <meta name="robots" content="noindex">')
    if (
      tags(html, 'link').some((l) => ['canonical', 'alternate'].includes(l.get('rel') ?? '')) ||
      meta(html, 'og:url')
    )
      fail('noindex', p, 'a private page must not name a canonical, og:url or hreflang copies')
  } else if (site.skeleton && !noindex) fail('noindex', p, 'skeleton is on: every page must carry noindex')
  else if (!site.skeleton && noindex)
    fail('noindex', p, 'skeleton is off: a public page must not carry noindex')
}

// head-tags: every public page has its canonical, both language copies and complete link-preview tags.
const og = existsSync(join(DIST, 'og.jpg')) ? jpegSize(readFileSync(join(DIST, 'og.jpg'))) : null
if (!og) fail('head-tags', '/og.jpg', 'missing or not a JPEG')
else if (og.width !== 1200 || og.height !== 630)
  fail('head-tags', '/og.jpg', `is ${og.width}x${og.height}, not 1200x630`)
for (const p of indexable) {
  const html = pages.get(p)!
  const canonical = tags(html, 'link')
    .find((l) => l.get('rel') === 'canonical')
    ?.get('href')
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
  const want: [string, string | undefined, string | undefined][] = [
    ['canonical', canonical, siteUrl + p],
    ['description', meta(html, 'description') || undefined, meta(html, 'description') || '(not empty)'],
    ['og:title', meta(html, 'og:title'), title],
    ['og:description', meta(html, 'og:description'), meta(html, 'description')],
    ['og:url', meta(html, 'og:url'), siteUrl + p],
    ['og:image', meta(html, 'og:image'), siteUrl + '/og.jpg'],
    ['og:image:width', meta(html, 'og:image:width'), String(og?.width)],
    ['og:image:height', meta(html, 'og:image:height'), String(og?.height)],
  ]
  for (const [key, got, expected] of want)
    if (got !== expected)
      fail('head-tags', p, `${key} is ${JSON.stringify(got)}, want ${JSON.stringify(expected)}`)
  for (const lang of ['en-AU', 'zh-Hans', 'x-default'])
    if (!tags(html, 'link').some((l) => l.get('rel') === 'alternate' && l.get('hreflang') === lang))
      fail('head-tags', p, `no <link rel="alternate" hreflang="${lang}">`)
}

// title: unique, ends with the brand of its language, English short enough not to be cut in search results.
const seen = new Map<string, string>()
for (const [p, html] of pages) {
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
  const brand = p.startsWith('/zh/') ? site.brandZh : site.brand
  if (!title.endsWith(` | ${brand}`)) fail('title', p, `"${title}" must end with " | ${brand}"`)
  if (!p.startsWith('/zh/') && title.length > 60)
    fail('title', p, `"${title}" is ${title.length} characters, over 60`)
  if (seen.has(title)) fail('title', p, `"${title}" is also the title of ${seen.get(title)}`)
  seen.set(title, p)
}

// json-ld: valid JSON, on the business pages, the same on every page (one @id), with a phone search engines accept.
const blocks = [...pages].flatMap(([p, html]) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => ({
    p,
    json: m[1],
  })),
)
for (const p of LD_PAGES)
  if (!blocks.some((b) => b.p === p)) fail('json-ld', p, 'no business structured data')
for (const { p, json } of blocks) {
  let d: Record<string, unknown> // checked to be an object below
  try {
    d = JSON.parse(json)
  } catch {
    fail('json-ld', p, 'not valid JSON')
    continue
  }
  // null, a list or a plain value parses too; the business data must be one object.
  if (typeof d !== 'object' || d === null || Array.isArray(d)) {
    fail('json-ld', p, 'not a JSON object')
    continue
  }
  if (json !== blocks[0].json)
    fail('json-ld', p, `differs from the copy on ${blocks[0].p}; one @id needs one set of values`)
  if (d['@type'] !== 'GeneralContractor') fail('json-ld', p, '@type must be GeneralContractor')
  if (d.url !== siteUrl + '/') fail('json-ld', p, `url must be ${siteUrl}/`)
  if (!/^\+61\d{9}$/.test(String(d.telephone)))
    fail('json-ld', p, `telephone "${d.telephone}" is not +61 and 9 digits`)
  for (const key of ['name', 'telephone', 'address', 'areaServed'])
    if (!d[key]) fail('json-ld', p, `no ${key}`)
}

// sitemap: exactly the public pages, once each.
const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : ''
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!sitemap) fail('sitemap', '/sitemap.xml', 'missing')
for (const p of indexable)
  if (!locs.includes(siteUrl + p)) fail('sitemap', '/sitemap.xml', `does not list ${p}`)
for (const loc of locs)
  if (!indexable.some((p) => siteUrl + p === loc))
    fail('sitemap', '/sitemap.xml', `lists ${loc}, not a public page`)
if (new Set(locs).size !== locs.length) fail('sitemap', '/sitemap.xml', 'lists a page twice')

// robots: never blocks the site (a blocked crawler cannot read noindex); names the sitemap only after launch.
const robots = existsSync(join(DIST, 'robots.txt')) ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : null
if (robots === null) fail('robots', '/robots.txt', 'missing')
else {
  if (/^Disallow:\s*\/\s*$/m.test(robots))
    fail('robots', '/robots.txt', '"Disallow: /" blocks the whole site')
  const named = robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)
  if (site.skeleton && /Sitemap:/.test(robots))
    fail('robots', '/robots.txt', 'names the sitemap before launch')
  if (!site.skeleton && !named) fail('robots', '/robots.txt', `must name Sitemap: ${siteUrl}/sitemap.xml`)
}

// turnstile: every page with the enquiry form carries the spam-check widget with the configured site key, and after
// launch that key is not one of Cloudflare's test keys (1x0000…, 2x0000…, 3x0000…): with the real secret set, a test
// widget's token is refused, so every visitor would get "spam check did not pass".
// Only what a browser with script runs counts: HTML comments, <noscript> and <template> are left out first.
const live = (html: string) =>
  html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(noscript|template)\b[\s\S]*?<\/\1>/g, '')
for (const [p, page] of pages) {
  if (!tags(page, 'form').some((f) => f.get('action') === '/api/enquiry')) continue
  const html = live(page)
  const widget = tags(html, 'div').find((d) => (d.get('class') ?? '').split(' ').includes('cf-turnstile'))
  if (!widget) fail('turnstile', p, 'the enquiry form has no Turnstile widget')
  else if (widget.get('data-sitekey') !== turnstileKey)
    fail(
      'turnstile',
      p,
      `data-sitekey is ${JSON.stringify(widget.get('data-sitekey'))}, want ${turnstileKey}`,
    )
  // Without Cloudflare's script the widget never gives a token, and the page then holds every send.
  if (
    !tags(html, 'script').some(
      (s) => s.get('src') === 'https://challenges.cloudflare.com/turnstile/v0/api.js',
    )
  )
    fail('turnstile', p, "the page does not load Cloudflare's Turnstile script (api.js)")
  // The callback the widget names must be defined in an inline script, on a line that is not commented out, or
  // Turnstile calls nothing.
  const callback = widget?.get('data-callback')
  // Block comments are left out of each script; the name is escaped, so "$" or "." in it is matched as itself.
  const inline = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    m[1].replace(/\/\*[\s\S]*?\*\//g, ''),
  )
  const name = (callback ?? '').replace(/[$.*+?^{}()|[\]\\]/g, '\\$&')
  const defined = new RegExp(`^\\s*window\\.${name}\\s*=`, 'm')
  if (callback && !inline.some((body) => defined.test(body)))
    fail('turnstile', p, `data-callback "${callback}" is not defined on the page (window.${callback} = …)`)
}
if (!site.skeleton && isTestKey(site.turnstileSiteKey))
  fail(
    'turnstile',
    '/',
    `site.turnstileSiteKey is a Cloudflare test key (${site.turnstileSiteKey}); use the real one`,
  )

// routes: dist/_routes.json keeps static files away from the Functions (each call counts against the daily quota and
// adds latency). Every asset folder and root file is excluded; no page and no /api/ path ever is, or the language
// redirect and the enquiry form would stop running.
const routesFile = join(DIST, '_routes.json')
if (!existsSync(routesFile)) fail('routes', '/_routes.json', 'missing: add public/_routes.json')
else {
  let routes: { version?: unknown; include?: unknown; exclude?: unknown } = {}
  try {
    const parsed = JSON.parse(readFileSync(routesFile, 'utf8'))
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) routes = parsed
    else fail('routes', '/_routes.json', 'not a JSON object')
  } catch {
    fail('routes', '/_routes.json', 'not valid JSON')
  }
  const exclude = Array.isArray(routes.exclude) ? routes.exclude.map(String) : []
  if (routes.exclude !== undefined && !Array.isArray(routes.exclude))
    fail('routes', '/_routes.json', 'exclude must be a list')
  // Cloudflare's matching: "*" matches anything, "/" included, anywhere in the rule.
  const matches = (rule: string, path: string) =>
    new RegExp('^' + rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(path)
  if (routes.version !== 1) fail('routes', '/_routes.json', 'version must be 1')
  if (JSON.stringify(routes.include) !== '["/*"]') fail('routes', '/_routes.json', 'include must be ["/*"]')
  if (exclude.length + 1 > 100) fail('routes', '/_routes.json', 'more than 100 rules (the Cloudflare limit)')
  for (const p of [...pages.keys(), '/api/enquiry'])
    for (const rule of exclude)
      if (p !== '/404.html' && matches(rule, p)) fail('routes', '/_routes.json', `"${rule}" excludes ${p}`)
  for (const entry of readdirSync(DIST)) {
    // Files starting with "_" (_routes.json, _headers, _redirects) are Cloudflare settings it never serves.
    if ((entry.startsWith('_') && statSync(join(DIST, entry)).isFile()) || entry.endsWith('.html')) continue
    const isDir = statSync(join(DIST, entry)).isDirectory()
    if (isDir && pages.has(`/${entry}/`)) continue // a page folder
    if (isDir && [...pages.keys()].some((p) => p.startsWith(`/${entry}/`))) continue // the /zh/ pages
    const path = isDir ? `/${entry}/x` : `/${entry}`
    if (!exclude.some((rule) => matches(rule, path)))
      fail(
        'routes',
        '/_routes.json',
        `${isDir ? `/${entry}/*` : path} is not excluded, so it runs a Function`,
      )
  }
}

if (problems.length) {
  console.error(`\nSite check failed: ${problems.length} problem(s) in ${DIST}\n`)
  for (const { rule, page, message } of problems) console.error(`  [${rule}] ${page}: ${message}`)
  console.error('')
  process.exit(1)
}
console.log(`Site check passed: ${pages.size} pages, ${blocks.length} structured data blocks.`)
