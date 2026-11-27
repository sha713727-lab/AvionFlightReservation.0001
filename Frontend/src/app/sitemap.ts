import type { MetadataRoute } from 'next'
import { getLegalIndex, getPosts, getSite } from '@/shared/api/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const [site, legal, posts] = await Promise.all([getSite(), getLegalIndex(), getPosts({})])
  const paths = ['/', '/services', '/about', '/contact', ...site.services.map((s) => `/services/${s.slug}`), ...legal.map((l) => `/${l.slug}`), '/blog', ...posts.data.map((p) => `/blog/${p.slug}`)]
  return paths.map((path) => ({ url: `${base}${path}`, changeFrequency: 'weekly', priority: path === '/' ? 1 : 0.7 }))
}
