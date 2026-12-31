import { mkdir } from 'node:fs/promises'
import mongoose from 'mongoose'

// Errors can repeat the connection string, so credentials are removed before printing.
const safe = e => String(e?.message || e).replace(/mongodb(\+srv)?:\/\/\S+/g, '[database address hidden]')
const stop = (step, e) => {
  console.error(`Startup failed (${step}): ${safe(e)}`)
  process.exit(1)
}

let step = 'configuration'
try {
  const { env } = await import('./config/env.js')
  const { createApp } = await import('./app.js')
  const { Website } = await import('./models/index.js')
  const { media, thumbs } = await import('./lib/paths.js')
  const { seed } = await import('./services/seed.service.js')
  const { capture } = await import('./services/thumbnail.service.js')
  const app = createApp()
  step = 'MongoDB connection'
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  console.log('MongoDB connected')
  step = 'data setup'
  await mkdir(media, { recursive: true })
  await mkdir(thumbs, { recursive: true })
  await seed()
  step = 'listen'
  // Express 5 passes listen errors (such as a busy port) to this callback.
  const server = app.listen(env.PORT, async error => {
    if (error) stop(`port ${env.PORT}`, error)
    console.log('Arc Studio API running on port ' + server.address().port)
    try {
      for (const w of await Website.find().lean()) if (w.thumbRev !== w.revision) capture(w.slug)
    } catch (e) { console.error('Thumbnail check failed: ' + safe(e)) }
  })
} catch (e) { stop(step, e) }
