import { SiteSettings } from '../models/index.js'
import { cleanSettings } from '../lib/validate.js'
import { checkImages } from './media.service.js'

const fail = (message, status) => Object.assign(new Error(message), { status })

export async function getPublicSettings() {
  return (await SiteSettings.findById('settings').lean()).config
}

export async function getSettings() {
  return SiteSettings.findById('settings').lean()
}

export async function updateSettings(revision, config) {
  if (!Number.isInteger(revision)) throw fail('Invalid revision', 400)
  const next = cleanSettings(config)
  await checkImages(next)
  const result = await SiteSettings.findOneAndUpdate(
    { _id: 'settings', revision },
    { $set: { config: next }, $inc: { revision: 1 } },
    { returnDocument: 'after' }
  ).lean()
  if (!result) throw fail('Settings changed in another window. Reload and try again.', 409)
  return result
}
