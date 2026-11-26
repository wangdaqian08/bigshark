// Facts about this build, read at build time only. Never import this from functions/: Workers have no `process`.
import { site } from './site.ts'
import { TEST_SITE_KEY } from '../lib/turnstile.ts'

// The Turnstile site key the pages carry. Cloudflare Pages sets CF_PAGES=1 when it builds, and those builds get the
// real key. A build on a computer or in CI gets Cloudflare's test key: the real widget only shows on the hostnames
// set for it, so localhost and the LAN preview would never get a token, and the form would hold every send.
// So deploy production only through the Pages Git build. A build uploaded by hand (wrangler pages deploy) must be
// made with CF_PAGES=1 npm run build, or the live site carries the test key and every send is blocked.
export const turnstileKey = process.env.CF_PAGES === '1' ? site.turnstileSiteKey : TEST_SITE_KEY
