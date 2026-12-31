import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, clean } from '../backend/lib/validate.js'
import { referenced, mediaQuery } from '../backend/lib/media-refs.js'
import { detailMediaRefs, mapDetailMedia, seedImage, isSeedImage } from '../shared/detailMedia.js'
const base={...blank,title:'New website',url:'https://example.com'}
const file='/media/'+'a'.repeat(64)+'.png'
const doc={
 category:'Technology',headline:'Explore the website',tagline:'Discover features',overview:'Our overview',primary:'Visit',about:'About us',why:'Why us',inlineHeadline:false,
 aboutImage:seedImage('genzes',2),shots:[{src:file,caption:'Homepage',tall:false}],
 benefits:[{icon:'star',title:'Benefit',text:'What it offers'}],
 features:[{key:'feature-one',title:'One',short:'Short',long:'Description',icon:'bell',link:'Visit',url:'https://example.com/details'}],
 paths:[{label:'Audience',title:'Start here',text:'Description',featureKey:'feature-one'}],steps:[{title:'Step',text:'Details'}],faq:[{question:'Question?',answer:'Answer'}],
 proof:{heading:'Source',text:'Text',label:'Open',url:'https://example.com'},enquiry:{mode:'external',heading:'Ask',description:'Contact us',button:'Contact',url:'https://example.com/contact',featureAsk:false}
}
test('old configs keep their detail defaults and new detail documents persist through validation',()=>{
 assert.equal(clean(base).detailContent,null)
 const result=clean({...base,detailContent:doc,detailLayout:'editorial'})
 assert.deepEqual(result.detailContent,doc)
 assert.equal(result.detailLayout,'editorial')
 assert.equal(clean({...result,detailLayout:'explorer'}).detailContent.features[0].key,'feature-one')
})
test('detail content rejects unsafe image references, enquiry destinations and duplicate ids',()=>{
 const config=detailContent=>clean({...base,detailContent})
 assert.throws(()=>config({...doc,aboutImage:'seed:../../private:0'}))
 assert.throws(()=>config({...doc,shots:[{src:'https://evil.example/file.png',caption:'Bad'}]}))
 assert.throws(()=>config({...doc,enquiry:{...doc.enquiry,url:'javascript:alert(1)'}}))
 assert.throws(()=>config({...doc,enquiry:{...doc.enquiry,url:''}}))
 assert.throws(()=>config({...doc,features:[doc.features[0],doc.features[0]]}))
 assert.equal(config({...doc,features:[]}).detailContent.paths[0].featureKey,'')
})
test('nested media references are included in access and cleanup queries',()=>{
 const config={...base,detailContent:doc}
 assert.deepEqual([...referenced([config])],[file.slice(7)])
 assert.deepEqual(detailMediaRefs(config),[seedImage('genzes',2),file])
 assert.ok(mediaQuery(file,'published').$or.some(x=>x['published.detailContent.shots.src']===file))
 assert.ok(mediaQuery(file,'draft').$or.some(x=>x['draft.detailContent.aboutImage']===file))
 assert.equal(isSeedImage('seed:genzes:2'),true)
 const temp={...doc,shots:[{src:'blob:temp',caption:'Local'}]}
 assert.deepEqual(mapDetailMedia(temp,v=>v==='blob:temp'?file:v).shots,[{src:file,caption:'Local'}])
 assert.equal(temp.shots[0].src,'blob:temp')
})
