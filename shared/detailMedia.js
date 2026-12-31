// Detail assets are stored as seed references, normal saved media paths, or
// temporary browser object URLs while editing. Only actual media paths are GC references.
export const seedImage = (site,index) => 'seed:'+site+':'+index
export const isSeedImage = value => typeof value==='string'&&/^seed:(genzes|webmok|multiclout-jobs):[012]$/.test(value)
export const detailMediaRefs = config => {
 const d=config?.detailContent
 return d?[d.aboutImage,...(Array.isArray(d.shots)?d.shots.map(s=>s?.src):[])].filter(v=>typeof v==='string'&&v):[]
}
export function mapDetailMedia(config,mapper){
 if(!config)return config
 return {...config,aboutImage:mapper(config.aboutImage),shots:(config.shots||[]).map(s=>({...s,src:mapper(s.src)}))}
}
