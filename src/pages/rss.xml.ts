import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { description, entries, sections, title, urlFor } from '../data/editorial';

export async function GET({ site }: APIContext) {
  return rss({
    title, description, site: site!,
    customData: '<language>es-ES</language>',
    items: (await entries()).map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      link: urlFor(entry),
      pubDate: new Date(entry.data.publishedAt),
      categories: [sections[entry.collection].name],
    })),
  });
}
