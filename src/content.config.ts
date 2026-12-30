import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const day = z.iso.date();
const photo = z.object({
  key: slug,
  alt: z.string().min(12),
  caption: z.string().min(12),
  label: z.string().optional(),
  fit: z.enum(['encuadre', 'completa']).default('encuadre'),
});
const article = z.object({
  id: z.string().regex(/^[A-Z]+[0-9]+$/),
  slug,
  title: z.string().min(5),
  description: z.string().min(45).max(170),
  publishedAt: day,
  updatedAt: day,
  cookedAt: day.optional(),
  visitedAt: day.optional(),
  status: z.enum(['probado', 'referencia', 'adaptacion', 'propuesta', 'documentado', 'pendiente', 'restaurante', 'investigacion']),
  evidence: z.array(z.enum(['bitacora', 'fotografia', 'fuente-externa', 'etiqueta', 'propuesta'])).min(1),
  tags: z.array(slug).min(1),
  related: z.array(z.string()).min(1),
  sources: z.array(slug).default([]),
  hero: photo.optional(),
  gallery: z.array(photo).default([]),
  visuals: z.array(z.object({
    id: slug,
    title: z.string(),
    lead: z.string().optional(),
    layout: z.enum(['serie', 'vitrina']).default('serie'),
    photos: z.array(photo).min(2).max(4),
  })).default([]),
  observation: z.object({ heading: z.string(), text: z.string() }).optional(),
  chinese: z.object({ hanzi: z.string(), pinyin: z.string() }).optional(),
});

const recipe = z.object({
  servings: z.string().optional(),
  basis: z.string(),
  ingredients: z.array(z.object({ group: z.string(), items: z.array(z.string()).min(1) })).min(1),
  miseEnPlace: z.array(z.string()).default([]),
  steps: z.array(z.string()).min(3),
  note: z.string(),
});

function collection(name: string) {
  return glob({ base: `./src/content/${name}`, pattern: '*.md' });
}

export const collections = {
  recetas: defineCollection({ loader: collection('recetas'), schema: article.extend({ recipe }) }),
  diario: defineCollection({ loader: collection('diario'), schema: article }),
  tecnicas: defineCollection({ loader: collection('tecnicas'), schema: article }),
  despensa: defineCollection({ loader: collection('despensa'), schema: article }),
  laboratorio: defineCollection({ loader: collection('laboratorio'), schema: article }),
  reflexiones: defineCollection({ loader: collection('reflexiones'), schema: article }),
};
