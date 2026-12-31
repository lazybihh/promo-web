// Run with the web server stopped. Dry-run unless explicitly given --apply.
import mongoose from 'mongoose'
import { readdir, stat, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Asset, Website, WelcomePage, SiteSettings } from '../models/index.js'
import { referenced, validName } from '../lib/media-refs.js'

if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in backend/.env')
await mongoose.connect(process.env.MONGODB_URI)
try {
  const [sites, welcome, settings] = await Promise.all([Website.find().lean(), WelcomePage.find().lean(), SiteSettings.find().lean()])
  const used = referenced([...sites, ...welcome].flatMap(w => [w.draft, w.published]).concat(settings.map(s => s.config)))
  const dir = resolve(process.env.DATA_DIR || 'data', 'media'), cutoff = Date.now() - 7 * 86400000
  const files = await readdir(dir).catch(e => e.code === 'ENOENT' ? [] : Promise.reject(e))
  const assets = await Asset.find().lean()
  const known = new Map(assets.map(a => [a._id, a]))
  const apply = process.argv.includes('--apply')
  let count = 0, bytes = 0
  for (const name of files) {
    if (!validName(name) || used.has(name)) continue
    const path = resolve(dir, name), info = await stat(path)
    if (!info.isFile() || Math.max(info.mtimeMs, +new Date(known.get(name)?.lastSeen || 0)) > cutoff) continue
    count++; bytes += info.size
    if (apply) { await rm(path); await Asset.deleteOne({ _id: name }) }
  }
  console.log((apply ? 'Removed ' : 'Would remove ') + count + ' unused old images (' + Math.round(bytes / 1024) + ' KB).')
} finally {
  await mongoose.disconnect()
}
