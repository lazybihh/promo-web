import express from 'express'
import { env } from './config/env.js'
import { createAuth } from './services/auth.service.js'
import { cors } from './middleware/cors.js'
import { requireAdmin } from './middleware/auth.js'
import { errorHandler } from './middleware/error.js'
import { registerPublicRoutes } from './routes/public.routes.js'
import { registerAuthRoutes } from './routes/auth.routes.js'
import { registerAccountRoutes } from './routes/account.routes.js'
import { registerUploadRoutes } from './routes/uploads.routes.js'
import { registerWelcomeRoutes } from './routes/welcome.routes.js'
import { registerSettingsRoutes } from './routes/settings.routes.js'
import { registerWebsiteRoutes } from './routes/websites.routes.js'
import { registerMediaRoutes } from './routes/media.routes.js'

export function createApp() {
  const app = express()
  // Behind one reverse proxy, read the visitor's address from it so login limits are per visitor, not shared.
  if (env.TRUST_PROXY === '1') app.set('trust proxy', 1)
  app.use(cors(env.CLIENT_ORIGINS))
  app.use(express.json({ limit: '100kb' }))

  const auth = createAuth(env)
  app.use('/api', auth.csrf)
  registerAuthRoutes(app, auth)
  registerPublicRoutes(app)

  // Everything after this point needs a signed-in admin.
  app.use('/api', requireAdmin(auth))
  registerAccountRoutes(app, auth)
  registerUploadRoutes(app)
  registerWelcomeRoutes(app)
  registerSettingsRoutes(app)
  registerWebsiteRoutes(app)
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

  registerMediaRoutes(app, auth)
  app.use(errorHandler)
  return app
}
