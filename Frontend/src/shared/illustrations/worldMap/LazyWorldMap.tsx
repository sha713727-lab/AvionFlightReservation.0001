'use client'

import dynamic from 'next/dynamic'
import type { ComponentProps } from 'react'
import type { WorldMap as WorldMapType } from './WorldMap'

type Props = ComponentProps<typeof WorldMapType> & { bounds: NonNullable<ComponentProps<typeof WorldMapType>['bounds']> }

const WorldMap = dynamic(() => import('./WorldMap').then((module) => module.WorldMap), { ssr: false })

/**
 * Loads the dotted map (and its land data) after first paint. The placeholder has the map's exact aspect ratio
 * (equirectangular: degrees wide ÷ degrees tall), so nothing shifts when it arrives.
 */
export function LazyWorldMap(props: Props) {
  const { west, east, north, south } = props.bounds
  return (
    <div style={{ aspectRatio: `${east - west} / ${north - south}` }} className={props.className}>
      <WorldMap {...props} className="h-full w-full" />
    </div>
  )
}
