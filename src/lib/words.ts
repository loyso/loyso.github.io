import type { Lang } from './addresses';

/** The site's own words and dates in each language. The name, the description and the topics are in src/site.config.ts. */
export const words = {
  en: { locale: 'en_GB', updated: 'updated', copy: 'Copy', link: 'Copy link', copied: 'Copied', all: 'All essays', skip: 'Skip to content', scheme: 'Switch between light and dark', sideNote: 'Show side note', whole: 'Scroll sideways, or show it whole', large: 'Show it large', notes: 'Footnotes', backToNote: 'Back to reference', readHere: 'en: read in English', feed: 'en rss: new essays in English' },
  ru: { locale: 'ru_RU', updated: 'обновлено', copy: 'Копировать', link: 'Копировать ссылку', copied: 'Готово', all: 'Все эссе', skip: 'К тексту', scheme: 'Светлая или тёмная тема', sideNote: 'Показать примечание', whole: 'Листай вбок или покажи целиком', large: 'Показать крупно', notes: 'Сноски', backToNote: 'Назад к сноске', readHere: 'ru: читать по-русски', feed: 'ru rss: новые эссе на русском' },
};

/** 2026-12-26, for machines. */
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
/** 26 December 2026, for people. */
export const showDate = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(words[lang].locale.replace('_', '-'), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
