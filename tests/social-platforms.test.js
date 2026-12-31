import test from 'node:test'
import assert from 'node:assert/strict'
import { socialPlatforms, platformFor, platformIcon } from '../shared/socialPlatforms.js'
import { blank, clean, cleanWelcome, welcomeDefaults } from '../backend/lib/validate.js'
const base={...blank,title:'Site',url:'https://example.com'}
test('social catalog: stable IDs and legacy aliases',()=>{
 assert.equal(new Set(socialPlatforms.map(x=>x.id)).size,socialPlatforms.length)
 assert.equal(platformFor({label:'Twitter'}).id,'x')
 assert.equal(platformIcon({platform:'instagram',label:'Typo'}),'instagram')
 assert.equal(platformFor({label:'My custom link'}).id,'custom')
})
test('platform selection persists canonical labels, custom links, and safe URLs',()=>{
 let socials=[{platform:'instagram',label:'wrong spelling',url:'https://instagram.com/test'},{label:'My company blog',url:'https://example.com/blog'}]
 let c=clean({...base,socials})
 assert.deepEqual(c.socials,[{platform:'instagram',label:'Instagram',url:socials[0].url},{platform:'custom',label:'My company blog',url:socials[1].url}])
 assert.equal(cleanWelcome({...welcomeDefaults,socials}).socials[0].platform,'instagram')
 assert.throws(()=>clean({...base,socials:[{platform:'bad',label:'Bad',url:'https://example.com'}]}))
 assert.throws(()=>clean({...base,socials:[{platform:'custom',label:'',url:'https://example.com'}]}))
})
