import { detailMediaRefs } from '../../shared/detailMedia.js'
// Media paths are content-addressed; only known image fields can reference them.
export const imageFields=['desktop','mobile','logo','favicon','bgImage','bgImageMobile','bgVideo','bgVideoMobile','bgPoster']
export const validName=name=>typeof name==='string'&&/^[a-f0-9]{64}\.(png|jpg|webp|mp4|webm)$/.test(name)
export function referenced(configs){
 return new Set(configs.flatMap(c=>[...imageFields.map(k=>c?.[k]),...detailMediaRefs(c)]).filter(v=>typeof v==='string'&&v.startsWith('/media/')&&validName(v.slice(7))).map(v=>v.slice(7)))
}
export function mediaQuery(url,prefix){
 return {$or:[...imageFields,'detailContent.aboutImage','detailContent.shots.src'].map(k=>({[prefix+'.'+k]:url}))}
}
