import { getSettings, updateSettings } from '../services/settings.service.js'

export function registerSettingsRoutes(app) {
  app.get('/api/admin/settings', async (req, res) => res.json(await getSettings()))
  app.post('/api/admin/settings', async (req, res) => res.json(
    await updateSettings(req.body?.revision, req.body?.config)
  ))
}
