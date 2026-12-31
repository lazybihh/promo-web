import { mkdir } from 'node:fs/promises'
import mongoose from 'mongoose'
import { env } from './config/env.js'
import { createApp } from './app.js'
import { Website } from './models/index.js'
import { media, thumbs } from './lib/paths.js'
import { seed } from './services/seed.service.js'
import { capture } from './services/thumbnail.service.js'

const app = createApp()
await mongoose.connect(env.MONGODB_URI)
await mkdir(media, { recursive: true })
await mkdir(thumbs, { recursive: true })
await seed()
app.listen(env.PORT, async () => {
  console.log('Arc Studio API on http://localhost:' + env.PORT)
  for (const w of await Website.find().lean()) if (w.thumbRev !== w.revision) capture(w.slug)
})
