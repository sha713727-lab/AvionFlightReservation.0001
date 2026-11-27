import { SPOT as C } from './SpotDefs'

type SpotProps = { id: string }

/** Plane gliding over drifting clouds along a live dashed route. */
export function FlightSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <g className="a-drift"><path d="M22 118c10-9 22-9 30-2 6-10 24-12 32-1 9-5 22-1 24 9H22z" fill={C.white} opacity="0.95" /></g>
      <g className="a-drift a-delay-3"><path d="M96 64c5-5 12-5 16-1 3-5 13-6 17 0 5-2 11 0 12 5H96z" fill={C.white} opacity="0.8" /></g>
      <path className="a-dash" d="M30 104C52 64 92 44 136 38" stroke={C.royal} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <g className="a-glide">
        <g filter={`url(#${id}-shadow)`} transform="translate(98 26) rotate(-18)">
          <path d="M0 22 50 14c6-1 10 2 10 6s-4 7-10 6L0 22z" fill={C.white} />
          <path d="M22 18 8 0h9l22 16zM24 25 12 42h9l20-15z" fill={`url(#${id}-royal)`} />
          <path d="M2 20 0 8h6l8 12z" fill={C.royal} />
          <circle cx="46" cy="19" r="2" fill={C.sky} />
          <circle cx="39" cy="19.5" r="2" fill={C.sky} />
        </g>
      </g>
      <circle className="a-ring" cx="30" cy="104" r="8" fill="none" stroke={C.royal} strokeWidth="2" />
      <circle cx="30" cy="104" r="6" fill={C.white} stroke={C.royal} strokeWidth="3" />
      <circle className="a-pulse" cx="132" cy="122" r="5" fill={C.gold} />
    </g>
  )
}

/** Hotel tower: windows light up one by one under a twinkling star sign. */
export function HotelSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <rect x="20" y="132" width="120" height="6" rx="3" fill={C.line} />
      <g filter={`url(#${id}-shadow)`}>
        <rect x="46" y="40" width="68" height="94" rx="8" fill={C.white} />
        <rect x="46" y="40" width="68" height="16" rx="8" fill={`url(#${id}-royal)`} />
      </g>
      <path className="a-twinkle" d="m80 43 2.4 4.8 5.3.8-3.8 3.7.9 5.3L80 55l-4.8 2.6.9-5.3-3.8-3.7 5.3-.8z" fill={C.gold} />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={55 + col * 18} y={64 + row * 15} width="11" height="9" rx="2"
            className={(row + col) % 2 === 0 ? `a-blink a-delay-${((row + col) % 4) + 1}` : undefined}
            fill={(row + col) % 2 === 0 ? C.gold : C.mist} />
        )),
      )}
      <rect x="72" y="118" width="16" height="16" rx="3" fill={C.ink} />
      <path className="a-sway" d="M22 132V98c0-6 10-10 14 0v34z" fill={C.royal} opacity="0.25" />
      <path className="a-sway a-delay-2" d="M124 132v-40c0-7 12-10 16 0v40z" fill={C.royal} opacity="0.18" />
    </g>
  )
}

/** Suitcase rolling gently with a swinging luggage tag. */
export function BaggageSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <g className="a-bob">
        <path d="M66 40V30a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v10" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
        <g filter={`url(#${id}-shadow)`}><rect x="46" y="40" width="68" height="88" rx="14" fill={`url(#${id}-royal)`} /></g>
        <rect x="60" y="52" width="6" height="64" rx="3" fill={C.white} opacity="0.35" />
        <rect x="94" y="52" width="6" height="64" rx="3" fill={C.white} opacity="0.35" />
        <circle className="a-spin-fast" cx="60" cy="134" r="6" fill={C.ink} stroke={C.line} strokeWidth="2" strokeDasharray="3 3" />
        <circle className="a-spin-fast" cx="100" cy="134" r="6" fill={C.ink} stroke={C.line} strokeWidth="2" strokeDasharray="3 3" />
        <path d="M114 60c10 0 14 4 18 14" stroke={C.ink} strokeWidth="2" fill="none" />
        <g className="a-swing">
          <g transform="rotate(18 134 84)">
            <rect x="124" y="72" width="22" height="30" rx="5" fill={C.gold} />
            <circle cx="135" cy="79" r="2.5" fill={C.white} />
            <rect x="129" y="87" width="12" height="3" rx="1.5" fill={C.white} />
            <rect x="129" y="93" width="8" height="3" rx="1.5" fill={C.white} />
          </g>
        </g>
      </g>
    </g>
  )
}

/** Folded map: the route draws itself and both pins bounce. */
export function PlanningSpot({ id }: SpotProps) {
  return (
    <g>
      <circle cx="80" cy="82" r="62" fill={`url(#${id}-sky)`} />
      <g filter={`url(#${id}-shadow)`}><path d="M24 46 58 36l44 12 34-10v80l-34 10-44-12-34 10z" fill={C.white} /></g>
      <path d="M58 36v80M102 48v80" stroke={C.line} strokeWidth="2" />
      <path className="a-dash" d="M38 102c14-4 16-30 34-28s16 26 32 20 14-28 22-36" stroke={C.royal} strokeWidth="3" fill="none" strokeLinecap="round" />
      <g className="a-drop">
        <path d="M38 104c-8-10-10-14-10-19a10 10 0 0 1 20 0c0 5-2 9-10 19z" fill={C.gold} />
        <circle cx="38" cy="85" r="3.5" fill={C.white} />
      </g>
      <g className="a-drop a-delay-3">
        <path d="M126 64c-8-10-10-14-10-19a10 10 0 0 1 20 0c0 5-2 9-10 19z" fill={`url(#${id}-royal)`} />
        <circle cx="126" cy="45" r="3.5" fill={C.white} />
      </g>
    </g>
  )
}
