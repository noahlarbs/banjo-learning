import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { tabSchema } from './lib/tabs/schema';

export const collections = {
  topics: defineCollection({
    loader: glob({ pattern: '*.mdx', base: './src/content/topics' }),
    schema: z.strictObject({ title: z.string(), summary: z.string(), order: z.number() }),
  }),
  tabs: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/tabs' }),
    schema: tabSchema,
  }),
};
