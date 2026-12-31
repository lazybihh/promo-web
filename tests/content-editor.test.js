import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, clean } from '../backend/lib/validate.js'
import { toSlide } from '../shared/site.js'
import { featureIcons, featureIconPaths, featureIconStyle, featureIcon } from '../shared/featureIcons.js'
import { featureRows, featurePatch, moveRow } from '../frontend/src/admin/contentRows.js'
const site={...blank,title:'Test site',url:'https://example.com'}

test('new icon catalog has unique safe identifiers and a path for every choice',()=>{
 assert.equal(new Set(featureIcons.map(x=>x.id)).size,featureIcons.length)
 for(const {id} of featureIcons){assert.match(id,/^[a-z]{1,20}$/);assert.ok(featureIconPaths[id])}
 assert.equal(featureIcon('unknown'),'link')
 assert.equal(featureIcon(undefined),'check')
 assert.equal(featureIconStyle(undefined),'outline')
})
test('legacy default and icon style round-trip without changing other site fields',()=>{
 const legacy=clean({...site,features:['Community'],icons:['people']})
 assert.equal(legacy.featureIconStyle,'outline')
 assert.deepEqual(legacy.icons,['people'])
 const config=clean({...legacy,featureIconStyle:'badge',icons:['briefcase']})
 const slide=toSlide({slug:'test',config})
 assert.equal(slide.featureIconStyle,'badge')
 assert.deepEqual(slide.icons,['briefcase'])
 assert.throws(()=>clean({...legacy,featureIconStyle:'unsafe'}))
 assert.throws(()=>clean({...legacy,icons:['<script>']}))
 assert.deepEqual(clean({...legacy,icons:['unknown']}).icons,['link'])
})
test('feature edit, reorder, add and removal preserve icon pairing and other config',()=>{
 const config={...site,features:['Jobs','CV','Advice'],icons:['briefcase','file','people']}
 const rows=featureRows(config)
 const moved=moveRow(rows,0,1)
 assert.deepEqual(featurePatch(moved),{features:['CV','Jobs','Advice'],icons:['file','briefcase','people']})
 const edited=moved.map((r,i)=>i===1?{...r,label:'Job search',icon:'search'}:r)
 const patch=featurePatch([...edited.filter((_,i)=>i!==0),{label:'Alerts',icon:'bell'}])
 const result=clean({...config,...patch,featureIconStyle:'bold'})
 assert.deepEqual(result.features,['Job search','Advice','Alerts'])
 assert.deepEqual(result.icons,['search','people','bell'])
 assert.deepEqual(config.features,['Jobs','CV','Advice'])
 assert.deepEqual(config.icons,['briefcase','file','people'])
 assert.equal(result.featureIconStyle,'bold')
 assert.equal(result.title,config.title)
 assert.equal(moveRow(rows,0,-1),rows)
})
test('old missing icons use the same check fallback and collection limits are unchanged',()=>{
 assert.deepEqual(featureRows({features:['a','b'],icons:['star']}),[{label:'a',icon:'star'},{label:'b',icon:'check'}])
 assert.throws(()=>clean({...site,features:Array(9).fill('Feature'),icons:Array(9).fill('check')}))
 assert.throws(()=>clean({...site,stats:Array(5).fill({value:'1',label:'A'})}))
 assert.throws(()=>clean({...site,socials:[{label:'X',url:'javascript:alert(1)'}]}))
})
