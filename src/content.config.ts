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

const faculty = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faculty' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      locale: z.enum(['zh', 'en']),
      category: z.enum(['academician', 'distinguished', 'overseas']),
      title: z.string(),
      college: z.string(),
      email: z.email(),
      office: z.string(),
      shortDesc: z.string(),
      researchAreas: z.array(z.string()),
      image: image(),
      order: z.number().int().default(100),
    }),
});

export const collections = { news, faculty };
