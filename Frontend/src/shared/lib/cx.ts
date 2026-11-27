import { clsx, type ClassValue } from 'clsx'

/**
 * Class joiner for client components on public pages: clsx only, so tailwind-merge (~9 KiB) stays out of
 * the initial bundle. Use it where classes never conflict; use `cn` (with merging) in server components.
 */
export const cx = (...inputs: ClassValue[]): string => clsx(inputs)
