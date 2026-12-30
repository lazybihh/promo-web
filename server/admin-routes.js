import { createHash, randomBytes } from 'node:crypto'
import { writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import multer from 'multer'
import sharp from 'sharp'
import { Website, Asset, WelcomePage, SiteSettings } from './db.js'
import { clean, blank, cleanWelcome, cleanSettings } from './validate.js'
import { capture, media, thumbs } from './thumbs.js'
import { referenced } from './media-refs.js'

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10e6, files: 1 } })

async function checkImages(config) {
  for (const name of referenced([config])) {
    if (!await Asset.exists({ _id: name })) throw Object.assign(new Error('An image is missing. Upload it again.'), { status: 400 })
  }
}

async function create(config) {
  const last = await Website.findOne().sort('-order').lean()
  const stem = config.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'site'
  const site = await Website.create({ slug: stem + '-' + randomBytes(3).toString('hex'), order: (last?.order || 1) + 1, visible: false, draft: config, published: null })
  capture(site.slug)
  return site
}

// Admin API routes. They run after the sign-in check in server/index.js.
export function registerAdminRoutes(app, { logout, changePassword }) {
  app.post('/api/logout', logout)

  app.get('/api/admin/websites', async (req, res) => res.json(await Website.find().sort('order').lean()))

  app.post('/api/admin/uploads', upload.single('file'), async (req, res) => {
    const bytes = req.file?.buffer
    const meta = bytes && await sharp(bytes).metadata().catch(() => null)
    const ext = { png: 'png', jpeg: 'jpg', webp: 'webp' }[meta?.format]
    if (!ext || meta.width > 16000 || meta.height > 16000) {
      return res.status(400).json({ error: 'Upload a PNG, JPEG or WebP image, up to 10 MB and 16000 px per side.' })
    }
    // A full decode catches truncated files. The original bytes are kept, named by content, so nothing is ever overwritten.
    try { await sharp(bytes).stats() } catch { return res.status(400).json({ error: 'This image is damaged.' }) }
    const name = createHash('sha256').update(bytes).digest('hex') + '.' + ext
    await writeFile(resolve(media, name), bytes)
    await Asset.updateOne({ _id: name }, { width: meta.width, height: meta.height, bytes: bytes.length, lastSeen: new Date() }, { upsert: true })
    res.json({ url: '/media/' + name })
  })

  app.get('/api/admin/welcome', async (req, res) => {
    const w = await WelcomePage.findById('welcome').lean()
    res.json({ ...w, slug: 'welcome', order: 1, visible: true })
  })

  app.post('/api/admin/welcome/:action', async (req, res) => {
    const action = req.params.action, { revision, config } = req.body || {}
    if (!['draft', 'publish'].includes(action) || !Number.isInteger(revision)) return res.status(400).json({ error: 'Unknown request' })
    const draft = cleanWelcome(config)
    await checkImages(draft)
    const w = await WelcomePage.findOneAndUpdate(
      { _id: 'welcome', revision },
      { $set: { draft, savedAt: new Date(), ...(action === 'publish' && { published: draft, publishedAt: new Date() }) }, $inc: { revision: 1 } },
      { returnDocument: 'after' }
    ).lean()
    if (!w) return res.status(409).json({ error: 'Welcome page changed in another window. Reload and try again.' })
    res.json({ ...w, slug: 'welcome', order: 1, visible: true })
  })

  app.get('/api/admin/settings', async (req, res) => res.json(await SiteSettings.findById('settings').lean()))

  app.post('/api/admin/settings', async (req, res) => {
    const { revision, config } = req.body || {}
    if (!Number.isInteger(revision)) return res.status(400).json({ error: 'Invalid revision' })
    const next = cleanSettings(config)
    await checkImages(next)
    const result = await SiteSettings.findOneAndUpdate(
      { _id: 'settings', revision },
      { $set: { config: next }, $inc: { revision: 1 } },
      { returnDocument: 'after' }
    ).lean()
    if (!result) return res.status(409).json({ error: 'Settings changed in another window. Reload and try again.' })
    res.json(result)
  })

  app.post('/api/admin/password', changePassword)

  app.post('/api/admin/websites', async (req, res) => res.json(await create(clean({ ...blank, title: req.body?.title, url: req.body?.url }))))

  app.post('/api/admin/order', async (req, res) => {
    const slugs = req.body?.slugs, all = (await Website.find().lean()).map(w => w.slug)
    if (!Array.isArray(slugs) || slugs.length !== all.length || new Set(slugs).size !== all.length || !all.every(s => slugs.includes(s))) {
      return res.status(409).json({ error: 'The list changed. Reload and try again.' })
    }
    await Website.bulkWrite(slugs.map((slug, i) => ({ updateOne: { filter: { slug }, update: { order: i + 2 } } })))
    res.json({ ok: true })
  })

  app.post('/api/admin/websites/:slug/duplicate', async (req, res) => {
    const source = await Website.findOne({ slug: req.params.slug }).lean()
    if (!source) return res.status(404).json({ error: 'Website not found' })
    res.json(await create(clean({ ...source.draft, title: (source.draft.title.slice(0, 43) + ' copy') })))
  })

  // Images stay on disk: another website or an earlier version may use the same file.
  app.post('/api/admin/websites/:slug/delete', async (req, res) => {
    await Website.deleteOne({ slug: req.params.slug })
    await rm(resolve(thumbs, req.params.slug.replace(/[^a-z0-9-]/g, '') + '.jpg'), { force: true })
    res.json({ ok: true })
  })

  app.get('/api/admin/thumbs/:slug', (req, res) => res.sendFile(
    req.params.slug.replace(/[^a-z0-9-]/g, '') + '.jpg',
    { root: thumbs },
    e => e && !res.headersSent && res.status(404).end()
  ))

  // One update guarded by the revision: publishing is atomic and an old tab cannot overwrite newer work.
  app.post('/api/admin/websites/:slug/:action', async (req, res) => {
    const { slug, action } = req.params, { revision, config } = req.body || {}
    if (!['draft', 'publish', 'unpublish'].includes(action) || !Number.isInteger(revision)) return res.status(400).json({ error: 'Unknown request' })
    let set = { visible: false }
    if (action !== 'unpublish') {
      const draft = clean(config)
      await checkImages(draft)
      set = { draft, savedAt: new Date(), ...(action === 'publish' && { published: draft, visible: true, publishedAt: new Date() }) }
    }
    const site = await Website.findOneAndUpdate({ slug, revision }, { $set: set, $inc: { revision: 1 } }, { returnDocument: 'after' }).lean()
    if (!site) return res.status(409).json({ error: 'This website changed in another window. Reload to get the latest version.' })
    if (action !== 'unpublish' || site.thumbRev !== revision) capture(slug)
    else await Website.updateOne({ slug, revision: site.revision }, { thumbRev: site.revision })
    res.json(site)
  })
}
