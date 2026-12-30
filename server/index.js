import {createHmac,createHash,randomBytes,timingSafeEqual} from 'node:crypto'
import {mkdir,writeFile,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import multer from 'multer'
import sharp from 'sharp'
import {readFileSync} from 'node:fs'
import express from 'express'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import {seed,Admin,Website,Asset,WelcomePage,SiteSettings} from './db.js'
import {clean,blank,cleanWelcome,cleanSettings} from './validate.js'
import {capture,media,thumbs,rendererToken} from './thumbs.js'

import {validName,mediaQuery,referenced} from './media-refs.js'

const {MONGODB_URI,SESSION_SECRET,PORT=3001,NODE_ENV}=process.env
if(!MONGODB_URI||!SESSION_SECRET||SESSION_SECRET.length<32)throw new Error('Set MONGODB_URI and a SESSION_SECRET of 32+ characters in .env')
const app=express()
// Behind one reverse proxy, read the visitor's address from it so login limits are per visitor, not shared.
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1)
app.use(express.json({limit:'100kb'}))

const sign=s=>createHmac('sha256',SESSION_SECRET).update(s).digest('base64url')
const cookie={httpOnly:true,sameSite:'strict',secure:NODE_ENV==='production',path:'/'}
async function session(req){
 const raw=/(?:^|; )arc=([^;]+)/.exec(req.headers.cookie||'')?.[1]
 const [id,version,expires,mac]=(raw||'').split('.')
 const good=mac&&sign([id,version,expires].join('.'))
 if(!good||mac.length!==good.length||!timingSafeEqual(Buffer.from(mac),Buffer.from(good))||Date.now()>+expires)return null
 return Admin.findOne({_id:id,sessionVersion:+version})
}
// CSRF: changes need our own header, which other sites cannot send without permission, and a matching origin.
app.use('/api',(req,res,next)=>{
 res.set('Cache-Control','no-store')
 if(req.method==='GET')return next()
 const origin=req.headers.origin
 let matching=true
 try{if(origin)matching=new URL(origin).host===req.headers.host}catch{matching=false}
 if(req.headers['x-arc']!=='1'||!matching)return res.status(403).json({error:'Request blocked'})
 next()
})
const tries=new Map()
app.post('/api/login',async(req,res)=>{
 const t=tries.get(req.ip)
 const recent=t&&Date.now()<t.until?t:{n:0,until:Date.now()+15*60e3}
 if(recent.n>=8)return res.status(429).json({error:'Too many attempts. Try again in 15 minutes.'})
 const {email,password}=req.body||{}
 const admin=typeof email==='string'&&await Admin.findOne({email:email.toLowerCase()})
 if(!admin||typeof password!=='string'||Buffer.byteLength(password)>72||!await bcrypt.compare(password,admin.hash)){
  recent.n++;tries.set(req.ip,recent)
  return res.status(401).json({error:'Email or password is incorrect.'})
 }
 tries.delete(req.ip)
 const body=[admin.id,admin.sessionVersion,Date.now()+12*3600e3].join('.')
 res.cookie('arc',body+'.'+sign(body),{...cookie,maxAge:12*3600e3}).json({ok:true})
})
const published=async()=>(await Website.find({visible:true,published:{$ne:null}}).sort('order').lean()).map(w=>({slug:w.slug,order:w.order,config:w.published}))
const publicWelcome=async()=>(await WelcomePage.findById('welcome').lean()).published
const publicSettings=async()=>(await SiteSettings.findById('settings').lean()).config
app.get('/api/public/site',async(req,res)=>res.json(await published()))
app.get('/api/public/branding',async(req,res)=>res.json({welcome:await publicWelcome(),settings:await publicSettings()}))


app.use('/api',async(req,res,next)=>{
 req.admin=await session(req)
 if(!req.admin)return res.status(401).json({error:'Please sign in.'})
 next()
})
app.post('/api/logout',async(req,res)=>{
 await Admin.updateOne({_id:req.admin._id},{$inc:{sessionVersion:1}})
 res.clearCookie('arc',cookie).json({ok:true})
})
app.get('/api/admin/websites',async(req,res)=>res.json(await Website.find().sort('order').lean()))
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:10e6,files:1}})
app.post('/api/admin/uploads',upload.single('file'),async(req,res)=>{
 const bytes=req.file?.buffer
 const meta=bytes&&await sharp(bytes).metadata().catch(()=>null)
 const ext={png:'png',jpeg:'jpg',webp:'webp'}[meta?.format]
 if(!ext||meta.width>16000||meta.height>16000)return res.status(400).json({error:'Upload a PNG, JPEG or WebP image, up to 10 MB and 16000 px per side.'})
 // A full decode catches truncated files. The original bytes are kept, named by content, so nothing is ever overwritten.
 try{await sharp(bytes).stats()}catch{return res.status(400).json({error:'This image is damaged.'})}
 const name=createHash('sha256').update(bytes).digest('hex')+'.'+ext
 await writeFile(resolve(media,name),bytes)
 await Asset.updateOne({_id:name},{width:meta.width,height:meta.height,bytes:bytes.length,lastSeen:new Date()},{upsert:true})
 res.json({url:'/media/'+name})
})
async function checkImages(config){
 for(const name of referenced([config]))if(!await Asset.exists({_id:name}))throw Object.assign(new Error('An image is missing. Upload it again.'),{status:400})
}
app.get('/api/admin/welcome',async(req,res)=>{
 const w=await WelcomePage.findById('welcome').lean()
 res.json({...w,slug:'welcome',order:1,visible:true})
})
app.post('/api/admin/welcome/:action',async(req,res)=>{
 const action=req.params.action,{revision,config}=req.body||{}
 if(!['draft','publish'].includes(action)||!Number.isInteger(revision))return res.status(400).json({error:'Unknown request'})
 const draft=cleanWelcome(config)
 await checkImages(draft)
 const w=await WelcomePage.findOneAndUpdate({_id:'welcome',revision},{$set:{draft,savedAt:new Date(),...(action==='publish'&&{published:draft,publishedAt:new Date()})},$inc:{revision:1}},{returnDocument:'after'}).lean()
 if(!w)return res.status(409).json({error:'Welcome page changed in another window. Reload and try again.'})
 res.json({...w,slug:'welcome',order:1,visible:true})
})
app.get('/api/admin/settings',async(req,res)=>res.json(await SiteSettings.findById('settings').lean()))
app.post('/api/admin/settings',async(req,res)=>{
 const {revision,config}=req.body||{}
 if(!Number.isInteger(revision))return res.status(400).json({error:'Invalid revision'})
 const next=cleanSettings(config)
 await checkImages(next)
 const result=await SiteSettings.findOneAndUpdate({_id:'settings',revision},{$set:{config:next},$inc:{revision:1}},{returnDocument:'after'}).lean()
 if(!result)return res.status(409).json({error:'Settings changed in another window. Reload and try again.'})
 res.json(result)
})
app.post('/api/admin/password',async(req,res)=>{
 const {current,password}=req.body||{}
 if(typeof current!=='string'||typeof password!=='string'||password.length<10||Buffer.byteLength(password)>72)return res.status(400).json({error:'Choose a new password of at least 10 characters and no more than 72 UTF-8 bytes.'})
 if(!await bcrypt.compare(current,req.admin.hash))return res.status(400).json({error:'Current password is incorrect.'})
 const version=req.admin.sessionVersion+1
 const result=await Admin.updateOne({_id:req.admin._id,sessionVersion:req.admin.sessionVersion},{$set:{hash:await bcrypt.hash(password,12)},$inc:{sessionVersion:1}})
 if(!result.modifiedCount)return res.status(409).json({error:'Session changed. Sign in again.'})
 const body=[req.admin.id,version,Date.now()+12*3600e3].join('.')
 res.cookie('arc',body+'.'+sign(body),{...cookie,maxAge:12*3600e3}).json({ok:true})
})
async function create(config){
 const last=await Website.findOne().sort('-order').lean()
 const stem=config.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'site'
 const site=await Website.create({slug:stem+'-'+randomBytes(3).toString('hex'),order:(last?.order||1)+1,visible:false,draft:config,published:null})
 capture(site.slug)
 return site
}
app.post('/api/admin/websites',async(req,res)=>res.json(await create(clean({...blank,title:req.body?.title,url:req.body?.url}))))
app.post('/api/admin/order',async(req,res)=>{
 const slugs=req.body?.slugs,all=(await Website.find().lean()).map(w=>w.slug)
 if(!Array.isArray(slugs)||slugs.length!==all.length||new Set(slugs).size!==all.length||!all.every(s=>slugs.includes(s)))return res.status(409).json({error:'The list changed. Reload and try again.'})
 await Website.bulkWrite(slugs.map((slug,i)=>({updateOne:{filter:{slug},update:{order:i+2}}})))
 res.json({ok:true})
})
app.post('/api/admin/websites/:slug/duplicate',async(req,res)=>{
 const source=await Website.findOne({slug:req.params.slug}).lean()
 if(!source)return res.status(404).json({error:'Website not found'})
 res.json(await create(clean({...source.draft,title:(source.draft.title.slice(0,43)+' copy')})))
})
// Images stay on disk: another website or an earlier version may use the same file.
app.post('/api/admin/websites/:slug/delete',async(req,res)=>{
 await Website.deleteOne({slug:req.params.slug})
 await rm(resolve(thumbs,req.params.slug.replace(/[^a-z0-9-]/g,'')+'.jpg'),{force:true})
 res.json({ok:true})
})
app.get('/api/admin/thumbs/:slug',(req,res)=>res.sendFile(req.params.slug.replace(/[^a-z0-9-]/g,'')+'.jpg',{root:thumbs},e=>e&&!res.headersSent&&res.status(404).end()))
// One update guarded by the revision: publishing is atomic and an old tab cannot overwrite newer work.
app.post('/api/admin/websites/:slug/:action',async(req,res)=>{
 const {slug,action}=req.params,{revision,config}=req.body||{}
 if(!['draft','publish','unpublish'].includes(action)||!Number.isInteger(revision))return res.status(400).json({error:'Unknown request'})
 let set={visible:false}
 if(action!=='unpublish'){
  const draft=clean(config)
  await checkImages(draft)
  set={draft,savedAt:new Date(),...(action==='publish'&&{published:draft,visible:true,publishedAt:new Date()})}
 }
 const site=await Website.findOneAndUpdate({slug,revision},{$set:set,$inc:{revision:1}},{returnDocument:'after'}).lean()
 if(!site)return res.status(409).json({error:'This website changed in another window. Reload to get the latest version.'})
 if(action!=='unpublish'||site.thumbRev!==revision)capture(slug)
 else await Website.updateOne({slug,revision:site.revision},{thumbRev:site.revision})
 res.json(site)
})
app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}))

// Published data goes into the page itself, so visitors see no flash and never receive drafts.
app.get('/',async(req,res)=>{
 const [sites,welcome,settings]=await Promise.all([published(),publicWelcome(),publicSettings()])
 const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const html=readFileSync('dist/index.html','utf8')
 .replace(/<title>.*?<\/title>/,()=>'<title>'+escape(settings.seoTitle||settings.siteName)+'</title>')
 .replace('<head>',()=>'<head><meta name="description" content="'+escape(settings.seoDescription)+'">'+(settings.favicon?'<link rel="icon" href="'+escape(settings.favicon)+'">':'')+'<script>window.__SITE__='+json(sites)+';window.__WELCOME__='+json(welcome)+';window.__SETTINGS__='+json(settings)+'</script>')
 res.set('Cache-Control','no-store').type('html').send(html)
})
app.get('/admin',(req,res)=>res.sendFile('admin.html',{root:'dist-admin'}))
app.get('/media/:name',async(req,res,next)=>{
 const name=req.params.name
 if(!validName(name))return res.status(404).end()
 const url='/media/'+name
 res.set({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'})
 const authorized=req.headers['x-arc-renderer']===rendererToken||await session(req)
 if(!authorized&&!(await Website.exists({visible:true,...mediaQuery(url,'published')}))&&!(await WelcomePage.exists(mediaQuery(url,'published')))&&!(await SiteSettings.exists(mediaQuery(url,'config'))))return res.status(404).end()
 res.sendFile(name,{root:media,cacheControl:false},e=>{if(e&&!res.headersSent)res.status(404).end()})
})
app.use('/media',(req,res)=>res.status(404).end())
app.use(express.static('dist-admin',{index:false}))
app.use((err,req,res,next)=>{const status=err.name==='MulterError'?400:err.status||500
 if(status===500)console.error(err)
 res.status(status).json({error:status===500?'Something went wrong. Please try again.':err.message})})

await mongoose.connect(MONGODB_URI)
await mkdir(media,{recursive:true});await mkdir(thumbs,{recursive:true})
await seed()
app.listen(PORT,async()=>{
 console.log('Arc Studio on http://localhost:'+PORT)
 for(const w of await Website.find().lean())if(w.thumbRev!==w.revision)capture(w.slug)
})
