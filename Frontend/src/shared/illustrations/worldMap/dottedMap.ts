import { isLand } from '../routeGlobe/globe'

/** Equirectangular projection onto an 800 × 400 canvas (the whole world). */
export const MAP_W = 800
export const MAP_H = 400
export const projectPoint = (lat: number, lng: number) => ({ x: (lng + 180) * (MAP_W / 360), y: (90 - lat) * (MAP_H / 180) })

export type MapBounds = { west: number; east: number; north: number; south: number }
export const WORLD: MapBounds = { west: -180, east: 180, north: 84, south: -60 }

/**
 * Land dots on a diagonal grid (odd rows shifted half a step), returned as one SVG path of tiny circles
 * so thousands of dots cost a single DOM node.
 */
export function dottedLandPath(bounds: MapBounds, step: number, radius: number): string {
  const tl = projectPoint(bounds.north, bounds.west)
  const br = projectPoint(bounds.south, bounds.east)
  const parts: string[] = []
  let row = 0
  for (let y = tl.y; y <= br.y; y += step, row++) {
    const lat = 90 - (y * 180) / MAP_H
    for (let x = tl.x + (row % 2 ? step / 2 : 0); x <= br.x; x += step) {
      const lng = (x * 360) / MAP_W - 180
      if (isLand(lng, lat)) parts.push(`M${(x - radius).toFixed(2)} ${y.toFixed(2)}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0`)
    }
  }
  return parts.join('')
}
