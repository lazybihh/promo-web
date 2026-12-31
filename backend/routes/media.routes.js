import { media } from '../lib/paths.js'
import { validName } from '../lib/media-refs.js'
import { isPublicMedia } from '../services/media.service.js'
import { rendererToken } from '../services/thumbnail.service.js'

export function registerMediaRoutes(app, auth) {
  app.get('/media/:name', async (req, res) => {
    const name = req.params.name
    if (!validName(name)) return res.status(404).end()
    const url = '/media/' + name
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' })
    const authorized = req.headers['x-arc-renderer'] === rendererToken || await auth.session(req)
    if (!authorized && !await isPublicMedia(url)) return res.status(404).end()
    res.sendFile(name, { root: media, cacheControl: false }, e => { if (e && !res.headersSent) res.status(404).end() })
  })
  app.use('/media', (req, res) => res.status(404).end())
}
