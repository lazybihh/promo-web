import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { Asset } from '../models/index.js'
import { media } from '../lib/paths.js'

export async function saveImage(bytes) {
  const meta = bytes && await sharp(bytes).metadata().catch(() => null)
  const ext = { png: 'png', jpeg: 'jpg', webp: 'webp' }[meta?.format]
  if (!ext || meta.width > 16000 || meta.height > 16000) {
    throw Object.assign(new Error('Upload a PNG, JPEG or WebP image, up to 10 MB and 16000 px per side.'), { status: 400 })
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
