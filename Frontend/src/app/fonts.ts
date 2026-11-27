import localFont from 'next/font/local'

/** Display: Nourd SemiBold 600 only (every display use is 600), subset to Latin and served as WOFF (~16 KiB). */
export const nourd = localFont({
  src: [
    { path: './fonts/Nourd-SemiBold.woff', weight: '600', style: 'normal' },
  ],
  variable: '--font-nourd',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})

/** Body and UI text: Plus Jakarta Sans, self-hosted (latin subset). 400/600/700 only; `font-medium` falls back to 400 to stay in the 80 KiB font budget. */
export const jakarta = localFont({
  src: [
    { path: './fonts/PlusJakartaSans-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/PlusJakartaSans-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/PlusJakartaSans-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-jakarta',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})
