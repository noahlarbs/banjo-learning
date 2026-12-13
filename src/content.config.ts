import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { tabSchema } from './lib/tabs/schema';

export const collections = {
  tabs: defineCollection({
    loader: glob({ pattern: '*.yaml', base: './src/content/tabs' }),
    schema: tabSchema,
  }),
};
