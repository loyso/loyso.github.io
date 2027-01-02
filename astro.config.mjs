import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { headingPlugin } from './src/lib/headings.mjs';
import { mathPlugin } from './src/lib/math.mjs';
import { mermaidPlugin } from './src/lib/mermaid.mjs';
import { typePlugin } from './src/lib/type.mjs';

export default defineConfig({
  site: 'https://loyso.github.io',
  trailingSlash: 'always',
  compressHTML: true,
  // A deploy deletes the old styles, while a browser can keep an old page for ten minutes. So every page carries its own styles.
  build: { inlineStylesheets: 'always' },
  integrations: [mdx(), sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', ru: 'ru' } } })],
  markdown: {
    // Code colors come from src/styles/colors.css, so they follow light and dark.
    shikiConfig: { theme: 'css-variables' },
    processor: satteri({
      // $$ only: with single dollars, "$5 today and $10 tomorrow" would become a formula.
      features: { math: { singleDollarTextMath: false } },
      mdastPlugins: [mathPlugin, mermaidPlugin, typePlugin],
      hastPlugins: [headingPlugin],
    }),
  },
  vite: {
    // Keeps light-dark() and color-mix() as written instead of rewriting them. iOS is listed for -webkit-text-size-adjust.
    build: { cssTarget: ['chrome123', 'firefox120', 'safari17.5', 'ios17.5'] },
  },
});
