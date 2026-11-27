#!/usr/bin/env node
/**
 * Initial route JS = every script the server HTML loads for that route (script tags; legacy `nomodule` polyfills
 * are skipped because modern browsers never download them), compressed (gzip),
 * as the browser downloads it. Prefetches of other routes after load are excluded. Budget: 150 KiB.
 * Usage: node scripts/measure-initial-js.mjs [baseUrl] [route ...]
 */
import { gzipSync } from 'node:zlib'

const BUDGET_KIB = 150
const base = process.argv[2] ?? 'http://localhost:3100'
const routes = process.argv.slice(3).length ? process.argv.slice(3) : ['/', '/services', '/services/flight-booking', '/blog', '/blog/cash-vs-points-explained', '/help/points-redemption', '/contact', '/about']
const cache = new Map()
let failed = false

async function gz(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then(async (r) => gzipSync(Buffer.from(await r.arrayBuffer())).length))
  return cache.get(url)
}

for (const route of routes) {
  const html = await (await fetch(base + route)).text()
  const tags = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]).filter((tag) => !/\bnomodule\b/i.test(tag))
  const scripts = [...new Set(tags.map((tag) => /\ssrc="([^"]+\.js)"/.exec(tag)?.[1]).filter((src) => src !== undefined))]
  const sizes = await Promise.all(scripts.map((src) => gz(new URL(src, base).toString())))
  const total = sizes.reduce((a, b) => a + b, 0) / 1024
  const htmlKib = gzipSync(Buffer.from(html)).length / 1024
  const ok = total <= BUDGET_KIB
  if (!ok) failed = true
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${route.padEnd(34)} initial JS ${total.toFixed(1)} KiB (${scripts.length} files)  HTML ${htmlKib.toFixed(1)} KiB`)
}
process.exit(failed ? 1 : 0)
