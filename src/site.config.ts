import type { MachineName } from './art/machines';

export const site = {
  name: 'loyso',
  description: 'Engineering, systems, research and ideas.',
  author: 'loyso',
  /** One of the names in src/styles/palettes.css. */
  palette: 'reactor-4' as PaletteName,
  /** Cover art: 'topic' gives each topic its own machine, or name one: interlock, monolith, gears, reactor. */
  cover: 'gears' as MachineName | 'topic',
};

export const palettes = {
  suprematist: 'Suprematist',
  cubist: 'Cubist',
  'reactor-4': 'Reactor 4',
  'red-forest': 'Red forest',
} as const;
export type PaletteName = keyof typeof palettes;

/** Order here is the order on the site. Each topic has its own color in palettes.css. */
export const topics = {
  engineering: 'Engineering',
  systems: 'Systems',
  research: 'Research',
  ideas: 'Ideas',
} as const;
export type Topic = keyof typeof topics;

/** Set only by `npm run build:palettes`: adds a bar for comparing palettes. */
export const comparing = Boolean(process.env.PALETTE_PREVIEW);
