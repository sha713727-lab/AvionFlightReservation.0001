'use client'

import { useId, useMemo, useRef } from 'react'
import { useScrollReveal } from '@/shared/motion/inView'
import { cx } from '@/shared/lib/cx'
import { dottedLandPath, type MapBounds, projectPoint, WORLD } from './dottedMap'

/** `side` puts the label at that corner of the dot (default top-right). */
type MapPoint = { lat: number; lng: number; label?: string; side?: 'tr' | 'tl' | 'br' | 'bl' }
export type MapRoute = { start: MapPoint; end: MapPoint }

type Props = {
  dots: MapRoute[]
  lineColor?: string
  dotColor?: string
  labelColor?: string
  /** Visible part of the world; the dot grid is generated only inside it. */
  bounds?: MapBounds
  /** Dot grid spacing and dot radius in map units (the full world is 800 wide). */
  grid?: { step: number; radius: number }
  className?: string
}

const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const lift = Math.max(12, Math.hypot(b.x - a.x, b.y - a.y) * 0.32)
  return `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - lift} ${b.x} ${b.y}`
}

/**
 * Dotted world map with animated flight routes: each arc draws in when scrolled into view, a light
 * travels along it on a loop, and both ends pulse. Purely decorative; the route list is given as text nearby.
 */
export function WorldMap({ dots, lineColor = '#0ea5e9', dotColor = 'rgb(255 255 255 / 0.25)', labelColor = 'rgb(255 255 255 / 0.85)', bounds = WORLD, grid = { step: 4, radius: 0.9 }, className }: Props) {
  const id = useId().replace(/:/g, '')
  const svg = useRef<SVGSVGElement>(null)
  const { armed, seen } = useScrollReveal(svg, '0px 0px -30% 0px')
  const land = useMemo(() => dottedLandPath(bounds, grid.step, grid.radius), [bounds, grid.step, grid.radius])
  const tl = projectPoint(bounds.north, bounds.west)
  const br = projectPoint(bounds.south, bounds.east)
  const routes = dots.map((dot) => {
    const a = projectPoint(dot.start.lat, dot.start.lng)
    const b = projectPoint(dot.end.lat, dot.end.lng)
    return { ...dot, a, b, d: curve(a, b) }
  })
  const points = new Map<string, { x: number; y: number; label?: string | undefined; side?: MapPoint['side'] }>()
  for (const r of routes) {
    points.set(`${r.a.x},${r.a.y}`, { ...r.a, label: r.start.label, side: r.start.side })
    points.set(`${r.b.x},${r.b.y}`, { ...r.b, label: r.end.label, side: r.end.side })
  }
  const unit = (br.x - tl.x) / 100

  return (
    <svg ref={svg} viewBox={`${tl.x} ${tl.y} ${br.x - tl.x} ${br.y - tl.y}`} className={cx('wm pointer-events-none h-auto w-full select-none', armed && 'is-armed', seen && 'is-in', className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-line`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0" />
          <stop offset="8%" stopColor={lineColor} stopOpacity="1" />
          <stop offset="92%" stopColor={lineColor} stopOpacity="1" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={land} fill={dotColor} />
      {routes.map((r, i) => (
        <g key={`${r.d}-${i}`}>
          <path className="wm-route" d={r.d} pathLength={1} fill="none" stroke={`url(#${id}-line)`} strokeWidth={unit * 0.14} strokeLinecap="round" style={{ transitionDelay: `${0.35 * i}s` }} />
          {armed && !seen ? null : (
            <circle className="wm-mover" r={unit * 0.24} fill="#ffffff">
              <animateMotion dur={`${3.2 + (i % 3) * 0.6}s`} begin={`${1 + 0.35 * i}s`} repeatCount="indefinite" path={r.d} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={`${3.2 + (i % 3) * 0.6}s`} begin={`${1 + 0.35 * i}s`} repeatCount="indefinite" />
            </circle>
          )}
        </g>
      ))}
      {[...points.values()].map((p) => (
        <g key={`${p.x},${p.y}`}>
          <circle cx={p.x} cy={p.y} r={unit * 0.3} fill={lineColor} />
          {(
            <circle className="wm-pulse" cx={p.x} cy={p.y} r={unit * 0.3} fill={lineColor} opacity="0.5">
              <animate attributeName="r" from={unit * 0.3} to={unit * 1.3} dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.5" to="0" dur="1.6s" repeatCount="indefinite" />
            </circle>
          )}
          {p.label ? (
            <text x={p.x + (p.side?.endsWith('l') ? -1 : 1) * unit * 0.7} y={p.y + (p.side?.startsWith('b') ? unit * 1.6 : -unit * 0.7)}
              textAnchor={p.side?.endsWith('l') ? 'end' : 'start'} fill={labelColor} fontSize={unit * 1.12} fontWeight="600" fontFamily="var(--font-jakarta)">{p.label}</text>
          ) : null}
        </g>
      ))}
    </svg>
  )
}
