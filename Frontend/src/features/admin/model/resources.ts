import { ILLUSTRATIONS, type ResourceConfig } from './fields'
import { CONTENT_RESOURCES } from './resourcesContent'

export type { ResourceConfig }


const pair = (a: string, b: string, aLabel: string, bLabel: string) => ({ a, b, aLabel, bLabel })

export const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  services: {
    path: 'services', title: 'Services', singular: 'service', primary: 'title', secondary: 'tagline',
    description: 'Shown on the home page, the services page and each /services/[slug] detail page.',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'slug', label: 'URL slug', type: 'text', help: 'flight-booking' },
      { key: 'tagline', label: 'Tagline', type: 'text', wide: true },
      { key: 'description', label: 'Short description (cards)', type: 'textarea' },
      { key: 'overview', label: 'Detail page overview', type: 'textarea' },
      { key: 'audience', label: 'Who it is for', type: 'text', wide: true },
      { key: 'features', label: 'What is included', type: 'lines' },
      { key: 'steps', label: 'How it works (steps)', type: 'pairs', pair: pair('title', 'text', 'Step title', 'Step text') },
      { key: 'scenarios', label: 'Common situations', type: 'pairs', pair: pair('title', 'text', 'Situation', 'How we help') },
      { key: 'faqs', label: 'Service FAQs', type: 'pairs', pair: pair('question', 'answer', 'Question', 'Answer') },
      { key: 'illustration', label: 'Animated illustration', type: 'select', options: ILLUSTRATIONS },
      { key: 'sortOrder', label: 'Sort order', type: 'number' },
      { key: 'imageUrl', label: 'Photo (optional)', type: 'image', nullable: true, altKey: 'imageAlt' },
      { key: 'imageAlt', label: 'Photo description', type: 'text', nullable: true },
      { key: 'metaTitle', label: 'SEO title', type: 'text' },
      { key: 'metaDescription', label: 'SEO description', type: 'text' },
      { key: 'isActive', label: 'Visible on the website', type: 'boolean' },
    ],
  },
  'landing-pages': {
    path: 'landing-pages', title: 'Ad landing pages', singular: 'landing page', primary: 'adGroup', secondary: 'headline',
    description: 'One focused page per Google Ads ad group, served at /help/[slug].',
    fields: [
      { key: 'adGroup', label: 'Ad group name', type: 'text' },
      { key: 'slug', label: 'URL slug', type: 'text', help: 'points-redemption' },
      { key: 'ctaLabel', label: 'Button label', type: 'text' },
      { key: 'illustration', label: 'Animated illustration', type: 'select', options: ILLUSTRATIONS },
      { key: 'headline', label: 'Headline', type: 'text', wide: true },
      { key: 'subheadline', label: 'Subheadline', type: 'textarea' },
      { key: 'bullets', label: 'Benefit bullets', type: 'lines' },
      { key: 'metaTitle', label: 'SEO title', type: 'text' },
      { key: 'metaDescription', label: 'SEO description', type: 'text', wide: true },
      { key: 'isActive', label: 'Live', type: 'boolean' },
    ],
  },
  destinations: {
    path: 'destinations', title: 'Destinations', singular: 'destination', primary: 'title', secondary: 'region',
    description: 'Photo tiles in the destinations section of the home page.',
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'region', label: 'Region', type: 'text' },
      { key: 'blurb', label: 'Short description', type: 'text', wide: true },
      { key: 'imageUrl', label: 'Photo', type: 'image', altKey: 'imageAlt' },
      { key: 'imageAlt', label: 'Photo description', type: 'text' },
      { key: 'sortOrder', label: 'Sort order', type: 'number' },
      { key: 'isActive', label: 'Visible', type: 'boolean' },
    ],
  },
  ...CONTENT_RESOURCES,
}
