import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp, { type Metadata } from 'sharp'
import { problems } from '../../platform/http/problems.js'

export type StoredMedia = { kind: 'image' | 'video'; url: string; fileName: string; mimeType: string; sizeBytes: number; width: number | null; height: number | null }

const IMAGE_FORMATS = new Set(['jpeg', 'png', 'webp', 'avif', 'gif', 'heif'])
const MAX_IMAGE_WIDTH = 2400

/** Detects MP4 (ftyp box) and WebM (EBML header) from file bytes, never from the client's claimed type. */
function sniffVideo(bytes: Buffer): { ext: 'mp4' | 'webm'; mime: string } | null {
  if (bytes.length > 12 && bytes.subarray(4, 8).toString('ascii') === 'ftyp') return { ext: 'mp4', mime: 'video/mp4' }
  if (bytes.length > 4 && bytes.readUInt32BE(0) === 0x1a45dfa3) return { ext: 'webm', mime: 'video/webm' }
  return null
}

/**
 * Stores an upload. Images are decoded and re-encoded to WebP (metadata stripped, size capped),
 * so a disguised or malicious file cannot be served as-is. SVG and other formats are refused.
 */
export async function storeUpload(mediaDir: string, bytes: Buffer, limits: { imageBytes: number; videoBytes: number }): Promise<StoredMedia> {
  await mkdir(mediaDir, { recursive: true })
  const video = sniffVideo(bytes)
  if (video) {
    if (bytes.length > limits.videoBytes) throw problems.validation([{ field: 'file', message: 'Video is too large' }])
    const fileName = `${randomUUID()}.${video.ext}`
    await writeFile(path.join(mediaDir, fileName), bytes, { flag: 'wx' })
    return { kind: 'video', url: `/media/${fileName}`, fileName, mimeType: video.mime, sizeBytes: bytes.length, width: null, height: null }
  }

  if (bytes.length > limits.imageBytes) throw problems.validation([{ field: 'file', message: 'Image is too large' }])
  let metadata: Metadata
  try {
    metadata = await sharp(bytes, { limitInputPixels: 60_000_000 }).metadata()
  } catch {
    throw problems.validation([{ field: 'file', message: 'Upload a JPG, PNG, WebP or AVIF image, or an MP4/WebM video' }])
  }
  if (!metadata.format || !IMAGE_FORMATS.has(metadata.format)) {
    throw problems.validation([{ field: 'file', message: 'Unsupported image format' }])
  }
  const output = await sharp(bytes, { limitInputPixels: 60_000_000, animated: false })
    .rotate()
    .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true })
  const fileName = `${randomUUID()}.webp`
  await writeFile(path.join(mediaDir, fileName), output.data, { flag: 'wx' })
  return { kind: 'image', url: `/media/${fileName}`, fileName, mimeType: 'image/webp', sizeBytes: output.info.size, width: output.info.width, height: output.info.height }
}

export async function removeStored(mediaDir: string, fileName: string): Promise<void> {
  if (!/^[0-9a-f-]{36}\.(webp|mp4|webm)$/.test(fileName)) return
  await rm(path.join(mediaDir, fileName), { force: true })
}
