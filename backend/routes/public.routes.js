import { listPublished } from '../services/websites.service.js'
import { getPublishedWelcome } from '../services/welcome.service.js'
import { getPublicSettings } from '../services/settings.service.js'

export function registerPublicRoutes(app) {
  app.get('/api/public/site', async (req, res) => res.json(await listPublished()))
  app.get('/api/public/branding', async (req, res) => res.json({
    welcome: await getPublishedWelcome(),
    settings: await getPublicSettings()
  }))
}
