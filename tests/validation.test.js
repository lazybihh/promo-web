import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clean,blank,cleanWelcome,welcomeDefaults,cleanSettings,settingsDefaults} from '../backend/lib/validate.js'
import {referenced,mediaQuery,validName} from '../backend/lib/media-refs.js'
const old={...blank,title:'Website',url:'https://example.com'}
test('old site configs retain existing defaults',()=>{
 const base={...old};delete base.autoScroll;delete base.defaultFocus
 const c=clean(base);assert.equal(c.autoScroll,true);assert.equal(c.defaultFocus,'auto')
})
test('all new information fields are preserved',()=>{
 const c=clean({...old,details:'Details',stats:[{value:'5',label:'Services'}],custom:{heading:'#aabbcc',surface:'#112233'},match:false,heroStats:false,autoScroll:false,defaultFocus:'mobile',allowExpand:false})
 assert.equal(c.details,'Details');assert.equal(c.stats[0].value,'5');assert.equal(c.custom.heading,'#aabbcc');assert.equal(c.heroStats,false);assert.equal(c.autoScroll,false);assert.equal(c.allowExpand,false);assert.equal(c.defaultFocus,'mobile')
})
test('welcome and settings validation',()=>{
 assert.equal(cleanWelcome({...welcomeDefaults,title:'Welcome!'}).title,'Welcome!')
 assert.equal(cleanSettings({...settingsDefaults,siteName:'New studio'}).siteName,'New studio')
 assert.throws(()=>cleanWelcome({...welcomeDefaults,background:['T01']}))
 assert.throws(()=>cleanSettings({...settingsDefaults,logo:'/media/../../secret'}))
 assert.throws(()=>clean({...old,custom:{heading:'red'}}))
 assert.throws(()=>clean({...old,defaultFocus:'bogus'}))
})
test('media references only include valid saved image paths',()=>{
 const n='a'.repeat(64)+'.png',url='/media/'+n
 assert(validName(n));assert(!validName('../x.png'));assert.deepEqual([...referenced([{logo:url,summary:url},{favicon:url},{desktop:'previews/genzes-desktop.jpg'}])],[n])
 assert.equal(mediaQuery(url,'published').$or[0]['published.desktop'],url)
})
