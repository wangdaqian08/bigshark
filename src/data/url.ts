// Primary domain; bigshark.au 301-redirects here (set up in Cloudflare). SITE_URL (env) overrides.
// Read by astro.config.mjs and scripts/check-site.ts only, so the build and its check agree. Kept out of site.ts:
// the enquiry function imports site.ts, and Cloudflare Workers have no `process`.
// No trailing slash: pages join paths as siteUrl + '/x/', so 'https://a.au/' would give 'https://a.au//x/'.
export const siteUrl = (process.env.SITE_URL || 'https://bigshark.com.au').replace(/\/+$/, '')
