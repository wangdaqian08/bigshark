// Crawling stays allowed while the site is a skeleton: a blocked crawler could not read the noindex tag on the pages.
// The sitemap is named only after launch; before that every page in it carries noindex.
import type { APIRoute } from 'astro'
import { site as facts } from '../data/site.ts'

export const GET: APIRoute = ({ site }) =>
  new Response(
    'User-agent: *\nAllow: /\n' +
      (facts.skeleton ? '' : `\nSitemap: ${new URL('/sitemap.xml', site).href}\n`),
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  )
