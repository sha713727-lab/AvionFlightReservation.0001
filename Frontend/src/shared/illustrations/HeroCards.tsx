const FONT = 'var(--font-jakarta)'
const DISPLAY = 'var(--font-nourd)'

/** Floating cards on the hero panorama. Each card animates via an outer group so its own position transform is kept. */
export function HeroCards() {
  return (
    <>
      <g className="hs-card">
        <g className="a-float" filter="url(#hs-shadow)">
          <g transform="translate(10 40) rotate(-5)">
            <rect width="250" height="124" rx="18" fill="#ffffff" />
            <rect width="250" height="36" rx="18" fill="#0b1b3a" />
            <rect y="18" width="250" height="18" fill="#0b1b3a" />
            <text x="18" y="24" fill="#ffffff" fontSize="12" fontWeight="700" letterSpacing="2" fontFamily={FONT}>BOARDING PASS</text>
            <text x="18" y="78" fill="#0b1b3a" fontSize="32" fontWeight="600" fontFamily={DISPLAY}>YYZ</text>
            <text x="164" y="78" fill="#0b1b3a" fontSize="32" fontWeight="600" fontFamily={DISPLAY}>CUN</text>
            <path className="a-dash" d="M98 67h50" stroke="#1e5bd8" strokeWidth="2" />
            <path d="m146 62 8 5-8 5z" fill="#1e5bd8" />
            <text x="18" y="104" fill="#8592a8" fontSize="11" fontFamily={FONT}>Toronto</text>
            <text x="164" y="104" fill="#8592a8" fontSize="11" fontFamily={FONT}>Cancún</text>
          </g>
        </g>
      </g>

      <g className="hs-card">
        <g className="a-float-2" filter="url(#hs-shadow)">
          <g transform="translate(455 0)">
            <rect width="290" height="84" rx="22" fill="#ffffff" />
            <circle cx="44" cy="42" r="26" fill="#eef4ff" />
            <circle className="a-ring" cx="44" cy="42" r="22" fill="none" stroke="#1f9d6b" strokeWidth="2" />
            <circle cx="44" cy="36" r="9" fill="#1e5bd8" />
            <path d="M28 58c3-10 9-13 16-13s13 3 16 13" fill="#1e5bd8" />
            <path d="M32 37a12 12 0 0 1 24 0" stroke="#0b1b3a" strokeWidth="3" fill="none" />
            <rect x="29" y="35" width="5" height="9" rx="2.5" fill="#0b1b3a" />
            <rect x="54" y="35" width="5" height="9" rx="2.5" fill="#0b1b3a" />
            <text x="84" y="36" fill="#0b1b3a" fontSize="15" fontWeight="700" fontFamily={FONT}>Specialist online</text>
            <circle className="a-pulse" cx="90" cy="56" r="5" fill="#1f9d6b" />
            <text x="102" y="60" fill="#51607a" fontSize="12" fontFamily={FONT}>A real person answers</text>
          </g>
        </g>
      </g>

      <g className="hs-card">
        <g className="a-float" filter="url(#hs-shadow)">
          <g transform="translate(930 50) rotate(4)">
            <rect width="262" height="96" rx="20" fill="#ffffff" />
            <g transform="translate(24 22)">
              <rect width="52" height="52" rx="14" fill="#eef4ff" />
              <rect x="12" y="12" width="28" height="30" rx="4" fill="#1e5bd8" />
              <rect className="a-blink" x="17" y="18" width="7" height="6" rx="1.5" fill="#d9a441" />
              <rect className="a-blink a-delay-2" x="28" y="18" width="7" height="6" rx="1.5" fill="#ffffff" />
              <rect className="a-blink a-delay-3" x="17" y="29" width="7" height="6" rx="1.5" fill="#ffffff" />
              <rect className="a-blink a-delay-1" x="28" y="29" width="7" height="6" rx="1.5" fill="#d9a441" />
            </g>
            <text x="92" y="44" fill="#0b1b3a" fontSize="15" fontWeight="700" fontFamily={FONT}>Ocean-view stay</text>
            <text x="92" y="66" fill="#51607a" fontSize="12" fontFamily={FONT}>Fees & cancellation checked</text>
          </g>
        </g>
      </g>

      <g className="hs-card">
        <g className="a-float-2" filter="url(#hs-shadow)">
          <g transform="translate(0 360)">
            <rect width="230" height="76" rx="20" fill="#ffffff" />
            <circle className="a-spin" cx="40" cy="38" r="20" fill="url(#hs-gold)" />
            <path d="m40 27 3.2 6.5 7 1-5 4.9 1.2 7L40 43l-6.3 3.4 1.2-7-5-4.9 7-1z" fill="#ffffff" />
            <text x="72" y="34" fill="#0b1b3a" fontSize="14" fontWeight="700" fontFamily={FONT}>Points vs cash</text>
            <text x="72" y="54" fill="#1f9d6b" fontSize="12" fontWeight="600" fontFamily={FONT}>Compared in writing</text>
          </g>
        </g>
      </g>

      <g className="hs-card">
        <g className="a-float" filter="url(#hs-shadow)">
          <g transform="translate(975 340)">
            <rect width="220" height="76" rx="20" fill="#ffffff" />
            <circle cx="40" cy="38" r="20" fill="#e2f5ec" />
            <path d="m31 38 6 6 12-13" stroke="#1f9d6b" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="72" y="34" fill="#0b1b3a" fontSize="14" fontWeight="700" fontFamily={FONT}>Fee in writing</text>
            <text x="72" y="54" fill="#51607a" fontSize="12" fontFamily={FONT}>Before any paid work</text>
          </g>
        </g>
      </g>
    </>
  )
}
