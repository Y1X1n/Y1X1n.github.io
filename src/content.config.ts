import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string(),
      summary: z.string(),
      flow: z.array(z.string()).length(3),
      decision: z.object({ title: z.string(), description: z.string() }),
      order: z.number().int().positive(),
      featured: z.boolean().default(false),
      repoKey: z.enum(['dsh-prompt-optimizer', 'we-for-vscode', 'OfferCoach']),
      repoUrl: z.string().url(),
      stack: z.array(z.string()).min(1).max(5),
      screenshot: image().optional(),
      screenshotAlt: z.string().optional(),
    }),
});

export const collections = { projects };
