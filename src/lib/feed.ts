import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { homeOf, urlOf, type Lang } from './addresses';
import { essaysIn } from './essays';
import { site, topics } from '../site.config';

/** customData goes into the feed as it is, so a name needs its markup signs replaced. */
const plain = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The feed of one language, at rss.xml beside its index. */
export const feed = (lang: Lang) => async (context: APIContext) =>
  rss({
    title: site.title[lang],
    description: site.description[lang],
    site: new URL(homeOf(lang), context.site!),
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    customData: `<language>${lang}</language>`,
    items: (await essaysIn(lang)).map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.date,
      link: new URL(urlOf(e), context.site!).href,
      customData: e.data.by ? `<dc:creator>${plain(e.data.by)}</dc:creator>` : undefined,
      categories: [topics[e.data.topic][lang]],
    })),
  });
