import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { isModule } from './lib/modules';
import { tabSchema } from './lib/tabs/schema';

export const collections = {
  topics: defineCollection({
    loader: glob({ pattern: '*.mdx', base: './src/content/topics' }),
    schema: z.strictObject({
      title: z.string(),
      summary: z.string(),
      /** The module this page belongs to. */
      module: z.number().int().refine(isModule, 'Not a module number'),
      /** Where it comes among its module's pages. */
      order: z.number(),
      /** False for pages that do not change with the key, so they get no key picker. */
      usesKey: z.boolean().default(true),
    }),
  }),
  tabs: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/tabs' }),
    schema: tabSchema,
  }),
};
