import { randomBytes } from 'node:crypto'
import { rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Website } from '../models/index.js'
import { clean, blank } from '../lib/validate.js'
import { thumbs } from '../lib/paths.js'
import { checkImages } from './media.service.js'
import { capture } from './thumbnail.service.js'

const fail = (message, status) => Object.assign(new Error(message), { status })

export async function listPublished() {
  return (await Website.find({ visible: true, published: { $ne: null } }).sort('order').lean())
    .map(w => ({ slug: w.slug, order: w.order, config: w.published }))
}

export async function listWebsites() {
  return Website.find().sort('order').lean()
}

async function create(config) {
  const last = await Website.findOne().sort('-order').lean()
  const stem = config.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'site'
  const site = await Website.create({
    slug: stem + '-' + randomBytes(3).toString('hex'),
    order: (last?.order || 1) + 1,
    visible: false,
    draft: config,
    published: null
  })
  capture(site.slug)
  return site
}

export async function createWebsite(input) {
  return create(clean({ ...blank, title: input?.title, url: input?.url }))
}

export async function reorder(slugs) {
  const all = (await Website.find().lean()).map(w => w.slug)
  if (!Array.isArray(slugs) || slugs.length !== all.length || new Set(slugs).size !== all.length || !all.every(s => slugs.includes(s))) {
    throw fail('The list changed. Reload and try again.', 409)
  }
  await Website.bulkWrite(slugs.map((slug, i) => ({ updateOne: { filter: { slug }, update: { order: i + 2 } } })))
}

export async function duplicateWebsite(slug) {
  const source = await Website.findOne({ slug }).lean()
  if (!source) throw fail('Website not found', 404)
  return create(clean({ ...source.draft, title: source.draft.title.slice(0, 43) + ' copy' }))
}

// Images stay on disk: another website or an earlier version may use the same file.
export async function deleteWebsite(slug) {
  await Website.deleteOne({ slug })
  await rm(resolve(thumbs, slug.replace(/[^a-z0-9-]/g, '') + '.jpg'), { force: true })
}

// One update guarded by the revision: publishing is atomic and an old tab cannot overwrite newer work.
export async function updateWebsite(slug, action, revision, config) {
  if (!['draft', 'publish', 'unpublish'].includes(action) || !Number.isInteger(revision)) {
    throw fail('Unknown request', 400)
  }
  let set = { visible: false }
  if (action !== 'unpublish') {
    const draft = clean(config)
    await checkImages(draft)
    set = { draft, savedAt: new Date(), ...(action === 'publish' && { published: draft, visible: true, publishedAt: new Date() }) }
  }
  const site = await Website.findOneAndUpdate(
    { slug, revision },
    { $set: set, $inc: { revision: 1 } },
    { returnDocument: 'after' }
  ).lean()
  if (!site) throw fail('This website changed in another window. Reload to get the latest version.', 409)
  if (action !== 'unpublish' || site.thumbRev !== revision) capture(slug)
  else await Website.updateOne({ slug, revision: site.revision }, { thumbRev: site.revision })
  return site
}
