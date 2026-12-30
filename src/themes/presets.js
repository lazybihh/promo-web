// One source of truth for theme colours, button colours and palette tones.
// Theme IDs (T01–T10) are stored in the database. Do not rename them.
export const themes = {
  T01: { name: 'Midnight Silk', motif: 'MidnightSilk', labels: ['Satin', 'Champagne seams', 'Smoke glass'] },
  T02: { name: 'Warm Minimalism', motif: 'WarmMinimalism', labels: ['Ivory arches', 'Bronze trim', 'Spheres'] },
  T03: { name: 'Digital Blue', motif: 'DigitalBlue', labels: ['Glass panels', 'Light rails', 'Cubes'] },
  T04: { name: 'Arctic Glass', motif: 'ArcticGlass', labels: ['Frosted sheets', 'Glass waves', 'Dew'] },
  T05: { name: 'Lavender Future', motif: 'LavenderFuture', labels: ['Amethyst', 'Ice prisms', 'Shards'] },
  T06: { name: 'Organic Green', motif: 'OrganicGreen', labels: ['Folded leaves', 'Veins', 'Seeds'] },
  T07: { name: 'Midnight Teal', motif: 'MidnightTeal', labels: ['Waves', 'Filaments', 'Droplets'] },
  T08: { name: 'Sunset Amber', motif: 'SunsetAmber', labels: ['Amber slabs', 'Copper inlays', 'Blocks'] },
  T09: { name: 'Blush Porcelain', motif: 'BlushPorcelain', labels: ['Porcelain', 'Rose gold', 'Blush glass'] },
  T10: { name: 'Graphite Architecture', motif: 'GraphiteArchitecture', labels: ['Graphite slabs', 'Platinum edges', 'Aluminium frames'] }
}

// Highlight, body and surface colours for each information panel.
export const tones = {
  T01: ['#eec282', '#ded7cf', '#201e20'],
  T02: ['#5a2b14', '#412e22', '#ecdfce'],
  T03: ['#91efff', '#e2efff', '#08224b'],
  T04: ['#003f4a', '#1d3647', '#dae7ee'],
  T05: ['#d9baff', '#ece3ff', '#281948'],
  T06: ['#dfedab', '#e2ebd5', '#133c2e'],
  T07: ['#87fff0', '#c6e2e3', '#072e36'],
  T08: ['#ffcf87', '#ffe3d1', '#431f16'],
  T09: ['#541b34', '#472133', '#efdcdd'],
  T10: ['#f0f0f0', '#dddddf', '#222329']
}

const part = (color, metalness, roughness) => ({
  color, metalness, roughness, visible: true, scale: 1, x: 0, y: 0, rotation: 0
})

function preset(base, shade, accent, ink, primary, detail, satellite, light = 1) {
  return {
    base, shade, accent, ink, angle: 115, stop: 78, light, speed: 1, parallax: 1,
    particles: 65, shadow: .42, decor: true, objects: true,
    parts: { primary, detail, satellite }
  }
}

export const defaults = {
  T01: preset('#080b13', '#242940', '#e3b879', '#fff6ea', part('#c2c6d0', 1, .18), part('#ffc47d', .93, .2), part('#eeba7f', .92, .21)),
  T02: preset('#e4d5bf', '#c0a48b', '#a36b42', '#322318', part('#dec3a6', .08, .65), part('#ac713f', .8, .34), part('#b77c50', .76, .32), .89),
  T03: preset('#03122e', '#1459bc', '#5aeaff', '#f1fbff', part('#408eff', .42, .14), part('#69efff', .36, .16), part('#99ddff', .75, .14)),
  T04: preset('#cbddea', '#94afc6', '#5789a6', '#10293d', part('#bed3df', .84, .37), part('#91afc3', .91, .23), part('#d7e6ef', .45, .29), .86),
  T05: preset('#170e35', '#7955b4', '#d1a8ff', '#f6f1ff', part('#bea9ff', .64, .11), part('#82caff', .58, .15), part('#ffb2ff', .71, .13)),
  T06: preset('#0b2a23', '#517854', '#d0e6ac', '#f3f7de', part('#639966', .21, .42), part('#d5e4a2', .51, .37), part('#c0ba78', .82, .28)),
  T07: preset('#031c26', '#126272', '#53ddd2', '#e0f7f5', part('#25b6b7', .6, .16), part('#87fff0', .27, .17), part('#89ddd9', .86, .1)),
  T08: preset('#34150e', '#b64c21', '#ffbb64', '#fff1dd', part('#e1773d', .6, .23), part('#ffc678', .83, .18), part('#ffc781', .69, .21)),
  T09: preset('#e9ced0', '#bc94a1', '#a65771', '#381827', part('#e5c3b7', .08, .44), part('#b07258', .69, .33), part('#cd8b9f', .43, .24), .88),
  T10: preset('#101114', '#444850', '#d1d1d1', '#f9f9f7', part('#52555b', .78, .29), part('#e4e4e4', .9, .2), part('#f1f1f1', .78, .18))
}

// Each preset carries its own contrasting button pair.
const buttons = {
  T01: ['#e7b77a', '#17110a'], T02: ['#73351a', '#ffffff'], T03: ['#a3eeff', '#092447'],
  T04: ['#00525e', '#ffffff'], T05: ['#a7dfff', '#0c0723'], T06: ['#d0e6ac', '#102c1c'],
  T07: ['#8bebe6', '#082831'], T08: ['#ffcf87', '#36170b'], T09: ['#702643', '#ffffff'],
  T10: ['#eeeeee', '#111214']
}

export function withTheme(slide, id = slide.background) {
  const c = defaults[id]
  const [accent, onAccent] = buttons[id]
  return { ...slide, background: id, theme: { ...slide.theme, bg: c.base, ink: c.ink, accent, onAccent } }
}
