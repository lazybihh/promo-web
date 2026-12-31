import { slides } from './projects.js'

// Turns a stored configuration into the slide the public components render.
// Nothing here depends on a website's ID.
export const welcome = slides[0]
export const branding = { siteName: 'Arc Studio', logo: '', favicon: '' }

export const welcomeSlide = (config = {}, settings = branding) => ({
  ...welcome, ...config, id: 'welcome', name: 'Welcome', layout: 'welcome', order: 1, enabled: true,
  brand: settings.siteName || branding.siteName,
  logo: config.logo || settings.logo || '',
  favicon: config.favicon || settings.favicon || ''
})

export const toSlide = ({ slug, order, config: c }) => slug === 'welcome'
  ? welcomeSlide(c)
  : { ...c, id: slug, order, enabled: true, name: c.title, theme: welcome.theme, shots: { desktop: c.desktop, mobile: c.mobile } }
