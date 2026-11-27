import type { Metadata, Viewport } from 'next'
import { jakarta, nourd } from './fonts'
import './globals.css'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
if (!siteUrl) throw new Error('NEXT_PUBLIC_SITE_URL is required')

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: [{ url: '/favicon-32.png', sizes: '32x32' }, { url: '/favicon.ico' }], apple: '/apple-touch-icon.png' },
}

export const viewport: Viewport = { themeColor: '#0b1b3a', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${nourd.variable} ${jakarta.variable}`}>
      <body>
        {children}
      </body>
    </html>
  )
}
