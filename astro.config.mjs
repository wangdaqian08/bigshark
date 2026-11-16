// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Placeholder address until the bigshark domain suffix is decided. SITE_URL (env) overrides.
const site = process.env.SITE_URL || 'https://bigshark.example';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
});
