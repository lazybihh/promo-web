import { getWelcome, updateWelcome } from '../services/welcome.service.js'

export function registerWelcomeRoutes(app) {
  app.get('/api/admin/welcome', async (req, res) => res.json(await getWelcome()))
  app.post('/api/admin/welcome/:action', async (req, res) => res.json(
    await updateWelcome(req.params.action, req.body?.revision, req.body?.config)
  ))
}
