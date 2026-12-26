import type { APIContext } from 'astro';
import { asPng, sharePicture } from '../../lib/share';
import { langOf, slugOf, type Lang } from '../../lib/addresses';
import { allEssays, type Essay } from '../../lib/essays';
import { site, topics } from '../../site.config';

/** The picture for link previews sits at og.png beside every page: /og.png, /ru/og.png, /my-essay/og.png, /ru/my-essay/og.png. */
type Props = { lang: Lang; essay?: Essay };
export const getStaticPaths = async () => [
  { params: { page: undefined }, props: { lang: 'en' } },
  { params: { page: 'ru' }, props: { lang: 'ru' } },
  ...(await allEssays()).map((essay) => ({ params: { page: essay.id }, props: { lang: langOf(essay), essay } })),
];
export const GET = async ({ props: { lang, essay } }: APIContext<Props>) => {
  if (!essay) return asPng(await sharePicture({ title: site.description[lang].replace(/\.$/, ''), line: '', seed: site.name, topic: 'engineering' }));
  const { title, topic, cover, by } = essay.data;
  return asPng(await sharePicture({ title, line: by ?? topics[topic][lang], seed: slugOf(essay), topic, machine: cover }));
};
