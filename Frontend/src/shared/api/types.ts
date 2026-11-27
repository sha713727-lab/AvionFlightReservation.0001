export type IllustrationKey = 'flight' | 'points' | 'change' | 'refund' | 'hotel' | 'seat' | 'baggage' | 'planning' | 'family' | 'business' | 'senior'

export type SiteSettings = {
  brandName: string
  tagline: string
  phoneDisplay: string
  phoneE164: string
  email: string
  mailingAddress: string
  supportHours: string
  disclosureShort: string
  disclosureFull: string
  legalEntityName: string | null
  licenceNumber: string | null
  seoTitle: string
  seoDescription: string
  googleAdsId: string | null
  callConversionTag: string | null
  leadConversionTag: string | null
  callbacksEnabled: boolean
}

export type ContentBlock<TItem = unknown> = {
  key: string
  eyebrow: string | null
  title: string
  subtitle: string | null
  body: string | null
  items: TItem[]
  imageUrl: string | null
  imageAlt: string | null
  videoUrl: string | null
}

export type LabelItem = { label: string }
export type AudienceItem = { illustration: IllustrationKey; title: string; text: string }
export type CashPointsItem = { label: string; value: string; note: string; tone: 'cash' | 'points' }
export type ComparisonItem = { feature: string; diy: 'yes' | 'no' | 'sometimes'; portal: 'yes' | 'no' | 'sometimes'; us: 'yes' | 'no' | 'sometimes' }
export type StatItem = { value: string; label: string }
export type Partner = { id: string; name: string; logoUrl: string; website: string | null }

export type PostCard = {
  slug: string
  title: string
  excerpt: string
  category: string
  tags: string[]
  coverUrl: string | null
  coverAlt: string | null
  illustration: IllustrationKey
  authorName: string
  publishedAt: string
  readingMinutes: number
}

export type Post = PostCard & { body: string; metaTitle: string; metaDescription: string; updatedAt: string; related: PostCard[] }
export type PostList = { data: PostCard[]; categories: { category: string; count: number }[]; page: { nextCursor: string | null } }

export type HeroItem = { label: string }
export type TrustItem = { icon: 'receipt' | 'headset' | 'shield' | 'globe' | 'clock' | 'star'; title: string; text: string }
export type PathItem = { illustration: IllustrationKey; title: string; text: string; points: string[]; ctaLabel: string; href: string }
export type ProcessItem = { title: string; text: string }
export type FeeItem = { group: 'assistance' | 'supplier'; text: string }
export type NeedOption = { value: string; label: string }

export type Service = {
  slug: string
  title: string
  tagline: string
  description: string
  features: string[]
  illustration: IllustrationKey
  imageUrl: string | null
  imageAlt: string | null
  metaTitle: string
  metaDescription: string
}

export type ServiceDetail = Service & {
  overview: string
  audience: string
  steps: { title: string; text: string }[]
  scenarios: { title: string; text: string }[]
  faqs: { question: string; answer: string }[]
}

export type Destination = { id: string; title: string; region: string; blurb: string; imageUrl: string; imageAlt: string }
export type Faq = { id: string; question: string; answer: string; category: string }
export type Review = { id: string; authorName: string; location: string | null; rating: number; body: string; sourceUrl: string | null; sourceName: string | null; tripType: string | null; isFeatured: boolean }

export type LandingPage = {
  slug: string
  adGroup: string
  eyebrow: string
  headline: string
  subheadline: string
  bullets: string[]
  ctaLabel: string
  illustration: IllustrationKey
  metaTitle: string
  metaDescription: string
}

export type LegalPage = { slug: string; title: string; summary: string; body: string; metaDescription: string; updatedAt: string }

export type SiteData = {
  settings: SiteSettings
  blocks: Record<string, ContentBlock>
  services: Service[]
  destinations: Destination[]
  faqs: Faq[]
  reviews: Review[]
  partners: Partner[]
  latestPosts: PostCard[]
}
