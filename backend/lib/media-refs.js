// Media paths are content-addressed; only known image fields can reference them.
export const imageFields=['desktop','mobile','logo','favicon']
export const validName=name=>typeof name==='string'&&/^[a-f0-9]{64}\.(png|jpg|webp)$/.test(name)
export function referenced(configs){
 return new Set(configs.flatMap(c=>imageFields.map(k=>c?.[k])).filter(v=>typeof v==='string'&&v.startsWith('/media/')&&validName(v.slice(7))).map(v=>v.slice(7)))
}
export function mediaQuery(url,prefix){
 return {$or:imageFields.map(k=>({[prefix+'.'+k]:url}))}
}
