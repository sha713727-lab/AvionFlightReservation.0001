import { SPOT as C } from './SpotDefs'

type SpotProps = { id: string }

/** Coins bouncing in a stack, star spinning, ticket sliding in along a live arrow. */
export function PointsSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className={`a-drop a-delay-${i + 1}`}>
          <ellipse cx="54" cy={120 - i * 12} rx="26" ry="9" fill="#b07c1c" />
          <ellipse cx="54" cy={116 - i * 12} rx="26" ry="9" fill={`url(#${id}-gold)`} />
        </g>
      ))}
      <path className="a-twinkle" d="m54 72 3 6 6.6 1-4.8 4.6 1.2 6.6L54 87l-6 3.2 1.2-6.6-4.8-4.6 6.6-1z" fill={C.white} />
      <path className="a-dash" d="M84 74c10-14 22-18 34-16" stroke={C.royal} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="m114 52 8 6-9 4z" fill={C.royal} />
      <g className="a-slide">
        <g filter={`url(#${id}-shadow)`} transform="rotate(-10 116 92)">
          <path d="M90 74h52a4 4 0 0 1 4 4v8a6 6 0 0 0 0 12v8a4 4 0 0 1-4 4H90a4 4 0 0 1-4-4v-8a6 6 0 0 0 0-12v-8a4 4 0 0 1 4-4z" fill={C.white} />
          <path d="M122 76v36" stroke={C.line} strokeWidth="2" strokeDasharray="3 3" />
          <rect x="94" y="84" width="22" height="4" rx="2" fill={C.royal} />
          <rect x="94" y="93" width="16" height="4" rx="2" fill={C.line} />
          <rect x="94" y="102" width="20" height="4" rx="2" fill={C.line} />
          <circle className="a-pulse" cx="134" cy="94" r="6" fill={C.gold} />
        </g>
      </g>
    </g>
  )
}

/** Two tickets trading places while the gold arrows rotate. */
export function ChangeSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <g className="a-float">
        <g filter={`url(#${id}-shadow)`} transform="rotate(-8 64 64)">
          <rect x="30" y="44" width="68" height="40" rx="8" fill={C.white} />
          <rect x="30" y="44" width="18" height="40" rx="8" fill={C.mist} />
          <rect x="56" y="54" width="32" height="5" rx="2.5" fill={C.line} />
          <rect x="56" y="66" width="22" height="5" rx="2.5" fill={C.line} />
        </g>
      </g>
      <g className="a-float-2">
        <g filter={`url(#${id}-shadow)`} transform="rotate(6 98 104)">
          <rect x="62" y="84" width="72" height="42" rx="8" fill={`url(#${id}-royal)`} />
          <rect x="62" y="84" width="18" height="42" rx="8" fill="#1748b0" />
          <rect x="88" y="95" width="34" height="5" rx="2.5" fill={C.white} opacity="0.9" />
          <rect x="88" y="107" width="22" height="5" rx="2.5" fill={C.white} opacity="0.5" />
        </g>
      </g>
      <g className="a-spin">
        <path d="M118 46a26 26 0 0 1 16 26" stroke={C.gold} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="m128 70 6 8 6-9z" fill={C.gold} />
      </g>
      <g className="a-spin">
        <path d="M40 120a26 26 0 0 1-14-24" stroke={C.gold} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="m20 98 6-8 6 9z" fill={C.gold} />
      </g>
    </g>
  )
}

/** Receipt lines print in while the refund coin flips. */
export function RefundSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <g filter={`url(#${id}-shadow)`}><path d="M46 30h58v100l-7-5-7 5-7-5-7 5-7-5-7 5-7-5-9 5z" fill={C.white} /></g>
      <rect className="a-print" x="56" y="44" width="38" height="5" rx="2.5" fill={C.royal} />
      <rect className="a-print a-delay-1" x="56" y="58" width="30" height="4" rx="2" fill={C.line} />
      <rect className="a-print a-delay-2" x="56" y="68" width="34" height="4" rx="2" fill={C.line} />
      <rect className="a-print a-delay-3" x="56" y="78" width="24" height="4" rx="2" fill={C.line} />
      <rect x="56" y="94" width="38" height="2" fill={C.line} />
      <rect className="a-pulse" x="74" y="102" width="20" height="6" rx="3" fill={C.mint} />
      <g className="a-flip">
        <circle cx="118" cy="104" r="20" fill={`url(#${id}-gold)`} filter={`url(#${id}-shadow)`} />
        <path d="M126 98h-12a6 6 0 0 0 0 12h4" stroke={C.white} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="m116 92-5 6 5 6" stroke={C.white} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}

/** Seat gently reclining with a confirmation check popping. */
export function SeatSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <rect x="28" y="130" width="104" height="5" rx="2.5" fill={C.line} />
      <g className="a-recline">
        <g filter={`url(#${id}-shadow)`}>
          <path d="M50 30h26a8 8 0 0 1 8 8v58H48l-6-56a9 9 0 0 1 8-10z" fill={`url(#${id}-royal)`} />
        </g>
        <rect x="54" y="38" width="22" height="12" rx="6" fill={C.white} opacity="0.85" />
      </g>
      <rect x="44" y="94" width="72" height="18" rx="9" fill="#1748b0" />
      <rect x="96" y="78" width="26" height="9" rx="4.5" fill={C.ink} />
      <path d="M60 112v20M100 112v20" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <circle className="a-ring" cx="120" cy="46" r="15" fill="none" stroke={C.mint} strokeWidth="2" />
      <g className="a-pulse">
        <circle cx="120" cy="46" r="15" fill={C.mint} filter={`url(#${id}-shadow)`} />
        <path d="m113 46 5 5 9-10" stroke={C.white} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}
