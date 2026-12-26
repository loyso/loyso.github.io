import { getCollection, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'writing'>;

export async function allWriting(): Promise<Entry[]> {
  const list = await getCollection('writing', (e) => import.meta.env.DEV || !e.data.draft);
  return list.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

/** Articles are numbered in the order they were published: 001 is the first. */
export async function numberOf(): Promise<Map<string, string>> {
  return new Map((await allWriting()).reverse().map((e, i) => [e.id, String(i + 1).padStart(3, '0')]));
}

export const iso = (d: Date) => d.toISOString().slice(0, 10);

/** What the last cell of a listing says: the author of someone else's piece, otherwise the reading time. */
export const byOrTime = (e: Entry) => e.data.by ?? ui(e.data.lang).read(minutes(e));

export const urlOf = (e: { id: string }) => `/writing/${e.id}/`;

export function minutes(e: Entry): number {
  const prose = (e.body ?? '').replace(/```[\s\S]*?```/g, '').replace(/^import .*$/gm, '').replace(/<[^>]+>/g, '');
  return Math.max(1, Math.round(prose.split(/\s+/).filter(Boolean).length / 220));
}

const words = {
  en: { contents: 'Contents', read: (n: number) => `${n} min read`, updated: 'Updated', other: 'Читать по-русски', sample: 'Sample text. It shows the building blocks and makes no claim of its own.', copy: 'Copy', copied: 'Copied' },
  ru: { contents: 'Содержание', read: (n: number) => `${n} мин чтения`, updated: 'Обновлено', other: 'Read in English', sample: 'Образец текста. Он показывает оформление и ничего не утверждает от имени автора.', copy: 'Копировать', copied: 'Готово' },
};
export const ui = (lang: 'en' | 'ru') => words[lang];

export const showDate = (d: Date, lang: 'en' | 'ru' = 'en') =>
  new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
