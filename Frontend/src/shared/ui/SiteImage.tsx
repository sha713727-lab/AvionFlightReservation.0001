import Image, { type ImageProps } from 'next/image'

/**
 * next/image for both bundled images and admin uploads. Uploads under /media are already
 * resized and re-encoded to WebP by the API, so they skip the optimizer. Quality defaults to 60 (image budgets:
 * mobile LCP ≤ 120 KiB, thumbnails ≤ 40 KiB); pass 75 for photos where detail matters.
 */
export function SiteImage({ alt, quality = 60, ...props }: ImageProps) {
  const src = typeof props.src === 'string' ? props.src : ''
  const uploaded = src.startsWith('/media/') || src.startsWith('https://')
  return <Image alt={alt} quality={quality} {...props} unoptimized={uploaded || props.unoptimized === true} />
}
