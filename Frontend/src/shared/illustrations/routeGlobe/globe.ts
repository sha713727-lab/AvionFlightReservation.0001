import { ANTARCTIC_LAT, LAND, type Ring } from './landPolygons'

export type Vec3 = readonly [number, number, number]
export type View = { cx: number; cy: number; r: number; yaw: number; tilt: number }

const RAD = Math.PI / 180

/** lon/lat in degrees → unit vector. lon 0 faces the viewer (+z), north is +y. */
export function toVec(lon: number, lat: number): Vec3 {
  const la = lat * RAD
  const lo = lon * RAD
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]
}

/** Brings longitude `yaw` (radians) to the front, then tips the north pole toward the viewer by `tilt`. */
export function rotate(v: Vec3, yaw: number, tilt: number): Vec3 {
  const [x, y, z] = v
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const x1 = x * cy - z * sy
  const z1 = x * sy + z * cy
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  return [x1, y * ct - z1 * st, y * st + z1 * ct]
}

/** Spherical interpolation between two unit vectors (great-circle path). */
export function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const omega = Math.acos(dot)
  if (omega < 1e-6) return a
  const s = Math.sin(omega)
  const ka = Math.sin((1 - t) * omega) / s
  const kb = Math.sin(t * omega) / s
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]
}

type Box = { ring: Ring; minX: number; maxX: number; minY: number; maxY: number }
const BOXES: Box[] = LAND.map((ring) => {
  const xs = ring.map((p) => p[0])
  const ys = ring.map((p) => p[1])
  return { ring, minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) }
})

function inRing(ring: Ring, lon: number, lat: number): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]
    const b = ring[j]
    if (!a || !b) continue
    if (a[1] > lat !== b[1] > lat && lon < ((b[0] - a[0]) * (lat - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside
  }
  return inside
}

export function isLand(lon: number, lat: number): boolean {
  if (lat < ANTARCTIC_LAT) return true
  return BOXES.some((b) => lon >= b.minX && lon <= b.maxX && lat >= b.minY && lat <= b.maxY && inRing(b.ring, lon, lat))
}

const dotCache = new Map<number, Vec3[]>()

/** Evenly spread points (Fibonacci sphere) kept only where there is land. Cached per sample count. */
export function landDots(samples: number): Vec3[] {
  const cached = dotCache.get(samples)
  if (cached) return cached
  const dots: Vec3[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < samples; i++) {
    const y = 1 - ((i + 0.5) / samples) * 2
    const lat = Math.asin(y) / RAD
    const lon = ((((i * golden) / RAD) % 360) + 540) % 360 - 180
    if (isLand(lon, lat)) dots.push(toVec(lon, lat))
  }
  dotCache.set(samples, dots)
  return dots
}

/** Atmosphere glow, ocean disc and the front-facing land dots (dimmer toward the limb). */
export function drawGlobe(ctx: CanvasRenderingContext2D, dots: Vec3[], view: View, land: string, dot: number, glow: string, sphere: string) {
  const { cx, cy, r, yaw, tilt } = view
  const halo = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.22)
  halo.addColorStop(0, glow)
  halo.addColorStop(1, 'transparent')
  ctx.fillStyle = halo
  ctx.fillRect(cx - r * 1.4, cy - r * 1.4, r * 2.8, r * 2.8)

  const ocean = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r)
  ocean.addColorStop(0, sphere)
  ocean.addColorStop(1, 'rgb(6 16 40 / 0.9)')
  ctx.globalAlpha = 1
  ctx.fillStyle = ocean
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = land
  for (const v of dots) {
    const [x, y, z] = rotate(v, yaw, tilt)
    if (z <= 0) continue
    ctx.globalAlpha = 0.25 + z * 0.75
    ctx.fillRect(cx + x * r - dot / 2, cy - y * r - dot / 2, dot, dot)
  }
  ctx.globalAlpha = 1
}
