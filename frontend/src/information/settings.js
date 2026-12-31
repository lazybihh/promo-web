import { tones } from '../themes/presets'

export const names = {
  I01: 'Editorial Signature',
  I02: 'Floating Glass',
  I03: 'Feature Grid',
  I04: 'Modern Impact',
  I05: 'Brand Identity'
}

export function palette(d) {
  const [highlight, body, surface] = tones[d.background]
  const { ink, accent, onAccent } = d.theme
  return {
    heading: ink, body, highlight, category: highlight, badge: surface, badgeBorder: highlight,
    primary: accent, primaryText: onAccent, primaryBorder: accent, secondary: surface,
    secondaryText: ink, secondaryBorder: ink, hover: ink, hoverText: surface,
    icon: highlight, iconBg: surface, social: ink, socialHover: highlight, surface, outline: ink
  }
}

export function styling(d) {
  const values = { ...palette(d), ...(!d.match && d.custom) }
  const vars = Object.fromEntries(Object.entries(values).map(([k, v]) => ['--i-' + k, v]))
  const glass = d.info === 'I02'
  return {
    ...vars,
    '--i-secondFill': !d.match && d.custom.secondary || undefined,
    '--i-alpha': (values.opacity ?? (glass ? 53 : 86)) + '%',
    '--i-pad': (values.spacing ?? 100) / 100,
    '--i-round': (values.radius ?? (['I01', 'I02', 'I04'].includes(d.info) ? 32 : 11)) + 'px',
    '--i-card': (values.corner ?? 24) + 'px',
    '--i-scale': (values.size ?? 100) / 100,
    '--i-text': (values.textSize ?? 100) / 100,
    '--i-align': values.align || 'left',
    '--i-justify': ({ center: 'center', right: 'flex-end' })[values.align] || 'flex-start',
    '--i-face': values.font === 'Serif' ? '"Bodoni Moda"' : values.font === 'Sans' ? '"DM Sans"' : undefined,
    '--i-weight': values.weight || undefined,
    '--i-socialRadius': values.socialShape === 'Square' ? '6px' : '50%'
  }
}

// Accept only complete https addresses without user details.
export function safe(raw) {
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : null
  } catch { return null }
}
