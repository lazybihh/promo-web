// Saves full-length homepage captures. Run only for sites you have permission to show.
// npm i -D playwright && npx playwright install chromium && npm run capture -- genzes webmok multiclout-jobs
import { chromium, devices } from 'playwright'
import { fileURLToPath } from 'node:url'
import { slides } from '@arc/shared/projects'

const ids = process.argv.slice(2)
if (!ids.length) throw new Error('Name the sites you are authorised to capture, e.g. npm run capture -- genzes webmok multiclout-jobs')
const publicDir = fileURLToPath(new URL('../../frontend/public/', import.meta.url))
const browser = await chromium.launch()
for (const s of slides.filter(s => ids.includes(s.id)))
  for (const [kind, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['mobile', devices['iPhone 13']]]) {
    const context = await browser.newContext(opts), page = await context.newPage()
    await page.goto(s.url, { waitUntil: 'load', timeout: 60000 })
    for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(200) }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1500)
    await page.screenshot({ path: publicDir + s.shots[kind], fullPage: true, type: 'jpeg', quality: 82 })
    await context.close()
  }
await browser.close()
