import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  // The file's name decides the language, and the id is the address:
  // my-essay/index.mdx is English at /my-essay/, and my-essay/index.ru.mdx is Russian at /ru/my-essay/.
  loader: glob({
    base: './src/content/writing',
    pattern: '*/index{,.ru}.mdx',
    generateId: ({ entry }) => entry.replace(/^(.+)\/index(\.ru)?\.mdx$/, (_, slug, ru) => (ru ? `ru/${slug}` : slug)),
  }),
  // Strict: a misspelled field stops the build. Otherwise `draf: true` would publish a draft.
  schema: z.strictObject({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(['engineering', 'systems', 'research', 'ideas']),
    /** Names the machine on the cover. Without it the essay's address picks one. */
    cover: z.enum(['interlock', 'monolith', 'gears', 'reactor']).optional(),
    /** Someone else's work: who wrote it, and where it comes from. */
    by: z.string().optional(),
    source: z.string().optional(),
    /** Not needed: the file's name decides. When it is written, it has to agree. */
    lang: z.enum(['en', 'ru']).optional(),
    /** Drafts show in `npm run dev` and are left out of the built site. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing };
