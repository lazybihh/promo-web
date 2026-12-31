// Optional, one-time update for installations that still have the original lavender preset.
import mongoose from 'mongoose'
import { Website } from '../models/website.model.js'

if (!process.env.MONGODB_URI) throw new Error('Missing MONGODB_URI in backend/.env')
try {
  await mongoose.connect(process.env.MONGODB_URI)
  const site = await Website.findOne({ slug: 'genzes' }).lean()
  const changes = {}
  for (const field of ['published', 'draft']) {
    if (site?.[field]?.background === 'T05') changes[field + '.background'] = 'T10'
  }
  if (!Object.keys(changes).length) {
    console.log('No GENZES T05 setting found. No change needed.')
  } else {
    const filter = { _id: site._id, revision: site.revision }
    for (const field of Object.keys(changes)) filter[field] = 'T05'
    const result = await Website.updateOne(filter, { $set: changes, $inc: { revision: 1 } })
    if (!result.modifiedCount) throw new Error('The website changed during the update. Reload and verify it.')
    console.log('GENZES switched to T10 for ' + Object.keys(changes).join(', '))
  }
} finally {
  await mongoose.disconnect()
}
