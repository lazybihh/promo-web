import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { Asset } from '../models/index.js'
import { media } from '../lib/paths.js'

// The type comes from the file's own header, never from its name or the browser.
export function videoType(bytes) {
  if (bytes?.subarray(4, 8).toString() === 'ftyp' && !/^(avif|avis|heic|heix|mif1)/.test(bytes.subarray(8, 12).toString())) return 'mp4'
  if (bytes?.subarray(0, 4).toString('hex') === '1a45dfa3' && bytes.subarray(0, 64).includes('webm')) return 'webm'
}

export async function saveUpload(bytes) {
  const ext = videoType(bytes)
  if (!ext) return saveImage(bytes)
  const name = createHash('sha256').update(bytes).digest('hex') + '.' + ext
  await writeFile(resolve(media, name), bytes)
  await Asset.updateOne({ _id: name }, { bytes: bytes.length, lastSeen: new Date() }, { upsert: true })
  return { url: '/media/' + name }
}

export async function saveImage(bytes) {
  if (bytes?.length > 10 * 1024 * 1024) throw Object.assign(new Error('Images must be 10 MB or smaller.'), { status: 400 })
  const meta = bytes && await sharp(bytes).metadata().catch(() => null)
  const ext = { png: 'png', jpeg: 'jpg', webp: 'webp' }[meta?.format]
  if (!ext || meta.width > 16000 || meta.height > 16000) {
    throw Object.assign(new Error('Upload a PNG, JPEG or WebP image (16000 px per side at most), or an MP4 or WebM video.'), { status: 400 })
  }
  // A full decode catches truncated files. The original bytes are kept, named by content, so nothing is ever overwritten.
  try { await sharp(bytes).stats() } catch {
    throw Object.assign(new Error('This image is damaged.'), { status: 400 })
  }
  const name = createHash('sha256').update(bytes).digest('hex') + '.' + ext
  await writeFile(resolve(media, name), bytes)
  await Asset.updateOne({ _id: name }, { width: meta.width, height: meta.height, bytes: bytes.length, lastSeen: new Date() }, { upsert: true })
  return { url: '/media/' + name }
}
