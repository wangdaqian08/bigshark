// Cloudflare Turnstile's public test keys (site keys and secrets) start 1x0000, 2x0000 or 3x0000: they always pass,
// always fail, or always ask. Real keys start 0x4. Shared by the enquiry function and the site check.
export const isTestKey = (key: string) => /^[123]x0{4}/.test(key)

// The test site key that always passes, for builds on a computer (see src/data/build.ts).
export const TEST_SITE_KEY = '1x00000000000000000000AA'

// A test secret on a launched site means no spam check at all: every token passes. Only local preview and preview
// deployments (ENQUIRY_DEMO=1, which sends nothing) may use one after launch; before launch the test key is the
// stand-in.
export const testSecretOnLiveSite = (secret: string, o: { skeleton: boolean; demo: boolean }) =>
  isTestKey(secret) && !o.skeleton && !o.demo
