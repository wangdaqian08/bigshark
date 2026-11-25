// Every public page in both languages. Built from the menu and the area list, so a new area page is listed by itself.
// The thanks and 404 pages are left out on purpose: they carry noindex.
import type { APIRoute } from 'astro'
import { nav, areas, areaPath } from '../data/site.ts'
import { pathIn } from '../lib/i18n.ts'

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', ...nav.map((n) => n.href), ...areas.map(areaPath)]
  const urls = (['en', 'zh'] as const).flatMap((lang) =>
    paths.map((p) => new URL(pathIn(lang, p), site).href),
  )
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u}</loc></url>\n`).join('') +
    '</urlset>\n'
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } })
}
