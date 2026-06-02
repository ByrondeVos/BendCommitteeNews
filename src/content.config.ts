import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const committees = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/committees' }),
  schema: z.object({
    name: z.string(),
    acronym: z.string().optional(),
    jurisdiction: z.enum([
      'City of Bend',
      'Deschutes County',
      'Redmond',
      'Regional',
      'Nonprofit / Advocacy',
    ]),
    type: z
      .enum(['Government body', 'Advisory committee', 'Advocacy organization'])
      .default('Advisory committee'),
    cadence: z.string().optional(),
    time: z.string().optional(),
    agendaAhead: z.string().optional(),
    recordings: z.string().optional(),
    links: z
      .array(z.object({ label: z.string(), url: z.string().url() }))
      .default([]),
    tags: z.array(z.string()).default([]),
    note: z.string().optional(),
    active: z.boolean().default(true),
  }),
});

export const collections = { committees };
