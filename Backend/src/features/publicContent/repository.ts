import type { DatabasePool } from '@avio/database'
import { camelize } from '../../platform/http/rows.js'

const PUBLIC_SETTINGS = `brand_name, tagline, phone_display, phone_e164, email, mailing_address, support_hours,
  disclosure_short, disclosure_full, legal_entity_name, licence_number, seo_title, seo_description,
  google_ads_id, call_conversion_tag, lead_conversion_tag, callbacks_enabled`

const SERVICE_COLUMNS = `slug, title, tagline, description, features, illustration, image_url, image_alt,
  meta_title, meta_description`

const SERVICE_DETAIL_COLUMNS = `${SERVICE_COLUMNS}, overview, audience, steps, scenarios, faqs`

export const POST_CARD_COLUMNS = `slug, title, excerpt, category, tags, cover_url, cover_alt, illustration, author_name, published_at,
  GREATEST(1, CEIL(array_length(regexp_split_to_array(body, '\\s+'), 1) / 200.0))::int AS reading_minutes`

/** Read-only queries for the public website. Every list is bounded. */
export class PublicContentRepository {
  constructor(private readonly pool: DatabasePool) {}

  async site() {
    const [settings, blocks, services, destinations, faqs, reviews, partners, posts] = await Promise.all([
      this.pool.query<Record<string, unknown>>(`SELECT ${PUBLIC_SETTINGS} FROM site_settings WHERE id = 1`),
      this.pool.query(`SELECT key, eyebrow, title, subtitle, body, items, image_url, image_alt, video_url FROM content_blocks WHERE is_enabled ORDER BY key LIMIT 100`),
      this.pool.query(`SELECT ${SERVICE_COLUMNS} FROM services WHERE is_active ORDER BY sort_order, title LIMIT 50`),
      this.pool.query(`SELECT id, title, region, blurb, image_url, image_alt FROM destinations WHERE is_active ORDER BY sort_order LIMIT 24`),
      this.pool.query(`SELECT id, question, answer, category FROM faqs WHERE is_active ORDER BY sort_order LIMIT 50`),
      this.pool.query(`SELECT id, author_name, location, rating, body, source_url, source_name, trip_type, is_featured FROM reviews
        WHERE is_approved ORDER BY is_featured DESC, created_at DESC LIMIT 24`),
      this.pool.query(`SELECT id, name, logo_url, website FROM partners WHERE is_active ORDER BY sort_order, name LIMIT 30`),
      this.pool.query(`SELECT ${POST_CARD_COLUMNS} FROM posts WHERE status = 'published' AND published_at <= now()
        ORDER BY published_at DESC, id DESC LIMIT 3`),
    ])
    const settingsRow = settings.rows[0]
    if (!settingsRow) return null
    const blockMap: Record<string, unknown> = {}
    for (const row of blocks.rows as Record<string, unknown>[]) blockMap[String(row.key)] = camelize(row)
    return {
      settings: camelize(settingsRow),
      blocks: blockMap,
      services: services.rows.map(camelize),
      destinations: destinations.rows.map(camelize),
      faqs: faqs.rows.map(camelize),
      reviews: reviews.rows.map(camelize),
      partners: partners.rows.map(camelize),
      latestPosts: posts.rows.map(camelize),
    }
  }

  async service(slug: string) {
    const result = await this.pool.query(`SELECT ${SERVICE_DETAIL_COLUMNS} FROM services WHERE slug = $1 AND is_active`, [slug])
    return result.rows[0] ? camelize(result.rows[0]) : null
  }

  async landingPage(slug: string) {
    const result = await this.pool.query(
      `SELECT slug, ad_group, eyebrow, headline, subheadline, bullets, cta_label, illustration, meta_title, meta_description
         FROM landing_pages WHERE slug = $1 AND is_active`,
      [slug],
    )
    return result.rows[0] ? camelize(result.rows[0]) : null
  }

  async legalPage(slug: string) {
    const result = await this.pool.query(
      'SELECT slug, title, summary, body, meta_description, updated_at FROM legal_pages WHERE slug = $1',
      [slug],
    )
    return result.rows[0] ? camelize(result.rows[0]) : null
  }

  async legalIndex() {
    const result = await this.pool.query('SELECT slug, title FROM legal_pages ORDER BY title LIMIT 20')
    return result.rows.map(camelize)
  }

  async landingIndex() {
    const result = await this.pool.query('SELECT slug, ad_group FROM landing_pages WHERE is_active ORDER BY ad_group LIMIT 50')
    return result.rows.map(camelize)
  }
}
