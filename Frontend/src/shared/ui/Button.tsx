import type { VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'
import { buttonVariants } from './buttonVariants'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cx(buttonVariants({ variant, size }), className)} {...props} />
}
