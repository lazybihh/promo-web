// Stable public URLs use IDs, never editable display names or external URLs.
// The short Multiclout alias remains compatible with its existing database slug.
const alias = id => id === 'multiclout-jobs' ? 'multiclout' : id
export function publicPath(id, detail=false) {
  if (id === 'welcome') return '/'
  return '/' + alias(id) + (detail ? '-detail' : '')
}
export function matchPublicPath(path, slides) {
  const clean = path.replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '/welcome') return {id:'welcome',detail:false}
  // Match IDs and aliases of published slides only.
  for (const s of slides) {
    if (s.id === 'welcome') continue
    if ([publicPath(s.id),'/'+s.id].includes(clean)) return {id:s.id,detail:false}
    if ([publicPath(s.id,true),'/'+s.id+'-detail','/'+s.id+'/detail'].includes(clean)) return {id:s.id,detail:true}
  }
  return {id:'welcome',detail:false}
}
export const readPublicPath = loc => loc.protocol === 'file:' ? loc.hash.replace(/^#/, '') || '/' : loc.pathname
export const publicHref = (id, detail=false, loc=location) => loc.protocol === 'file:' ? loc.pathname+loc.search+'#'+publicPath(id,detail) : publicPath(id,detail)
export const publicUrl = (id,detail=false,loc=location) => new URL(publicHref(id,detail,loc),loc.href).href
