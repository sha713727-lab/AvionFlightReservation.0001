import { z } from 'zod'

const text = (max: number) => z.string().trim().min(1).max(max)
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((value) => (value ? value : null))
const slug = z.string().regex(/^[a-z0-9-]{2,80}$/, 'Use lowercase letters, numbers and dashes')
const list = (max: number) => z.array(text(240)).max(max)
const imagePath = z
  .string()
  .trim()
  .max(300)
  .regex(/^(\/[\w\-./]+|https:\/\/[\w\-./%?=&]+)$/, 'Use a /path or an https:// URL')
const illustration = z.enum(['flight', 'points', 'change', 'refund', 'hotel', 'seat', 'baggage', 'planning', 'family', 'business', 'senior'])
const videoPath = z.string().trim().max(300).regex(/^(\/media\/[\w-]+\.(mp4|webm)|https:\/\/[\w\-./%?=&]+\.(mp4|webm))$/, 'Choose an MP4 or WebM video')
const pairs = (a: string, b: string, max: number) => z.array(z.object({ [a]: text(160), [b]: text(1200) })).max(max)

export const serviceSchema = z.object({
  slug, title: text(120), tagline: text(200), description: text(2000), features: list(12), illustration,
  imageUrl: imagePath.nullable(), imageAlt: optional(200), metaTitle: text(70), metaDescription: text(170),
  sortOrder: z.number().int().min(0).max(1000), isActive: z.boolean(),
  overview: z.string().trim().max(3000), audience: z.string().trim().max(400),
  steps: pairs('title', 'text', 8), scenarios: pairs('title', 'text', 8), faqs: pairs('question', 'answer', 12),
})

export const landingPageSchema = z.object({
  slug, adGroup: text(80), eyebrow: z.string().trim().max(80).default(''), headline: text(160), subheadline: text(400), bullets: list(8),
  ctaLabel: text(40), illustration, metaTitle: text(70), metaDescription: text(170), isActive: z.boolean(),
})

export const destinationSchema = z.object({
  title: text(80), region: text(80), blurb: text(240), imageUrl: imagePath, imageAlt: text(200),
  sortOrder: z.number().int().min(0).max(1000), isActive: z.boolean(),
})

export const faqSchema = z.object({
  question: text(240), answer: text(2000), category: z.string().regex(/^[a-z-]{2,30}$/),
  sortOrder: z.number().int().min(0).max(1000), isActive: z.boolean(),
})

export const reviewSchema = z.object({
  authorName: text(80), location: optional(80), rating: z.number().int().min(1).max(5), body: text(1200),
  sourceUrl: z.url().max(300).nullable(), isApproved: z.boolean(),
  tripType: optional(80), sourceName: optional(60), isFeatured: z.boolean(),
})

export const partnerSchema = z.object({
  name: text(80), logoUrl: imagePath, website: z.url().max(300).nullable(),
  sortOrder: z.number().int().min(0).max(1000), isActive: z.boolean(),
})

export const postSchema = z.object({
  slug, title: text(160), excerpt: text(400), category: text(40), tags: z.array(text(40)).max(12),
  coverUrl: imagePath.nullable(), coverAlt: optional(200), illustration, body: text(60_000),
  authorName: text(80), status: z.enum(['draft', 'published']), publishedAt: z.iso.datetime({ offset: true }).nullable(),
  metaTitle: text(70), metaDescription: text(170),
})

export const settingsSchema = z.object({
  brandName: text(60), tagline: text(120), phoneDisplay: text(30),
  phoneE164: z.string().regex(/^\+[1-9]\d{7,14}$/, 'Use international format, e.g. +18777029887'),
  email: z.email(), mailingAddress: text(240), supportHours: text(160), disclosureShort: text(400),
  disclosureFull: text(1500), legalEntityName: optional(160), licenceNumber: optional(60), seoTitle: text(70),
  seoDescription: text(170), googleAdsId: z.string().regex(/^AW-\d{6,12}$/).nullable(),
  callConversionTag: optional(120), leadConversionTag: optional(120), callbacksEnabled: z.boolean(),
})

export const legalPageSchema = z.object({
  title: text(120), summary: text(240), body: text(40_000), metaDescription: text(170),
})

const iconName = z.enum(['receipt', 'headset', 'shield', 'globe', 'clock', 'star'])
const labelList = (max: number) => z.array(z.object({ label: text(80) })).max(max)

/** Shape of `items` for every content block key. Unknown keys accept no items. */
export const blockItemSchemas: Record<string, z.ZodType> = {
  hero: z.array(z.object({ label: text(60) })).max(5),
  trust: z.array(z.object({ icon: iconName, title: text(60), text: text(200) })).max(8),
  paths: z
    .array(z.object({ illustration, title: text(80), text: text(300), points: list(5), ctaLabel: text(40), href: z.string().regex(/^\/[\w\-/]*$/) }))
    .max(4),
  process: z.array(z.object({ title: text(60), text: text(240) })).max(6),
  fees: z.array(z.object({ group: z.enum(['assistance', 'supplier']), text: text(160) })).max(16),
  'lead-needs': z.array(z.object({ value: z.string().regex(/^[a-z0-9-]{2,40}$/), label: text(60) })).min(1).max(10),
  'phone-strip': labelList(6),
  coverage: labelList(8),
  'before-you-call': labelList(8),
  audiences: z.array(z.object({ illustration, title: text(60), text: text(200) })).max(6),
  promises: z.array(z.object({ icon: iconName, title: text(60), text: text(200) })).max(6),
  'cash-vs-points': z.array(z.object({ label: text(40), value: text(60), note: text(120), tone: z.enum(['cash', 'points']) })).length(2),
  comparison: z.array(z.object({ feature: text(80), diy: z.enum(['yes', 'no', 'sometimes']), portal: z.enum(['yes', 'no', 'sometimes']), us: z.enum(['yes', 'no', 'sometimes']) })).max(10),
  stats: z.array(z.object({ value: text(20), label: text(60) })).max(4),
}

export const blockSchema = z.object({
  eyebrow: optional(80).default(null), title: text(200), subtitle: optional(600), body: optional(4000),
  imageUrl: imagePath.nullable(), imageAlt: optional(200), videoUrl: videoPath.nullable(),
  items: z.array(z.unknown()).max(20), isEnabled: z.boolean(),
})
