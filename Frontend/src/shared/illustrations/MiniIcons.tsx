import { useId } from 'react'
import { cx } from '@/shared/lib/cx'

export type MiniIconName = 'receipt' | 'headset' | 'shield' | 'globe' | 'clock' | 'star' | 'phone' | 'document' | 'compare' | 'check' | 'checklist'

const R = '#1e5bd8'
const G = '#d9a441'
const M = '#1f9d6b'
const I = '#0b1b3a'

function Glyph({ name, id }: { name: MiniIconName; id: string }) {
  switch (name) {
    case 'receipt':
      return <><path d="M18 10h28v44l-4-3-4 3-4-3-4 3-4-3-4 3-4-3z" fill="#fff" stroke={R} strokeWidth="2.5" strokeLinejoin="round" /><rect className="a-print" x="23" y="19" width="18" height="3" rx="1.5" fill={R} /><rect className="a-print a-delay-2" x="23" y="27" width="14" height="3" rx="1.5" fill={G} /><rect className="a-print a-delay-4" x="23" y="35" width="16" height="3" rx="1.5" fill={R} opacity="0.5" /></>
    case 'headset':
      return <><circle className="a-ring" cx="32" cy="34" r="18" fill="none" stroke={M} strokeWidth="2" /><g className="a-bob"><path d="M18 34a14 14 0 0 1 28 0" stroke={I} strokeWidth="3.5" fill="none" /><rect x="14" y="32" width="8" height="13" rx="4" fill={R} /><rect x="42" y="32" width="8" height="13" rx="4" fill={R} /><path d="M46 45c0 5-5 8-11 8" stroke={I} strokeWidth="2.5" fill="none" /><circle cx="34" cy="53" r="3" fill={G} /></g></>
    case 'shield':
      return <><g className="a-pulse"><path d="M32 8 50 15v14c0 12-8 21-18 25-10-4-18-13-18-25V15z" fill={`url(#${id}-g)`} /></g><path className="a-float" d="m24 31 6 6 11-12" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>
    case 'globe':
      return <><circle cx="32" cy="32" r="20" fill={`url(#${id}-g)`} /><g className="a-spin"><ellipse cx="32" cy="32" rx="9" ry="20" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" /><path d="M12 32h40" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" /></g><circle className="a-pulse" cx="44" cy="18" r="4" fill={G} /></>
    case 'clock':
      return <><circle cx="32" cy="32" r="20" fill="#fff" stroke={R} strokeWidth="3" /><g className="a-spin-fast"><circle cx="32" cy="32" r="13" fill="none" /><path d="M32 32V20" stroke={I} strokeWidth="3" strokeLinecap="round" /></g><g className="a-spin"><circle cx="32" cy="32" r="13" fill="none" /><path d="M32 32h9" stroke={G} strokeWidth="3" strokeLinecap="round" /></g><circle cx="32" cy="32" r="2.5" fill={I} /></>
    case 'star':
      return <path className="a-twinkle" d="m32 10 6.5 13.2 14.5 2.1-10.5 10.3 2.5 14.4L32 43.2l-13 6.8 2.5-14.4L11 25.3l14.5-2.1z" fill={`url(#${id}-gold)`} />
    case 'phone':
      return <><circle className="a-ring" cx="32" cy="32" r="16" fill="none" stroke={G} strokeWidth="2" /><g className="a-swing"><path d="M22 14c3-2 6-1 7 2l3 7c1 2 0 4-2 5l-3 2c2 5 6 9 11 11l2-3c1-2 3-3 5-2l7 3c3 1 4 4 2 7l-3 4c-2 2-5 3-8 2-12-4-22-14-26-26-1-3 0-6 2-8z" fill={`url(#${id}-g)`} /></g></>
    case 'document':
      return <><rect x="16" y="10" width="32" height="44" rx="6" fill="#fff" stroke={R} strokeWidth="2.5" /><rect className="a-print" x="22" y="20" width="20" height="3" rx="1.5" fill={R} /><rect className="a-print a-delay-2" x="22" y="28" width="16" height="3" rx="1.5" fill={R} opacity="0.5" /><g className="a-drop"><circle cx="44" cy="46" r="9" fill={M} /><path d="m40 46 3 3 5-6" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" /></g></>
    case 'compare':
      return <><g className="a-float"><rect x="10" y="14" width="20" height="30" rx="5" fill={`url(#${id}-g)`} /></g><g className="a-float-2"><rect x="34" y="20" width="20" height="30" rx="5" fill={`url(#${id}-gold)`} /></g><path className="a-dash" d="M20 52h24" stroke={I} strokeWidth="2.5" strokeLinecap="round" /></>
    case 'check':
      return <><circle className="a-ring" cx="32" cy="32" r="18" fill="none" stroke={M} strokeWidth="2" /><circle className="a-pulse" cx="32" cy="32" r="18" fill={M} /><path d="m23 32 6 6 12-13" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>
    case 'checklist':
      return <><rect x="14" y="10" width="36" height="46" rx="6" fill="#fff" stroke={R} strokeWidth="2.5" /><rect x="24" y="6" width="16" height="8" rx="3" fill={G} />{[22, 32, 42].map((y, i) => <g key={y}><path className={`a-pulse a-delay-${i + 1}`} d={`m19 ${y} 2.5 2.5 4.5-4.5`} stroke={M} strokeWidth="2.5" fill="none" strokeLinecap="round" /><rect x="30" y={y - 2} width="14" height="3" rx="1.5" fill={R} opacity="0.5" /></g>)}</>
  }
}

/** Small animated badges used on cards (trust, promises, steps). Decorative. */
export function MiniIcon({ name, className }: { name: MiniIconName; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 64 64" className={cx('ill overflow-visible', /\bsize-/.test(className ?? '') ? null : 'size-14', className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b7bf0" /><stop offset="1" stopColor="#1748b0" /></linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4cd7a" /><stop offset="1" stopColor="#c98f26" /></linearGradient>
      </defs>
      <Glyph name={name} id={id} />
    </svg>
  )
}
