import { mkdir } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import express from 'express'
import mongoose from 'mongoose'
import { seed, Website, WelcomePage, SiteSettings } from './db.js'
import { capture, media, thumbs, rendererToken } from './thumbs.js'
import { validName, mediaQuery } from './media-refs.js'
import { createAuth } from './auth.js'
import { registerAdminRoutes } from './admin-routes.js'

const { MONGODB_URI, SESSION_SECRET, PORT = 3001, NODE_ENV } = process.env
if (!MONGODB_URI || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error('Set MONGODB_URI and a SESSION_SECRET of 32+ characters in .env')
}

const app = express()
// Behind one reverse proxy, read the visitor's address from it so login limits are per visitor, not shared.
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.use(express.json({ limit: '100kb' }))

const auth = createAuth({ SESSION_SECRET, NODE_ENV })
app.use('/api', auth.csrf)
app.post('/api/login', auth.login)

const published = async () => (await Website.find({ visible: true, published: { $ne: null } }).sort('order').lean())
  .map(w => ({ slug: w.slug, order: w.order, config: w.published }))
const publicWelcome = async () => (await WelcomePage.findById('welcome').lean()).published
const publicSettings = async () => (await SiteSettings.findById('settings').lean()).config
app.get('/api/public/site', async (req, res) => res.json(await published()))
app.get('/api/public/branding', async (req, res) => res.json({ welcome: await publicWelcome(), settings: await publicSettings() }))

// Everything after this point needs a signed-in admin.
app.use('/api', async (req, res, next) => {
  req.admin = await auth.session(req)
  if (!req.admin) return res.status(401).json({ error: 'Please sign in.' })
  next()
})

registerAdminRoutes(app, { logout: auth.logout, changePassword: auth.changePassword })
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

// Public build assets and preview screenshots. Hashed assets can be cached for a long time.
const publicStatic = {
  index: false,
  setHeaders(res, filePath) {
    res.set('X-Content-Type-Options', 'nosniff')
    if (filePath.replaceAll('\\', '/').includes('/assets/')) res.set('Cache-Control', 'public, max-age=31536000, immutable')
    else if (filePath.replaceAll('\\', '/').includes('/previews/')) res.set('Cache-Control', 'public, max-age=86400')
  }
}
app.use(express.static('dist', publicStatic))
app.get('/index.html', (req, res) => res.redirect(302, '/'))

// Published data goes into the page itself, so visitors see no flash and never receive drafts.
app.get('/', async (req, res) => {
  const [sites, welcome, settings] = await Promise.all([published(), publicWelcome(), publicSettings()])
  const json = value => JSON.stringify(value).replaceAll('<', '\\u003c')
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const html = readFileSync('dist/index.html', 'utf8')
    .replace(/<title>.*?<\/title>/, () => '<title>' + escape(settings.seoTitle || settings.siteName) + '</title>')
    .replace('<head>', () => '<head><meta name="description" content="' + escape(settings.seoDescription) + '">' +
      (settings.favicon ? '<link rel="icon" href="' + escape(settings.favicon) + '">' : '') +
      '<script>window.__SITE__=' + json(sites) + ';window.__WELCOME__=' + json(welcome) + ';window.__SETTINGS__=' + json(settings) + '</script>')
  res.set('Cache-Control', 'no-store').type('html').send(html)
})

app.get('/admin', (req, res) => res.sendFile('admin.html', { root: 'dist-admin' }))

app.get('/media/:name', async (req, res, next) => {
  const name = req.params.name
  if (!validName(name)) return res.status(404).end()
  const url = '/media/' + name
  res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' })
  const authorized = req.headers['x-arc-renderer'] === rendererToken || await auth.session(req)
  if (!authorized &&
    !(await Website.exists({ visible: true, ...mediaQuery(url, 'published') })) &&
    !(await WelcomePage.exists(mediaQuery(url, 'published'))) &&
    !(await SiteSettings.exists(mediaQuery(url, 'config')))) return res.status(404).end()
  res.sendFile(name, { root: media, cacheControl: false }, e => { if (e && !res.headersSent) res.status(404).end() })
})
app.use('/media', (req, res) => res.status(404).end())

app.use(express.static('dist-admin', { index: false }))
app.use((err, req, res, next) => {
  const status = err.name === 'MulterError' ? 400 : err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 500 ? 'Something went wrong. Please try again.' : err.message })
})

await mongoose.connect(MONGODB_URI)
await mkdir(media, { recursive: true })
await mkdir(thumbs, { recursive: true })
await seed()
app.listen(PORT, async () => {
  console.log('Arc Studio on http://localhost:' + PORT)
  for (const w of await Website.find().lean()) if (w.thumbRev !== w.revision) capture(w.slug)
})
