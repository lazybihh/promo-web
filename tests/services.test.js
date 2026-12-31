// Pins the requests made by frontend/src/services/ using stubbed transport.
import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'

process.env.VITE_API_URL='http://api.test/'
const vite=await createServer({configFile:false,envDir:false,root:fileURLToPath(new URL('../frontend',import.meta.url)),logLevel:'silent',server:{middlewareMode:true,ws:false},appType:'custom'})
after(()=>vite.close())
const load=name=>vite.ssrLoadModule('/src/services/'+name+'.js')
const [api,auth,sites,settings,uploads]=await Promise.all(['api','authService','websiteService','settingsService','uploadService'].map(load))

const calls=[]
let reply={ok:true,status:200,body:{done:1}}
globalThis.fetch=async(url,options)=>{calls.push([url,options]);return {ok:reply.ok,status:reply.status,json:async()=>reply.body}}

test('reads are credentialed GETs',async()=>{
 for(const [run,path] of [[sites.getPublicSite,'public/site'],[sites.listWebsites,'admin/websites'],[settings.getPublicBranding,'public/branding'],[settings.getSettings,'admin/settings'],[settings.getWelcome,'admin/welcome']]){
  calls.length=0
  assert.deepEqual(await run(),{done:1})
  assert.deepEqual(calls[0],['http://api.test/api/'+path,{credentials:'include'}])
 }
})

test('writes keep their paths, headers and payloads',async()=>{
 const p={revision:2,config:{title:'x'}},site='admin/websites/webmok/'
 const cases=[
  [()=>auth.login({email:'a@b.c',password:'p'}),'login',{email:'a@b.c',password:'p'}],
  [()=>auth.logout(),'logout',{}],
  [()=>auth.changePassword('old','new'),'admin/password',{current:'old',password:'new'}],
  [()=>sites.createWebsite({title:'T'}),'admin/websites',{title:'T'}],
  [()=>sites.reorderWebsites(['a','b']),'admin/order',{slugs:['a','b']}],
  [()=>sites.duplicateWebsite('webmok',p),site+'duplicate',p],
  [()=>sites.deleteWebsite('webmok',p),site+'delete',p],
  [()=>sites.saveWebsiteDraft('webmok',p),site+'draft',p],
  [()=>sites.publishWebsite('webmok',p),site+'publish',p],
  [()=>sites.unpublishWebsite('webmok',p),site+'unpublish',p],
  [()=>settings.saveSettings(2,{a:1}),'admin/settings',{revision:2,config:{a:1}}],
  [()=>settings.saveWelcomeDraft(p),'admin/welcome/draft',p],
  [()=>settings.publishWelcome(p),'admin/welcome/publish',p]
 ]
 for(const [run,path,body] of cases){
  calls.length=0
  await run()
  assert.deepEqual(calls[0],['http://api.test/api/'+path,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','x-arc':'1'},body:JSON.stringify(body)}])
 }
})

test('HTTP errors keep message and status; URLs resolve',async()=>{
 for(const status of [401,409]){
  reply={ok:false,status,body:{error:'nope'}}
  await assert.rejects(auth.logout(),{message:'nope',status})
 }
 assert.equal(api.mediaUrl('/media/a.png'),'http://api.test/media/a.png')
 assert.equal(api.mediaUrl('previews/a.jpg'),'/previews/a.jpg')
 assert.equal(api.mediaUrl('blob:x'),'blob:x')
 assert.equal(sites.thumbUrl('webmok',3),'http://api.test/api/admin/thumbs/webmok?v=3')
})

test('upload sends credentials, reports progress and surfaces errors',async()=>{
 let x,result={status:200,text:'{"url":"/media/a.png"}'}
 globalThis.XMLHttpRequest=class{
  upload={};headers={}
  constructor(){x=this}
  open(method,url){this.target=[method,url]}
  setRequestHeader(k,v){this.headers[k]=v}
  send(body){
   this.body=body
   this.upload.onprogress({lengthComputable:true,loaded:1,total:2})
   Object.assign(this,{status:result.status,responseText:result.text});this.onload()
  }
 }
 const seen=[]
 assert.equal(await uploads.uploadImage(new Blob(['a']),n=>seen.push(n)),'/media/a.png')
 assert.deepEqual(x.target,['POST','http://api.test/api/admin/uploads'])
 assert.equal(x.withCredentials,true)
 assert.deepEqual(x.headers,{'x-arc':'1'})
 assert(x.body.get('file'));assert.deepEqual(seen,[50])
 result={status:401,text:'{"error":"Please sign in."}'}
 await assert.rejects(uploads.uploadImage(new Blob(['a']),()=>{}),{message:'Please sign in.',status:401})
})
