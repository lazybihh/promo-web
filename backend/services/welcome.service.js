import { WelcomePage } from '../models/index.js'
import { cleanWelcome } from '../lib/validate.js'
import { checkImages } from './media.service.js'

const fail = (message, status) => Object.assign(new Error(message), { status })

export async function getPublishedWelcome() {
  return (await WelcomePage.findById('welcome').lean()).published
}

export async function getWelcome() {
  const w = await WelcomePage.findById('welcome').lean()
  return { ...w, slug: 'welcome', order: 1, visible: true }
}

export async function updateWelcome(action, revision, config) {
  if (!['draft', 'publish'].includes(action) || !Number.isInteger(revision)) throw fail('Unknown request', 400)
  const draft = cleanWelcome(config)
  await checkImages(draft)
  const w = await WelcomePage.findOneAndUpdate(
    { _id: 'welcome', revision },
    {
      $set: { draft, savedAt: new Date(), ...(action === 'publish' && { published: draft, publishedAt: new Date() }) },
      $inc: { revision: 1 }
    },
    { returnDocument: 'after' }
  ).lean()
  if (!w) throw fail('Welcome page changed in another window. Reload and try again.', 409)
  return { ...w, slug: 'welcome', order: 1, visible: true }
}
