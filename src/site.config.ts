export const site = {
  name: 'loyso',
  /** The title of each index and feed, so that a reader who follows both can tell them apart. */
  title: { en: 'loyso', ru: 'loyso · ru' },
  description: {
    en: 'Engineering, systems, research and ideas.',
    ru: 'Инженерия, системы, исследования и идеи.',
  },
};

/** Each topic has its own color in src/styles/colors.css, and leads the colors of its essays' covers. */
export const topics = {
  engineering: { en: 'Engineering', ru: 'Инженерия' },
  systems: { en: 'Systems', ru: 'Системы' },
  research: { en: 'Research', ru: 'Исследования' },
  ideas: { en: 'Ideas', ru: 'Идеи' },
} as const;
export type Topic = keyof typeof topics;
