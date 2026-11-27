'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { cx } from '@/shared/lib/cx'
import { type Pin, type Place, drawRoutes } from './drawRoutes'
import { drawGlobe, landDots, toVec } from './globe'

export type { Place }
export type GlobeTheme = { land: string; arc: string; glow: string; sphere: string; text: string }
/** Where the globe sits in its box: radius and centre as fractions of the box height / width. */
export type GlobeFrame = { radius: number; x: number; y: number }

type Props = {
  hub: Place
  places: Place[]
  theme: GlobeTheme
  frame?: GlobeFrame
  /** Longitude (degrees) kept facing the viewer; the globe sways gently around it when idle. */
  focusLon?: number
  /** Tilt (degrees) toward the north pole. */
  tilt?: number
  className?: string
  style?: CSSProperties
}

const RAD = Math.PI / 180
const DEFAULT_FRAME: GlobeFrame = { radius: 0.4, x: 0.5, y: 0.5 }

/**
 * Dotted globe with flight arcs from one hub. Comets run along each great circle and the
 * destination pulses on arrival. Drag sideways to spin; it settles back to its focus when idle.
 */
export function RouteGlobe({ hub, places, theme, frame = DEFAULT_FRAME, focusLon, tilt = 18, className, style }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [hover, setHover] = useState<Pin | null>(null)

  useEffect(() => {
    const el = host.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !cv || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dots = landDots(window.innerWidth < 640 ? 16000 : 26000)
    const hubVec = toVec(hub.lon, hub.lat)
    const routes = places.map((place, i) => ({ place, v: toVec(place.lon, place.lat), offset: i / places.length }))
    const baseYaw = (focusLon ?? hub.lon) * RAD
    const baseTilt = tilt * RAD
    const st = { yaw: baseYaw, tilt: baseTilt, vy: 0, vt: 0, drag: false, px: 0, py: 0, last: 0, idle: 0 }
    let W = 0, H = 0, dpr = 1, raf = 0, alive = true, visible = true, pins: Pin[] = []
    const t0 = performance.now()

    const radius = () => Math.min(W, H) * frame.radius
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = el.clientWidth
      H = el.clientHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
    }
    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const view = { cx: W * frame.x, cy: H * frame.y, r: radius(), yaw: st.yaw, tilt: st.tilt }
      drawGlobe(ctx, dots, view, theme.land, Math.max(1.4, view.r / 170), theme.glow, theme.sphere)
      pins = drawRoutes(ctx, hubVec, routes, view, theme, (now - t0) / 1000, reduced)
    }
    const tick = (now: number) => {
      raf = 0
      if (!alive || !visible || document.hidden) return
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0.016
      st.last = now
      if (!st.drag) {
        st.yaw += st.vy * dt
        st.tilt += st.vt * dt
        st.vy *= Math.pow(0.05, dt)
        st.vt *= Math.pow(0.05, dt)
        if (now - st.idle > 2500) {
          const target = baseYaw + Math.sin((now - t0) / 7000) * 0.22
          st.yaw += (target - st.yaw) * Math.min(1, dt * 0.6)
        }
        st.tilt = Math.max(-0.9, Math.min(0.9, st.tilt + (baseTilt - st.tilt) * Math.min(1, dt * 0.4)))
      }
      draw(now)
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (reduced) { draw(performance.now()); return }
      if (!raf && alive) { st.last = 0; raf = requestAnimationFrame(tick) }
    }
    const onDown = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId)
      Object.assign(st, { drag: true, px: e.clientX, py: e.clientY, vy: 0, vt: 0 })
      el.dataset.dragging = ''
    }
    const onMove = (e: PointerEvent) => {
      if (st.drag) {
        const r = radius()
        const dx = e.clientX - st.px
        const dy = e.clientY - st.py
        Object.assign(st, { px: e.clientX, py: e.clientY, vy: (-dx / r) * 30, vt: (dy / r) * 30, idle: performance.now() })
        st.yaw -= dx / r
        st.tilt = Math.max(-0.9, Math.min(0.9, st.tilt + dy / r))
        if (reduced) draw(performance.now())
        setHover(null)
        return
      }
      const box = cv.getBoundingClientRect()
      const x = e.clientX - box.left
      const y = e.clientY - box.top
      const near = pins.filter((p) => p.front).map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) })).sort((a, b) => a.d - b.d)[0]
      setHover(near && near.d < 18 ? near.p : null)
    }
    const onUp = () => { st.drag = false; st.idle = performance.now(); delete el.dataset.dragging }
    const onLeave = () => setHover(null)
    cv.addEventListener('pointerdown', onDown)
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerup', onUp)
    cv.addEventListener('pointercancel', onUp)
    cv.addEventListener('pointerleave', onLeave)
    const ro = new ResizeObserver(() => { size(); draw(performance.now()) })
    ro.observe(el)
    const io = new IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); if (visible) start() })
    io.observe(el)
    const onVisibility = () => { if (!document.hidden) start() }
    document.addEventListener('visibilitychange', onVisibility)
    size()
    start()
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      cv.removeEventListener('pointerdown', onDown)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerup', onUp)
      cv.removeEventListener('pointercancel', onUp)
      cv.removeEventListener('pointerleave', onLeave)
    }
  }, [hub, places, theme, frame, focusLon, tilt])

  return (
    <div ref={host} className={cx('rg', className)} style={{ color: theme.text, ...style }}>
      <canvas ref={canvas} className="rg__canvas" role="img" aria-label={`Globe with ${places.length} flight routes from ${hub.name}`} />
      {hover ? (
        <div className="rg__tip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
          <strong>{hover.place.name}</strong>
          {hover.place.note ? <span>{hover.place.note}</span> : null}
        </div>
      ) : null}
      <ul className="sr-only">
        {places.map((p) => <li key={p.name}>{hub.name} to {p.name}{p.note ? `, ${p.note}` : ''}</li>)}
      </ul>
    </div>
  )
}
