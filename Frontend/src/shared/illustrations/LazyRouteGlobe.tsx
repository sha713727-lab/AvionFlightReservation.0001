'use client'

import dynamic from 'next/dynamic'

/** The canvas globe (and its land data) loads right after first paint; its box keeps its size meanwhile. */
export const LazyRouteGlobe = dynamic(() => import('./routeGlobe/RouteGlobe').then((module) => module.RouteGlobe), { ssr: false })
