import { referenced, mediaQuery } from '../lib/media-refs.js'
import { Asset, Website, WelcomePage, SiteSettings } from '../models/index.js'

export async function checkImages(config) {
  for (const name of referenced([config])) {
    if (!await Asset.exists({ _id: name })) {
      throw Object.assign(new Error('An uploaded file is missing. Upload it again.'), { status: 400 })
    }
  }
  // Background images have a tighter limit than screenshots.
  for (const key of ['bgImage', 'bgImageMobile', 'bgPoster']) {
    const id = config[key]?.startsWith('/media/') && config[key].slice(7)
    if (id && await Asset.exists({ _id: id, bytes: { $gt: 5 * 1024 * 1024 } })) {
      throw Object.assign(new Error('Background images must be 5 MB or smaller.'), { status: 400 })
    }
  }
}

export async function isPublicMedia(url) {
  return !!(await Website.exists({ visible: true, ...mediaQuery(url, 'published') }) ||
    await WelcomePage.exists(mediaQuery(url, 'published')) ||
    await SiteSettings.exists(mediaQuery(url, 'config')))
}
