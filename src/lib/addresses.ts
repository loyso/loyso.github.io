/* One rule for every address: English has no prefix, Russian starts with /ru/.
   /  and  /my-essay/  are English;  /ru/  and  /ru/my-essay/  are Russian.
   An essay's id is its address without the outer slashes; src/content.config.ts makes it from the file's name. */
import { readdirSync } from 'node:fs';

export type Lang = 'en' | 'ru';
type Id = { id: string };

export const homeOf = (lang: Lang) => (lang === 'ru' ? '/ru/' : '/');
export const feedOf = (lang: Lang) => `${homeOf(lang)}rss.xml`;
export const urlOf = (essay: Id) => `/${essay.id}/`;
export const langOf = (essay: Id): Lang => (essay.id.startsWith('ru/') ? 'ru' : 'en');
/** The essay's own part of the address, the same in both languages. It is also the seed of the cover. */
export const slugOf = (essay: Id) => essay.id.replace(/^ru\//, '');

/** A page in every language it has, English first. */
export type Version = { lang: Lang; href: string };
export const homes: Version[] = [{ lang: 'en', href: homeOf('en') }, { lang: 'ru', href: homeOf('ru') }];
export const versionsOf = (essay: Id, all: Id[]): Version[] =>
  all.filter((e) => slugOf(e) === slugOf(essay)).map((e) => ({ lang: langOf(e), href: urlOf(e) })).sort((a, b) => a.lang.localeCompare(b.lang));

/** Every top-level address that is already taken by a page, a file or a build folder. */
const taken = new Set([
  ...['src/pages', 'public'].flatMap((dir) => readdirSync(dir)).map((name) => name.replace(/\..*$/, '')),
  // names worth keeping free, and files the build adds
  'about', 'feed', 'og', 'sitemap', 'sitemap-index',
]);

/** An essay's folder name is its public address. Says what is wrong with it, or nothing. */
export function faultOf(slug: string): string | undefined {
  if (slug === 'en' || slug === 'ru') return `"${slug}" stands for a language in addresses, so an essay can't have it as its name. Pick another folder name.`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return 'name the folder in small Latin letters, digits and single hyphens, like my-essay-title.';
  if (taken.has(slug)) return `the address /${slug}/ belongs to another page of the site. Pick another folder name.`;
}
