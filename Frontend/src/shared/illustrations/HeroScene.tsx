import { HeroCards } from './HeroCards'
import { LazyRouteGlobe } from './LazyRouteGlobe'
import type { GlobeFrame, GlobeTheme, Place } from './routeGlobe/RouteGlobe'

const TORONTO: Place = { name: 'Toronto', lon: -79.38, lat: 43.65 }
const ROUTES: Place[] = [
  { name: 'Vancouver', lon: -123.12, lat: 49.28, note: 'Canada' },
  { name: 'Calgary', lon: -114.07, lat: 51.05, note: 'Canada' },
  { name: 'New York', lon: -74.01, lat: 40.71, note: 'United States' },
  { name: 'Los Angeles', lon: -118.24, lat: 34.05, note: 'United States' },
  { name: 'Miami', lon: -80.19, lat: 25.76, note: 'United States' },
  { name: 'Cancún', lon: -86.85, lat: 21.16, note: 'Mexico' },
  { name: 'Punta Cana', lon: -68.37, lat: 18.58, note: 'Caribbean' },
  { name: 'London', lon: -0.13, lat: 51.5, note: 'Europe' },
  { name: 'Paris', lon: 2.35, lat: 48.86, note: 'Europe' },
  { name: 'Lisbon', lon: -9.14, lat: 38.72, note: 'Europe' },
  { name: 'Rome', lon: 12.5, lat: 41.9, note: 'Europe' },
]
const THEME: GlobeTheme = { land: '#9cc0ff', arc: '#e7b04f', glow: 'rgb(90 169 246 / 0.28)', sphere: 'rgb(30 91 216 / 0.55)', text: '#ffffff' }
const FRAME: GlobeFrame = { radius: 0.74, x: 0.5, y: 0.8 }

/** Hero visual: a live route globe from Toronto with the floating info cards layered on top (CSS entrance, see .hero-scene). */
export function HeroScene() {
  return (
    <div className="hero-scene relative h-[clamp(340px,46vw,600px)] w-full">
      <LazyRouteGlobe hub={TORONTO} places={ROUTES} theme={THEME} frame={FRAME} focusLon={-50} tilt={20} className="hs-globe absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_14%)]" />
      <svg viewBox="0 0 1200 460" className="ill pointer-events-none absolute inset-x-0 top-0 hidden h-auto w-full overflow-visible sm:block" aria-hidden="true">
        <defs>
          <linearGradient id="hs-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4cd7a" />
            <stop offset="1" stopColor="#c98f26" />
          </linearGradient>
          <filter id="hs-shadow" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#061334" floodOpacity="0.4" />
          </filter>
        </defs>
        <HeroCards />
      </svg>
    </div>
  )
}
