import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import {slides} from '../src/shared/projects.js'
import {blank,clean,welcomeDefaults,settingsDefaults} from './validate.js'

const model=(name,shape)=>mongoose.model(name,new mongoose.Schema(shape,{minimize:false}))
export const Admin=model('Administrator',{email:{type:String,unique:true},hash:String,sessionVersion:{type:Number,default:0}})
export const Website=model('Website',{slug:{type:String,unique:true},order:Number,visible:Boolean,draft:Object,published:Object,thumbRev:Number,thumbFailed:Boolean,revision:{type:Number,default:0},savedAt:Date,publishedAt:Date})
export const Asset=model('Asset',{_id:String,width:Number,height:Number,bytes:Number,lastSeen:Date})
export const WelcomePage=model('WelcomePage',{_id:String,draft:Object,published:Object,revision:{type:Number,default:0},savedAt:Date,publishedAt:Date})
export const SiteSettings=model('SiteSettings',{_id:String,config:Object,revision:{type:Number,default:0}})
const Marker=model('Seed',{_id:String})

export async function seed(){
 const {ADMIN_EMAIL,ADMIN_PASSWORD}=process.env
 if(!await Admin.exists({})){
  if(!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.length<10||Buffer.byteLength(ADMIN_PASSWORD)>72)throw new Error('First run: set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters, maximum 72 UTF-8 bytes) in .env')
  await Admin.create({email:ADMIN_EMAIL.toLowerCase(),hash:await bcrypt.hash(ADMIN_PASSWORD,12)})
 }
 // Runs once, so a restart never overwrites edits or brings back deleted websites.
 const seeds=new Map(slides.filter(s=>s.shots).map(s=>[s.id,{...blank,...s,desktop:s.shots.desktop,mobile:s.shots.mobile,socials:s.socials.map(({label,url})=>({label,url}))}]))
 if(!await Marker.exists({_id:'websites'})){
  for(const [slug,s] of seeds){
   const config=clean(s)
   await Website.updateOne({slug},{$setOnInsert:{order:s.order,visible:true,draft:config,published:config,revision:0,publishedAt:new Date()}},{upsert:true})
  }
  await Marker.create({_id:'websites'})
 }
 await WelcomePage.updateOne({_id:'welcome'},{$setOnInsert:{draft:welcomeDefaults,published:welcomeDefaults,revision:0}},{upsert:true})
 await SiteSettings.updateOne({_id:'settings'},{$setOnInsert:{config:settingsDefaults,revision:0}},{upsert:true})
 // V16 records lack the newer fields. Fill them once, keeping every saved value.
 for(const w of await Website.find({'draft.desktop':{$exists:false}}).lean()){
  const fill=c=>c&&clean({...blank,...seeds.get(w.slug),...c,title:c.title||seeds.get(w.slug)?.title||'Untitled website'})
  await Website.updateOne({_id:w._id},{draft:fill(w.draft),published:fill(w.published)})
 }
}
