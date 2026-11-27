import type { z } from 'zod'
import { destinationSchema, faqSchema, landingPageSchema, partnerSchema, postSchema, reviewSchema, serviceSchema } from './schemas.js'

export type ResourceDefinition = {
  /** URL segment under /admin */
  path: string
  /** Fixed table name: never taken from user input. */
  table: string
  schema: z.ZodObject
  orderBy: string
  label: string
  /** jsonb columns: values are sent as JSON text. */
  jsonColumns?: string[]
  /** Normalises a validated body before it is written. */
  transform?: (body: Record<string, unknown>) => Record<string, unknown>
}

/** Collections the admin panel can list, create, update and delete. */
export const RESOURCES: ResourceDefinition[] = [
  { path: 'services', table: 'services', schema: serviceSchema, orderBy: 'sort_order, title', label: 'Service', jsonColumns: ['steps', 'scenarios', 'faqs'] },
  { path: 'landing-pages', table: 'landing_pages', schema: landingPageSchema, orderBy: 'ad_group', label: 'Landing page' },
  { path: 'destinations', table: 'destinations', schema: destinationSchema, orderBy: 'sort_order, title', label: 'Destination' },
  { path: 'faqs', table: 'faqs', schema: faqSchema, orderBy: 'sort_order', label: 'FAQ' },
  { path: 'reviews', table: 'reviews', schema: reviewSchema, orderBy: 'created_at DESC', label: 'Review' },
  { path: 'partners', table: 'partners', schema: partnerSchema, orderBy: 'sort_order, name', label: 'Partner' },
  {
    path: 'posts', table: 'posts', schema: postSchema, orderBy: 'created_at DESC', label: 'Post',
    transform: (body) => ({
      ...body,
      publishedAt: body.status === 'published' ? (body.publishedAt ?? new Date().toISOString()) : body.publishedAt,
    }),
  },
]

export const toSnake = (key: string): string => key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`)

/** Column list comes from the schema's own keys, so only known columns are ever written. */
export function columnsOf(schema: z.ZodObject): string[] {
  return Object.keys(schema.shape)
}
