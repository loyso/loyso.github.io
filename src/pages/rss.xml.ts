import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { allWriting, urlOf } from '../lib/writing';
import { site, topics } from '../site.config';

export async function GET(context: APIContext) {
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: (await allWriting()).map((e) => ({
      title: e.data.title,
      description: e.data.description,
      pubDate: e.data.date,
      link: urlOf(e),
      categories: [topics[e.data.topic]],
    })),
  });
}
