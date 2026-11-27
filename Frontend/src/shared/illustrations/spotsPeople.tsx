import { SPOT as C } from './SpotDefs'

type SpotProps = { id: string }

function Person({ x, y, scale = 1, body, className }: { x: number; y: number; scale?: number; body: string; className?: string }) {
  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <circle cx="0" cy="-26" r="11" fill="#f2c9a6" />
        <path d="M-11 -30a11 11 0 0 1 22 0c-4-4-18-4-22 0z" fill={C.ink} />
        <path d="M-18 14v-14a18 18 0 0 1 36 0v14z" fill={body} />
      </g>
    </g>
  )
}

/** Family of three waving beside a suitcase, with a heart pulsing above. */
export function FamilySpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <rect x="22" y="128" width="116" height="5" rx="2.5" fill={C.line} />
      <g filter={`url(#${id}-shadow)`}>
        <Person x={56} y={114} body={C.royal} className="a-float" />
        <Person x={104} y={114} body={C.gold} className="a-float-2" />
        <Person x={80} y={122} scale={0.7} body={C.mint} className="a-bob" />
      </g>
      <g className="a-bob a-delay-2">
        <rect x="118" y="96" width="22" height="30" rx="6" fill={`url(#${id}-royal)`} />
        <path d="M124 96v-5h10v5" stroke={C.ink} strokeWidth="2.5" fill="none" />
      </g>
      <path className="a-pulse" d="M80 46c-4-6-14-4-14 3 0 6 7 10 14 15 7-5 14-9 14-15 0-7-10-9-14-3z" fill={C.gold} />
    </g>
  )
}

/** Business traveller with a briefcase and a ticking clock. */
export function BusinessSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <rect x="22" y="128" width="116" height="5" rx="2.5" fill={C.line} />
      <g filter={`url(#${id}-shadow)`}>
        <Person x={66} y={112} body={C.ink} className="a-float" />
        <g className="a-swing">
          <rect x="82" y="100" width="30" height="22" rx="4" fill={`url(#${id}-gold)`} />
          <path d="M91 100v-4h12v4" stroke={C.ink} strokeWidth="2.5" fill="none" />
        </g>
      </g>
      <g transform="translate(116 52)">
        <circle r="18" fill={C.white} filter={`url(#${id}-shadow)`} />
        <circle r="18" fill="none" stroke={C.royal} strokeWidth="3" />
        <g className="a-spin-fast"><circle r="12" fill="none" /><path d="M0 0V-11" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" /></g>
        <g className="a-spin"><circle r="12" fill="none" /><path d="M0 0H8" stroke={C.gold} strokeWidth="2.5" strokeLinecap="round" /></g>
        <circle r="2.5" fill={C.ink} />
      </g>
    </g>
  )
}

/** Traveller on a phone call: sound waves ripple from the handset. */
export function SeniorSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <rect x="22" y="128" width="116" height="5" rx="2.5" fill={C.line} />
      <g filter={`url(#${id}-shadow)`}>
        <Person x={64} y={112} body={C.royal} className="a-float" />
        <rect x="74" y="74" width="9" height="16" rx="3" fill={C.ink} transform="rotate(-20 78 82)" />
      </g>
      <path className="a-blink" d="M94 72a12 12 0 0 1 0 16" stroke={C.gold} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path className="a-blink a-delay-2" d="M101 66a22 22 0 0 1 0 28" stroke={C.gold} strokeWidth="3" fill="none" strokeLinecap="round" />
      <g className="a-float-2">
        <rect x="106" y="38" width="38" height="24" rx="10" fill={C.white} filter={`url(#${id}-shadow)`} />
        <circle className="a-pulse" cx="117" cy="50" r="2.5" fill={C.royal} />
        <circle className="a-pulse a-delay-1" cx="125" cy="50" r="2.5" fill={C.royal} />
        <circle className="a-pulse a-delay-2" cx="133" cy="50" r="2.5" fill={C.royal} />
      </g>
    </g>
  )
}
