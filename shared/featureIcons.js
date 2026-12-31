// Feature icons use stable, plain identifiers. Existing outlines stay unchanged.
const entries = [
  ['check', 'Check', 'M4 13l5 5L20 6'],
  ['grid', 'Grid', 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  ['search', 'Search', 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'],
  ['people', 'Community', 'M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2q0-5 8-5t8 5v2M18 4q5 3 0 6M20 14q3 1 2 6'],
  ['book', 'Learning', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  ['star', 'Star', 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],
  ['play', 'Video', 'M5 3l15 9L5 21z'],
  ['link', 'Link', 'M10 14l4-4M11 6l2-2a5 5 0 0 1 7 7l-3 3M13 18l-2 2a5 5 0 0 1-7-7l3-3'],
  ['briefcase', 'Jobs / work', 'M3 7h18v14H3zM8 7V3h8v4M3 13q9 4 18 0M10 14h4'],
  ['file', 'Document / CV', 'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h8'],
  ['upload', 'Upload', 'M4 15v6h16v-6M12 16V3M7 8l5-5 5 5'],
  ['bell', 'Alerts', 'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 21h4'],
  ['chat', 'Chat', 'M3 4h18v13H9l-6 4zM7 8h10M7 12h6'],
  ['camera', 'Photos', 'M3 6h4l2-3h6l2 3h4v15H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  ['heart', 'Heart', 'M12 21 4 13C-1 7 6 1 12 7c6-6 13 0 8 6z'],
  ['globe', 'Website / global', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20'],
  ['chart', 'Analytics', 'M3 3v18h18M7 17v-5M12 17V8M17 17V4'],
  ['target', 'Marketing / target', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.1'],
  ['megaphone', 'Campaign', 'M3 9h5l12-6v18L8 15H3zM8 15l2 7h4l-2-5'],
  ['graduation', 'Training', 'M2 8l10-5 10 5-10 5zM6 10v6q6 5 12 0v-6M22 8v7'],
  ['calendar', 'Schedule', 'M3 5h18v16H3zM7 2v6M17 2v6M3 10h18M7 14h3M14 14h3M7 17h3'],
  ['shield', 'Security', 'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6'],
  ['sparkles', 'Creative', 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'],
  ['code', 'Development', 'M8 5l-7 7 7 7M16 5l7 7-7 7M14 3l-4 18'],
  ['location', 'Location', 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  ['mail', 'Email', 'M2 4h20v16H2zM2 5l10 8L22 5'],
  ['clock', 'Time', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3'],
  ['phone', 'Phone', 'M7 3l4 5-3 3q2 4 5 5l3-3 5 4-2 4C9 23 1 14 3 5z'],
]
export const featureIcons = entries.map(([id, label]) => ({ id, label }))
export const featureIconPaths = Object.fromEntries(entries.map(([id, , path]) => [id, path]))
export const featureIconStyles = ['outline', 'bold', 'badge']
const legacy = ['share', 'plus', 'arrow', 'instagram', 'youtube', 'linkedin', 'facebook', 'x']
// Old unknown ids previously rendered as Link. Retain that appearance.
export const featureIcon = id => !id ? 'check' : Object.hasOwn(featureIconPaths, id) || legacy.includes(id) ? id : 'link'
export const featureIconStyle = style => featureIconStyles.includes(style) ? style : 'outline'
