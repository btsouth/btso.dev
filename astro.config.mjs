// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

const SITE = 'https://btso.dev';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Pages live at /ship, not /ship/, so the sitemap matches each page's canonical
  // URL and Vercel redirects the slash form.
  trailingSlash: 'never',
  output: 'static',
  adapter: vercel({
    isr: false,
  }),
  integrations: [
    // No lastmod/changefreq: a uniform build timestamp on every URL is noise
    // Google discounts, and a wrong lastmod is worse than none.
    sitemap(),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
  redirects: {
    // Company-era routes folded into the personal dev site. vercel.json holds the
    // ones that need a wildcard (/work, /products/toolport, /blog).
    '/about': '/',
    '/contact': '/',
    '/support': '/',
    '/products': '/#projects',
  },
  vite: {
    resolve: {},
  },
});
