#!/usr/bin/env node
/**
 * Release gate from the project rules:
 *  1. every maintained file ≤ 300 physical lines (code, styles, SQL, config, scripts)
 *  2. dependency direction: Frontend app → features → shared; Backend app → features → platform
 *  3. no deep imports into another feature (Frontend uses each feature's index.ts)
 *  4. no import cycles inside a workspace
 * Exits 1 on any violation.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MAX_LINES = 300
const CODE = /\.(ts|tsx|mjs|js|css|sql)$/
const SKIP_DIR = new Set(['node_modules', '.next', 'uploads', 'public', 'dist', 'out', 'test-results'])
const SKIP_FILE = new Set(['next-env.d.ts'])
const problems = []

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIR.has(name) || name.startsWith('.')) continue
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (CODE.test(name) && !SKIP_FILE.has(name)) out.push(full)
  }
  return out
}

const files = ['Frontend', 'Backend', 'Database', 'scripts'].flatMap((d) => walk(path.join(ROOT, d)))
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n')
  const count = lines.at(-1) === '' ? lines.length - 1 : lines.length
  if (count > MAX_LINES) problems.push(`${path.relative(ROOT, file)}: ${count} lines (max ${MAX_LINES})`)
}

const IMPORT = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g
const EXT = ['.ts', '.tsx', '/index.ts', '/index.tsx']

function resolve(from, spec, srcRoot) {
  let base
  if (spec.startsWith('@/')) base = path.join(srcRoot, spec.slice(2))
  else if (spec.startsWith('.')) base = path.resolve(path.dirname(from), spec)
  else return null
  if (existsSync(base) && statSync(base).isFile()) return base
  for (const ext of EXT) if (existsSync(base + ext)) return base + ext
  return null
}

function checkWorkspace(name, layers) {
  const srcRoot = path.join(ROOT, name, 'src')
  const sources = walk(srcRoot).filter((f) => /\.(ts|tsx)$/.test(f))
  const graph = new Map()
  const layerOf = (file) => path.relative(srcRoot, file).split(path.sep)[0]
  const featureOf = (file) => { const p = path.relative(srcRoot, file).split(path.sep); return p[0] === 'features' ? p[1] : null }
  for (const file of sources) {
    const deps = []
    for (const m of readFileSync(file, 'utf8').matchAll(IMPORT)) {
      const spec = m[1] ?? m[2]
      const target = resolve(file, spec, srcRoot)
      if (!target) continue
      deps.push(target)
      const from = layerOf(file), to = layerOf(target)
      const rel = path.relative(ROOT, file)
      if ((layers[from] ?? []).includes(to)) problems.push(`${rel}: ${from}/ must not import ${to}/ (${spec})`)
      const ff = featureOf(file), tf = featureOf(target)
      if (name === 'Frontend' && tf && ff && ff !== tf) {
        const inner = path.relative(path.join(srcRoot, 'features', tf), target)
        if (!/^index\.tsx?$/.test(inner)) problems.push(`${rel}: deep import into feature "${tf}" (${spec}); use @/features/${tf}`)
      }
    }
    graph.set(file, deps)
  }
  const state = new Map()
  const stack = []
  const visit = (file) => {
    state.set(file, 1); stack.push(file)
    for (const dep of graph.get(file) ?? []) {
      if (state.get(dep) === 1) {
        const cycle = stack.slice(stack.indexOf(dep)).concat(dep).map((f) => path.relative(srcRoot, f))
        problems.push(`${name}: import cycle ${cycle.join(' → ')}`)
      } else if (!state.has(dep)) visit(dep)
    }
    stack.pop(); state.set(file, 2)
  }
  for (const file of graph.keys()) if (!state.has(file)) visit(file)
  return sources.length
}

const fe = checkWorkspace('Frontend', { shared: ['features', 'app'], features: ['app'] })
const be = checkWorkspace('Backend', { platform: ['features', 'app'], features: ['app'] })
const db = checkWorkspace('Database', {})

if (problems.length) {
  console.error(`Architecture check failed (${problems.length}):\n` + problems.map((p) => `  - ${p}`).join('\n'))
  process.exit(1)
}
console.log(`Architecture check passed: ${files.length} files ≤ ${MAX_LINES} lines; boundaries and cycles clean (${fe} frontend, ${be} backend, ${db} database modules).`)
