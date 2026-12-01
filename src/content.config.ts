import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      locale: z.enum(['zh', 'en']),
      category: z.enum(['research', 'campus', 'notice', 'media']),
      publishedAt: z.coerce.date(),
      excerpt: z.string(),
      author: z.string(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      featured: z.boolean().default(false),
    }),
});

export const collections = { news };
