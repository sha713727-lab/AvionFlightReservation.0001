import { CallLink } from '@/features/leads'
import type { CashPointsItem, ContentBlock, SiteSettings } from '@/shared/api/types'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

/** Animated balance scale: cash on one side, points on the other. */
function BalanceIllustration() {
  return (
    <svg viewBox="0 0 420 260" className="ill h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="cvp-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4cd7a" /><stop offset="1" stopColor="#c98f26" /></linearGradient>
        <linearGradient id="cvp-royal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b7bf0" /><stop offset="1" stopColor="#1748b0" /></linearGradient>
      </defs>
      <ellipse cx="210" cy="238" rx="150" ry="12" fill="#0b1b3a" opacity="0.08" />
      <rect x="203" y="70" width="14" height="160" rx="7" fill="#0b1b3a" />
      <rect x="160" y="222" width="100" height="14" rx="7" fill="#0b1b3a" />
      <g className="a-sway" style={{ transformOrigin: '210px 70px', transformBox: 'view-box' }}>
        <rect x="70" y="64" width="280" height="10" rx="5" fill="#1b2b4d" />
        <path d="M95 74 70 140h50zM325 74l-25 66h50z" fill="none" stroke="#1b2b4d" strokeWidth="2" />
        <path d="M60 140h70a35 18 0 0 1-70 0z" fill="url(#cvp-royal)" />
        <path d="M290 140h70a35 18 0 0 1-70 0z" fill="url(#cvp-gold)" />
        <g className="a-float">
          <rect x="72" y="108" width="46" height="28" rx="5" fill="#1f9d6b" />
          <circle cx="95" cy="122" r="8" fill="#fff" opacity="0.85" />
          <text x="95" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1f9d6b" fontFamily="var(--font-jakarta)">$</text>
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} className={`a-drop a-delay-${i + 1}`}>
            <ellipse cx="325" cy={134 - i * 9} rx="20" ry="6" fill="#b07c1c" />
            <ellipse cx="325" cy={131 - i * 9} rx="20" ry="6" fill="url(#cvp-gold)" />
          </g>
        ))}
      </g>
      <circle className="a-pulse" cx="210" cy="66" r="12" fill="#d9a441" />
    </svg>
  )
}

export function CashVsPoints({ block, settings }: { block: ContentBlock<CashPointsItem>; settings: SiteSettings }) {
  return (
    <section aria-labelledby="cvp-title" className="bg-cloud py-24 md:py-28">
      <div className="container-page">
        <SectionHeading id="cvp-title" title={block.title} subtitle={block.subtitle} />
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="mx-auto w-full max-w-md"><BalanceIllustration /></Reveal>
          <div className="grid gap-4">
            {block.items.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.1}
                className={item.tone === 'points' ? 'rounded-[1.5rem] bg-gold-soft p-6' : 'rounded-[1.5rem] bg-white p-6 shadow-soft'}>
                <p className="text-sm font-bold text-slate">{item.label}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{item.value}</p>
                <p className="mt-1 text-slate">{item.note}</p>
              </Reveal>
            ))}
            {block.body ? <p className="text-sm text-mute">{block.body}</p> : null}
            <CallLink settings={settings} placement="cash-vs-points" variant="primary" size="lg" label={`Ask a specialist · ${settings.phoneDisplay}`} className="mt-2 self-start" />
          </div>
        </div>
      </div>
    </section>
  )
}
