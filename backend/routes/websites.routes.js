import { thumbs } from '../lib/paths.js'
import {
  listWebsites, createWebsite, reorder, duplicateWebsite, deleteWebsite, updateWebsite
} from '../services/websites.service.js'

export function registerWebsiteRoutes(app) {
  app.get('/api/admin/websites', async (req, res) => res.json(await listWebsites()))
  app.post('/api/admin/websites', async (req, res) => res.json(await createWebsite(req.body)))
  app.post('/api/admin/order', async (req, res) => {
    await reorder(req.body?.slugs)
    res.json({ ok: true })
  })
  app.post('/api/admin/websites/:slug/duplicate', async (req, res) => res.json(await duplicateWebsite(req.params.slug)))
  app.post('/api/admin/websites/:slug/delete', async (req, res) => {
    await deleteWebsite(req.params.slug)
    res.json({ ok: true })
  })
  app.get('/api/admin/thumbs/:slug', (req, res) => res.sendFile(
    req.params.slug.replace(/[^a-z0-9-]/g, '') + '.jpg',
    { root: thumbs },
    e => e && !res.headersSent && res.status(404).end()
  ))
  app.post('/api/admin/websites/:slug/:action', async (req, res) => res.json(
    await updateWebsite(req.params.slug, req.params.action, req.body?.revision, req.body?.config)
  ))
}
