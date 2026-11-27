import { cva } from 'class-variance-authority'

/** Button styles shared by <Button> and link-styled buttons (no tailwind-merge, safe for client bundles). */
export const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60',
  {
    variants: {
      variant: {
        primary: 'bg-royal text-white shadow-[0_14px_30px_-14px_rgb(30_91_216/0.9)] hover:bg-royal-2',
        gold: 'bg-gold text-ink shadow-[0_14px_30px_-16px_rgb(217_164_65/0.9)] hover:bg-[#cf9630]',
        dark: 'bg-ink text-white hover:bg-ink-2',
        outline: 'border border-line bg-white text-ink hover:border-royal hover:text-royal',
        ghostLight: 'border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20',
        link: 'h-auto rounded-none p-0 text-royal hover:text-royal-2',
      },
      size: {
        sm: 'h-10 px-4 text-sm',
        md: 'h-12 px-6 text-[0.95rem]',
        lg: 'h-14 px-8 text-base',
        lgWide: 'h-14 px-10 text-base',
        xl: 'h-16 px-10 text-lg',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)
