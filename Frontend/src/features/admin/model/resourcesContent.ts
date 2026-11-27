import { ILLUSTRATIONS, type ResourceConfig } from './fields'

/** Blog, reviews, partners and FAQs. Reviews and partners must be real: the sections stay hidden until one is added. */
export const CONTENT_RESOURCES: Record<string, ResourceConfig> = {
  posts: {
    path: 'posts', title: 'Blog posts', singular: 'post', primary: 'title', secondary: 'category',
    description: 'Travel guides at /blog. Drafts stay private until you set the status to published.',
    fields: [
      { key: 'title', label: 'Title', type: 'text', wide: true },
      { key: 'slug', label: 'URL slug', type: 'text', help: 'cash-vs-points-explained' },
      { key: 'category', label: 'Category', type: 'text', help: 'Points & Miles' },
      { key: 'excerpt', label: 'Excerpt (cards and search results)', type: 'textarea' },
      { key: 'coverUrl', label: 'Cover image', type: 'image', nullable: true, altKey: 'coverAlt' },
      { key: 'coverAlt', label: 'Cover description', type: 'text', nullable: true },
      { key: 'illustration', label: 'Animated badge', type: 'select', options: ILLUSTRATIONS },
      { key: 'body', label: 'Article', type: 'markdown' },
      { key: 'tags', label: 'Tags', type: 'lines' },
      { key: 'authorName', label: 'Author', type: 'text' },
      { key: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
      { key: 'publishedAt', label: 'Publish date (empty = when published)', type: 'datetime', nullable: true },
      { key: 'metaTitle', label: 'SEO title', type: 'text' },
      { key: 'metaDescription', label: 'SEO description', type: 'text' },
    ],
  },
  reviews: {
    path: 'reviews', title: 'Reviews', singular: 'review', primary: 'authorName', secondary: 'body',
    description: 'Add only genuine reviews from real customers, with a source link where possible. The section stays hidden until one is approved.',
    fields: [
      { key: 'authorName', label: 'Customer name', type: 'text' },
      { key: 'location', label: 'Location', type: 'text', nullable: true },
      { key: 'rating', label: 'Rating (1–5)', type: 'number' },
      { key: 'tripType', label: 'Trip type', type: 'text', nullable: true, help: 'Points redemption to Lisbon' },
      { key: 'sourceName', label: 'Review platform', type: 'text', nullable: true, help: 'Google, Trustpilot…' },
      { key: 'sourceUrl', label: 'Link to the original review', type: 'text', nullable: true },
      { key: 'body', label: 'Review text', type: 'textarea' },
      { key: 'isApproved', label: 'Approved and verified', type: 'boolean' },
      { key: 'isFeatured', label: 'Feature first', type: 'boolean' },
    ],
  },
  partners: {
    path: 'partners', title: 'Partners', singular: 'partner', primary: 'name', secondary: 'website',
    description: 'Businesses you actually work with, shown with permission. Do not add airline, bank or hotel logos unless you have a written partnership.',
    fields: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'website', label: 'Website', type: 'text', nullable: true, help: 'https://' },
      { key: 'logoUrl', label: 'Logo', type: 'image' },
      { key: 'sortOrder', label: 'Sort order', type: 'number' },
      { key: 'isActive', label: 'Visible', type: 'boolean' },
    ],
  },
  faqs: {
    path: 'faqs', title: 'FAQs', singular: 'FAQ', primary: 'question', secondary: 'category',
    description: 'Questions shown on the home page and landing pages.',
    fields: [
      { key: 'question', label: 'Question', type: 'text', wide: true },
      { key: 'answer', label: 'Answer', type: 'textarea' },
      { key: 'category', label: 'Category', type: 'text', help: 'general' },
      { key: 'sortOrder', label: 'Sort order', type: 'number' },
      { key: 'isActive', label: 'Visible', type: 'boolean' },
    ],
  },
}
