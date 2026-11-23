// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

// Primary domain; bigshark.au 301-redirects here (set up in Cloudflare). SITE_URL (env) overrides.
const site = process.env.SITE_URL || 'https://bigshark.com.au'

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
})
