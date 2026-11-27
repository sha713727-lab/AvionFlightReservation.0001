import Image from 'next/image'
import Link from 'next/link'
import { cx } from '@/shared/lib/cx'

type BrandMarkProps = { name: string; tone?: 'light' | 'dark'; className?: string }

/** Logo-only brand link (no separate wordmark text). Tone picks light/dark artwork. */
export function BrandMark({ name, tone = 'light', className }: BrandMarkProps) {
  const src = tone === 'dark' ? '/brand/logo-dark.webp' : '/brand/logo-light.webp'
  return (
    <Link href="/" className={cx('inline-flex items-center', className)} aria-label={`${name} home`}>
      <Image
        src={src}
        alt=""
        width={168}
        height={78}
        className="h-10 w-auto object-contain md:h-11"
        priority
      />
    </Link>
  )
}
