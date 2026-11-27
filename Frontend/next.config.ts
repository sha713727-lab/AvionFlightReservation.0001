import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextConfig } from 'next'

const apiOrigin = process.env.API_INTERNAL_URL
if (!apiOrigin) throw new Error('API_INTERNAL_URL is required (see Frontend/.env.example)')

const isDev = process.env.NODE_ENV !== 'production'
const tracingRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  "font-src 'self'",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net",
  "frame-src https://www.googletagmanager.com",
].join('; ')

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: tracingRoot,
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  reactStrictMode: true,
  images: { formats: ['image/avif', 'image/webp'], qualities: [60, 75] },
  experimental: { optimizePackageImports: ['lucide-react'] },
  async rewrites() {
    const origin = apiOrigin.replace(/\/$/, '')
    return [
      { source: '/api/:path*', destination: `${origin}/api/:path*` },
      { source: '/media/:path*', destination: `${origin}/media/:path*` },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ]
  },
}

export default nextConfig
