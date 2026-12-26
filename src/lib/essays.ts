import { readdirSync, readFileSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { faultOf, langOf, slugOf, type Lang } from './addresses';

export type Essay = CollectionEntry<'writing'>;

const folder = 'src/content/writing', files = 'English goes in index.mdx, Russian in index.ru.mdx.';

/** A file with another name would be left out without a word, so it stops the build. */
function checkFiles() {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (!entry.isDirectory()) throw new Error(`${folder}/${entry.name}: an essay needs a folder of its own. ${files}`);
    const found = readdirSync(`${folder}/${entry.name}`).filter((name) => name.startsWith('index'));
    const odd = found.find((name) => name !== 'index.mdx' && name !== 'index.ru.mdx');
    if (odd || !found.length) throw new Error(`${folder}/${entry.name}: ${odd ? `${odd} is not a name for an essay` : 'there is no essay'}. ${files}`);
  }
}

/** YAML turns 2027-02-30 into 2 March, and an empty date into 1970, without a word. So dates are checked as they were written. */
function faultOfDates(essay: Essay): string | undefined {
  const header = readFileSync(essay.filePath!, 'utf8').split(/^---\s*$/m)[1];
  for (const [, field, value] of header.matchAll(/^(date|updated)[ \t]*:(.*)$/gm)) {
    const written = value.replace(/\s#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2');
    const day = written.match(/^(\d{4}-\d\d-\d\d)(T\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d))?$/)?.[1];
    const real = day && !isNaN(Date.parse(written)) && new Date(`${day}T00:00:00Z`).toISOString().startsWith(day);
    if (!real) return `${field} is "${written}". Write a real day, like 2027-01-15 or 2027-01-15T12:00:00Z.`;
  }
}

/** A bad folder name, a bad date, or a language that disagrees with the file's name, stops the build. */
function check(essay: Essay) {
  const slug = slugOf(essay), lang = langOf(essay), said = essay.data.lang;
  const fault = faultOf(slug) ?? faultOfDates(essay)
    ?? (said && said !== lang ? `the file's name says "${lang}" and its lang says "${said}". ${files}` : undefined);
  if (fault) throw new Error(`${folder}/${slug}: ${fault}`);
}

/** Every essay page to build, in both languages, newest first. Drafts show only in `npm run dev`. */
export async function allEssays(): Promise<Essay[]> {
  checkFiles();
  const all = await getCollection('writing', (e) => import.meta.env.DEV || !e.data.draft);
  for (const essay of all) {
    check(essay);
    // Both languages carry the same topic and cover: the ones named in index.mdx.
    const main = all.find((e) => e.id === slugOf(essay));
    if (main) Object.assign(essay.data, { topic: main.data.topic, cover: main.data.cover });
  }
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

/** The essays that exist in a language, for its index and its feed. */
export const essaysIn = async (lang: Lang) => (await allEssays()).filter((e) => langOf(e) === lang);
