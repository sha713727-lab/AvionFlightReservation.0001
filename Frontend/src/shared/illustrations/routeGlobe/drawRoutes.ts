import { rotate, slerp, type Vec3, type View } from './globe'

export type Place = { name: string; lon: number; lat: number; note?: string }
export type Route = { place: Place; v: Vec3; offset: number }
export type Pin = { place: Place; x: number; y: number; front: boolean }
export type RouteColors = { arc: string; text: string }

const SEGMENTS = 48
const CYCLE_S = 3.6

const project = (v: Vec3, lift: number, view: View) => {
  const [x, y, z] = rotate(v, view.yaw, view.tilt)
  return { x: view.cx + x * view.r * lift, y: view.cy - y * view.r * lift, z }
}

/**
 * Great-circle arcs from the hub that lift off the surface, a comet looping along each one,
 * and an arrival pulse at the destination. Returns where each destination landed on screen.
 */
export function drawRoutes(ctx: CanvasRenderingContext2D, hub: Vec3, routes: Route[], view: View, colors: RouteColors, t: number, reduced: boolean): Pin[] {
  const pins: Pin[] = []
  const { cx, cy, r } = view
  const behind = (p: { x: number; y: number; z: number }) => p.z < 0 && Math.hypot(p.x - cx, p.y - cy) < r
  ctx.lineCap = 'round'
  ctx.strokeStyle = colors.arc

  for (const route of routes) {
    const dot = hub[0] * route.v[0] + hub[1] * route.v[1] + hub[2] * route.v[2]
    const height = 0.06 + Math.acos(Math.max(-1, Math.min(1, dot))) * 0.12
    const pts = Array.from({ length: SEGMENTS + 1 }, (_, k) => {
      const u = k / SEGMENTS
      return project(slerp(hub, route.v, u), 1 + Math.sin(Math.PI * u) * height, view)
    })

    ctx.lineWidth = 1.1
    for (let k = 0; k < SEGMENTS; k++) {
      const a = pts[k]
      const b = pts[k + 1]
      if (!a || !b) continue
      ctx.globalAlpha = behind(a) ? 0.06 : 0.4
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    }

    const phase = reduced ? 0.999 : (t / CYCLE_S + route.offset) % 1
    const head = Math.floor(Math.min(1, phase / 0.7) * SEGMENTS)
    ctx.lineWidth = 2.4
    for (let k = Math.max(0, head - 10); k < head; k++) {
      const a = pts[k]
      const b = pts[k + 1]
      if (!a || !b || behind(a)) continue
      ctx.globalAlpha = (1 - (head - k) / 10) * 0.95
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    }

    const end = pts[SEGMENTS]
    if (!end) continue
    const front = end.z > 0
    pins.push({ place: route.place, x: end.x, y: end.y, front })
    if (!front) continue
    ctx.globalAlpha = 1
    ctx.fillStyle = colors.arc
    ctx.beginPath(); ctx.arc(end.x, end.y, 2.8, 0, Math.PI * 2); ctx.fill()
    if (phase > 0.7) {
      const k = (phase - 0.7) / 0.3
      ctx.globalAlpha = 1 - k
      ctx.lineWidth = 1.4
      ctx.beginPath(); ctx.arc(end.x, end.y, 3 + k * 16, 0, Math.PI * 2); ctx.stroke()
    }
  }

  const h = project(hub, 1, view)
  if (h.z > 0) {
    ctx.globalAlpha = 1
    ctx.fillStyle = colors.text
    ctx.beginPath(); ctx.arc(h.x, h.y, 4.5, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3)
    ctx.strokeStyle = colors.text
    ctx.lineWidth = 1.2
    ctx.beginPath(); ctx.arc(h.x, h.y, 10, 0, Math.PI * 2); ctx.stroke()
  }
  ctx.globalAlpha = 1
  return pins
}
