import { referenced, mediaQuery } from '../lib/media-refs.js'
import { Asset, Website, WelcomePage, SiteSettings } from '../models/index.js'

export async function checkImages(config) {
  for (const name of referenced([config])) {
    if (!await Asset.exists({ _id: name })) {
      throw Object.assign(new Error('An image is missing. Upload it again.'), { status: 400 })
    }
  }
}

export async function isPublicMedia(url) {
  return !!(await Website.exists({ visible: true, ...mediaQuery(url, 'published') }) ||
    await WelcomePage.exists(mediaQuery(url, 'published')) ||
    await SiteSettings.exists(mediaQuery(url, 'config')))
}
