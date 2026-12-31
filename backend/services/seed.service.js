import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { slides } from '@arc/shared/projects'
import { Admin, Website, WelcomePage, SiteSettings } from '../models/index.js'
import { env } from '../config/env.js'
import { blank, clean, welcomeDefaults, settingsDefaults } from '../lib/validate.js'

const Marker = mongoose.model('Seed', new mongoose.Schema({ _id: String }))

export async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = env
  if (!await Admin.exists({})) {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10 || Buffer.byteLength(ADMIN_PASSWORD) > 72) {
      throw new Error('First run: set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters, maximum 72 UTF-8 bytes) in backend/.env')
    }
    await Admin.create({ email: ADMIN_EMAIL.toLowerCase(), hash: await bcrypt.hash(ADMIN_PASSWORD, 12) })
  }
  // Runs once, so a restart never overwrites edits or brings back deleted websites.
  const seeds = new Map(slides.filter(s => s.shots).map(s => [s.id, {
    ...blank, ...s, desktop: s.shots.desktop, mobile: s.shots.mobile,
    socials: s.socials.map(({ label, url }) => ({ label, url }))
  }]))
  if (!await Marker.exists({ _id: 'websites' })) {
    for (const [slug, s] of seeds) {
      const config = clean(s)
      await Website.updateOne({ slug }, {
        $setOnInsert: { order: s.order, visible: true, draft: config, published: config, revision: 0, publishedAt: new Date() }
      }, { upsert: true })
    }
    await Marker.create({ _id: 'websites' })
  }
  await WelcomePage.updateOne({ _id: 'welcome' }, {
    $setOnInsert: { draft: welcomeDefaults, published: welcomeDefaults, revision: 0 }
  }, { upsert: true })
  await SiteSettings.updateOne({ _id: 'settings' }, {
    $setOnInsert: { config: settingsDefaults, revision: 0 }
  }, { upsert: true })
  // V16 records lack the newer fields. Fill them once, keeping every saved value.
  for (const w of await Website.find({ 'draft.desktop': { $exists: false } }).lean()) {
    const fill = c => c && clean({
      ...blank, ...seeds.get(w.slug), ...c,
      title: c.title || seeds.get(w.slug)?.title || 'Untitled website'
    })
    await Website.updateOne({ _id: w._id }, { draft: fill(w.draft), published: fill(w.published) })
  }
}
