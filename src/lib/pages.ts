import { getCollection } from 'astro:content';

/** Every topic page, in the order you would read them. */
export async function allPages() {
  const topics = await getCollection('topics');
  return topics.sort((a, b) => a.data.module - b.data.module || a.data.order - b.data.order);
}
