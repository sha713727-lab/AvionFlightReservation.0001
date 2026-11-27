import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { after, before, describe, test } from 'node:test'
import sharp from 'sharp'
import { createTestApp, createTestDatabase, csrf, json, login, type TestApp, type TestDatabase } from './helpers.js'

type Media = { id: string; url: string; kind: string; mimeType: string; width: number; alt: string }
let db: TestDatabase
let t: TestApp
let cookie: string

/** Builds a multipart/form-data body by hand so the test controls every byte. */
function multipart(file: Buffer, filename: string, type: string, alt?: string) {
  const boundary = `----avio${Date.now()}`
  const parts: Buffer[] = []
  if (alt !== undefined) parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="alt"\r\n\r\n${alt}\r\n`))
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${type}\r\n\r\n`), file, Buffer.from(`\r\n--${boundary}--\r\n`))
  return { payload: Buffer.concat(parts), headers: { 'content-type': `multipart/form-data; boundary=${boundary}` } }
}
const upload = (file: Buffer, filename: string, type: string, alt?: string, headers: Record<string, string> = { cookie, ...csrf }) => {
  const body = multipart(file, filename, type, alt)
  return t.app.inject({ method: 'POST', url: '/api/v1/admin/media', headers: { ...headers, ...body.headers }, payload: body.payload })
}

before(async () => { db = await createTestDatabase('media'); t = await createTestApp(db); cookie = await login(t.app) })
after(async () => { await t.close(); await db.drop() })

describe('image uploads', () => {
  test('a large PNG is re-oriented, resized to 2400px and stored as WebP', async () => {
    const png = await sharp({ create: { width: 3200, height: 1600, channels: 3, background: '#1e5bd8' } }).png().toBuffer()
    const res = await upload(png, 'hero.png', 'image/png', 'Blue sky')
    assert.equal(res.statusCode, 201, res.body)
    const media = json<{ data: Media }>(res.body).data
    assert.match(media.url, /^\/media\/[0-9a-f-]{36}\.webp$/)
    assert.equal(media.mimeType, 'image/webp')
    assert.equal(media.width, 2400)
    assert.equal(media.alt, 'Blue sky')
    const served = await t.app.inject({ url: media.url })
    assert.equal(served.statusCode, 200)
    assert.equal(served.headers['content-type'], 'image/webp')
    assert.equal(served.headers['x-content-type-options'], 'nosniff')
    assert.match(String(served.headers['cache-control']), /immutable/)
  })

  test('files that only pretend to be images are rejected', async () => {
    assert.equal((await upload(Buffer.from('<?php echo 1; ?>'), 'shell.png', 'image/png')).statusCode, 422)
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>')
    assert.equal((await upload(svg, 'logo.svg', 'image/svg+xml')).statusCode, 422)
    assert.equal((await upload(Buffer.from('MZ\x90\x00 not a video'), 'clip.mp4', 'video/mp4')).statusCode, 422)
  })

  test('files over the size limit are refused', async () => {
    const big = Buffer.alloc(4 * 1024 * 1024, 1)
    const res = await upload(big, 'huge.png', 'image/png')
    assert.ok([413, 422].includes(res.statusCode), String(res.statusCode))
  })

  test('uploads need a session and the CSRF header', async () => {
    const png = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#fff' } }).png().toBuffer()
    assert.equal((await upload(png, 'a.png', 'image/png', undefined, {})).statusCode, 403)
    assert.equal((await upload(png, 'a.png', 'image/png', undefined, { cookie })).statusCode, 403)
    assert.equal((await upload(png, 'a.png', 'image/png', undefined, csrf)).statusCode, 401)
  })
})

describe('serving and deleting', () => {
  test('path traversal and unknown names return 404', async () => {
    for (const url of ['/media/..%2F..%2Fetc%2Fpasswd', '/media/../package.json', '/media/abc.webp', '/media/11111111-1111-1111-1111-111111111111.svg']) {
      assert.equal((await t.app.inject({ url })).statusCode, 404, url)
    }
  })

  test('deleting removes the row and the file', async () => {
    const png = await sharp({ create: { width: 20, height: 20, channels: 3, background: '#d9a441' } }).png().toBuffer()
    const media = json<{ data: Media }>((await upload(png, 'gold.png', 'image/png')).body).data
    const file = path.join(t.mediaDir, path.basename(media.url))
    assert.ok(existsSync(file))
    const res = await t.app.inject({ method: 'DELETE', url: `/api/v1/admin/media/${media.id}`, headers: { cookie, ...csrf } })
    assert.equal(res.statusCode, 204)
    assert.ok(!existsSync(file))
    assert.equal((await t.app.inject({ url: media.url })).statusCode, 404)
    assert.ok(readdirSync(t.mediaDir).every((f) => /^[0-9a-f-]{36}\.(webp|mp4|webm)$/.test(f)), 'only generated names on disk')
  })
})
