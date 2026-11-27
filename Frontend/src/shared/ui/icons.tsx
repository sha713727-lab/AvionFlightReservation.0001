import type { SVGProps } from 'react'

/**
 * Icons for public pages as static SVG (paths from Lucide, ISC licence). lucide-react 1.x renders icons through a
 * client component, which would put its runtime in every page's bundle; these render on the server with no JS.
 * Regenerate with scripts/generate-icons.py when adding an icon. The admin keeps using lucide-react.
 */
export type IconProps = SVGProps<SVGSVGElement>

function Svg({ children, ...props }: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </svg>
  )
}

export const ArrowLeft = (props: IconProps) => <Svg {...props}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></Svg>
export const ArrowRight = (props: IconProps) => <Svg {...props}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Svg>
export const ArrowUpRight = (props: IconProps) => <Svg {...props}><path d="M7 7h10v10" /><path d="M7 17 17 7" /></Svg>
export const Check = (props: IconProps) => <Svg {...props}><path d="M20 6 9 17l-5-5" /></Svg>
export const CheckCircle2 = (props: IconProps) => <Svg {...props}><circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" /></Svg>
export const Clock = (props: IconProps) => <Svg {...props}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></Svg>
export const ExternalLink = (props: IconProps) => <Svg {...props}><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Svg>
export const Info = (props: IconProps) => <Svg {...props}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></Svg>
export const Loader2 = (props: IconProps) => <Svg {...props}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></Svg>
export const Mail = (props: IconProps) => <Svg {...props}><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></Svg>
export const MapPin = (props: IconProps) => <Svg {...props}><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></Svg>
export const Menu = (props: IconProps) => <Svg {...props}><path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" /></Svg>
export const MessageSquareText = (props: IconProps) => <Svg {...props}><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /><path d="M7 11h10" /><path d="M7 15h6" /><path d="M7 7h8" /></Svg>
export const Minus = (props: IconProps) => <Svg {...props}><path d="M5 12h14" /></Svg>
export const Phone = (props: IconProps) => <Svg {...props}><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></Svg>
export const Plus = (props: IconProps) => <Svg {...props}><path d="M5 12h14" /><path d="M12 5v14" /></Svg>
export const Search = (props: IconProps) => <Svg {...props}><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></Svg>
export const ShieldCheck = (props: IconProps) => <Svg {...props}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></Svg>
export const Star = (props: IconProps) => <Svg {...props}><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" /></Svg>
export const X = (props: IconProps) => <Svg {...props}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>
