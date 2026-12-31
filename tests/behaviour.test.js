import test from 'node:test'
import assert from 'node:assert/strict'
import {clean,blank} from '../backend/lib/validate.js'
const website={...blank,title:'Example',url:'https://example.com'}
test('behaviour defaults and speed / motion round trips',()=>{
 const c=clean(website)
 assert.equal(c.scrollSpeed,'normal');assert.equal(c.backgroundMotion,'animated')
 const saved=clean({...c,scrollSpeed:'fast',backgroundMotion:'still',autoScroll:false,syncScroll:false})
 assert.equal(saved.scrollSpeed,'fast');assert.equal(saved.backgroundMotion,'still')
 assert.equal(saved.autoScroll,false);assert.equal(saved.syncScroll,false)
 assert.deepEqual(clean(saved),saved)
 assert.throws(()=>clean({...website,scrollSpeed:'extreme'}),/Unknown scroll speed/)
 assert.throws(()=>clean({...website,backgroundMotion:'random'}),/Unknown background motion/)
})
