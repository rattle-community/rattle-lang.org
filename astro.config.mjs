import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const PAGE_LASTMOD = {
  '/': '2026-12-31',
  '/agent-skills/': '2026-12-20',
  '/cheatsheet/': '2026-12-30',
  '/compare/': '2026-12-30',
  '/ecosystem/': '2026-12-31',
  '/github/': '2026-12-31',
  '/glossary/': '2026-12-20',
  '/guide/': '2026-12-20',
  '/install/': '2026-12-31',
  '/install-mac-windows/': '2026-12-30',
  '/playground/': '2026-12-23',
  '/rattle-vs-lean/': '2026-12-30',
  '/rattle-vs-rust/': '2026-12-30',
  '/threat-model/': '2026-12-30',
  '/tutorial/': '2026-12-30',
  '/walkthroughs/': '2026-12-20',
  '/about/': '2026-12-20',
};

export default defineConfig({
  site: 'https://rattle-lang.org',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        item.lastmod = PAGE_LASTMOD[pathname] ?? '2026-12-20';
        return item;
      },
    }),
  ],
});
