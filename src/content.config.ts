import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/index.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(['engineering', 'systems', 'research', 'ideas']),
    /** Overrides the cover chosen by the site setting. */
    cover: z.enum(['interlock', 'monolith', 'gears', 'reactor']).optional(),
    /** Someone else's work: who wrote it, and where it comes from. */
    by: z.string().optional(),
    source: z.string().optional(),
    lang: z.enum(['en', 'ru']).default('en'),
    /** The same piece in the other language. */
    translation: reference('writing').optional(),
    /** Drafts show in `npm run dev` and are left out of the built site. */
    draft: z.boolean().default(false),
    /** Marks demo content and keeps it out of search engines. */
    sample: z.boolean().default(false),
  }),
});

export const collections = { writing };
