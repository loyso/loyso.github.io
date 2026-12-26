import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { mathPlugin } from './src/lib/math.mjs';

export default defineConfig({
  site: 'https://loyso.github.io',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [mdx(), sitemap()],
  markdown: {
    // Code colors come from src/styles/palettes.css, so they follow light and dark.
    shikiConfig: { theme: 'css-variables' },
    processor: satteri({
      features: { math: true },
      mdastPlugins: [mathPlugin],
    }),
  },
  vite: {
    // Keeps light-dark() and color-mix() as written instead of rewriting them.
    build: { cssTarget: ['chrome123', 'firefox120', 'safari17.5'] },
  },
});
