import { randomBytes } from 'node:crypto'
import { writeFile, rename, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { toSlide } from '@arc/shared/site'
import { env } from '../config/env.js'
import { Website } from '../models/index.js'
import { thumbs } from '../lib/paths.js'

export const rendererToken = randomBytes(32).toString('hex')
let queue = Promise.resolve()
// One capture at a time keeps memory use predictable.
export const capture = slug => { queue = queue.then(() => shoot(slug)).catch(e => console.error('Thumbnail', slug, e.message)) }

async function shoot(slug) {
  const site = await Website.findOne({ slug }).lean()
  if (!site || site.thumbRev === site.revision) return
  let browser
  try {
    browser = await chromium.launch({ executablePath: env.CHROMIUM_PATH || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })
    await page.route('**/media/**', route => route.continue({
      headers: { ...route.request().headers(), 'x-arc-renderer': rendererToken }
    }))
    await page.goto(env.FRONTEND_URL + '/admin#preview')
    const message = { ...toSlide({ slug, order: site.order, config: site.draft }), others: [], reset: 0 }
    for (let i = 0; i < 40 && !await page.$('.slide'); i++) {
      await page.evaluate(m => postMessage(m, location.origin), message)
      await page.waitForTimeout(250)
    }
    await page.waitForTimeout(3500)
    const buffer = await sharp(await page.screenshot()).resize(640, 360).jpeg({ quality: 82 }).toBuffer()
    if (!await Website.exists({ slug, revision: site.revision })) return
    const temp = resolve(thumbs, slug + '.tmp')
    await writeFile(temp, buffer)
    await rename(temp, resolve(thumbs, slug + '.jpg'))
    const result = await Website.updateOne({ slug, revision: site.revision }, { thumbRev: site.revision, thumbFailed: false })
    if (!result.matchedCount && !await Website.exists({ slug })) await rm(resolve(thumbs, slug + '.jpg'), { force: true })
  } catch (e) {
    await Website.updateOne({ slug, revision: site.revision }, { thumbRev: site.revision, thumbFailed: true })
    throw e
  } finally {
    await browser?.close()
  }
}
