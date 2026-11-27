import { type FieldConfig, ILLUSTRATIONS } from './fields'

export const BLOCK_NAMES: Record<string, string> = {
  hero: 'Home hero', 'phone-strip': 'Call bar under the hero', trust: 'Why travellers call us', 'services-intro': 'Services heading',
  audiences: 'Who we help', paths: 'Start with what you need', 'cash-vs-points': 'Cash or points', process: 'Four steps',
  comparison: 'Comparison table', fees: 'Fees panel', promises: 'Our promises', coverage: 'Coverage map',
  'destinations-intro': 'Destinations heading', stats: 'Numbers (real figures only)', 'reviews-intro': 'Reviews heading',
  'partners-intro': 'Partners heading', 'before-you-call': 'Before you call checklist', 'blog-intro': 'Travel guides heading',
  'faq-intro': 'FAQ heading', cta: 'Closing call to action', 'lead-needs': 'Callback “I need help with” options', about: 'About page',
}

export const BASE_BLOCK_FIELDS: FieldConfig[] = [
  { key: 'title', label: 'Title', type: 'text', wide: true },
  { key: 'subtitle', label: 'Subtitle', type: 'textarea', nullable: true },
  { key: 'body', label: 'Body text', type: 'textarea', nullable: true },
  { key: 'isEnabled', label: 'Show this section', type: 'boolean' },
]

/** Blocks whose layout shows a photo or background video. */
const MEDIA_FIELDS: Record<string, FieldConfig[]> = {
  hero: [
    { key: 'imageUrl', label: 'Background photo (behind the hero, tinted)', type: 'image', nullable: true, altKey: 'imageAlt' },
    { key: 'imageAlt', label: 'Photo description', type: 'text', nullable: true },
    { key: 'videoUrl', label: 'Background video (optional, plays muted, replaces the photo)', type: 'video', nullable: true },
  ],
  about: [
    { key: 'imageUrl', label: 'About page photo', type: 'image', nullable: true, altKey: 'imageAlt' },
    { key: 'imageAlt', label: 'Photo description', type: 'text', nullable: true },
  ],
}

export const blockFields = (key: string): FieldConfig[] => [...BASE_BLOCK_FIELDS, ...(MEDIA_FIELDS[key] ?? [])]

/** Shape of a new item for blocks that may start empty. */
export const ITEM_TEMPLATES: Record<string, Record<string, unknown>> = {
  stats: { value: '', label: '' },
  'phone-strip': { label: '' }, coverage: { label: '' }, 'before-you-call': { label: '' }, hero: { label: '' },
}

/** Fixed choices for item keys, so the API's enums can't be mistyped. */
export const ITEM_OPTIONS: Record<string, readonly string[]> = {
  icon: ['receipt', 'headset', 'shield', 'globe', 'clock', 'star'],
  illustration: ILLUSTRATIONS,
  tone: ['cash', 'points'],
  group: ['assistance', 'supplier'],
  diy: ['yes', 'no', 'sometimes'], portal: ['yes', 'no', 'sometimes'], us: ['yes', 'no', 'sometimes'],
}
