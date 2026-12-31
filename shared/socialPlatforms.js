// Stable platform identifiers prevent display names from choosing the wrong icon.
// Older configurations with only a label remain readable.
const entries=[
 ['instagram','Instagram','instagram'],['facebook','Facebook','facebook'],['x','X / Twitter','x'],
 ['youtube','YouTube','youtube'],['linkedin','LinkedIn','linkedin'],['whatsapp','WhatsApp','whatsapp'],
 ['telegram','Telegram','telegram'],['threads','Threads','threads'],['tiktok','TikTok','tiktok'],
 ['pinterest','Pinterest','pinterest'],['snapchat','Snapchat','snapchat'],['reddit','Reddit','reddit'],
 ['discord','Discord','discord'],['github','GitHub','code'],['gitlab','GitLab','code'],
 ['behance','Behance','grid'],['dribbble','Dribbble','dribbble'],['medium','Medium','book'],
 ['substack','Substack','file'],['vimeo','Vimeo','play'],['twitch','Twitch','chat'],
 ['facebookmessenger','Messenger','chat'],['bluesky','Bluesky','people'],['mastodon','Mastodon','people'],
 ['googlebusiness','Google Business Profile','globe'],['googlemaps','Google Maps','location'],
 ['googleplay','Google Play','play'],['appstore','App Store','grid'],['website','Website / portfolio','globe'],
 ['contact','Contact page','mail'],['custom','Custom link','link']
]
export const socialPlatforms=entries.map(([id,label,icon])=>({id,label,icon}))
const byId=Object.fromEntries(socialPlatforms.map(x=>[x.id,x]))
const normalized=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
const aliases={twitter:'x',xtwitter:'x',fb:'facebook',ig:'instagram',insta:'instagram',yt:'youtube',linkedin:'linkedin',whatsapp:'whatsapp',messenger:'facebookmessenger',googlemybusiness:'googlebusiness',businessprofile:'googlebusiness',portfolio:'website',web:'website',site:'website'}
export function platformFor(row={}){
 if(Object.hasOwn(byId,row.platform))return byId[row.platform]
 const name=normalized(row.label),id=aliases[name]||socialPlatforms.find(p=>normalized(p.label)===name||p.id===name)?.id
 return byId[id]||byId.custom
}
export const platformLabel=row=>platformFor(row).id==='custom'?(row.label||'Custom link'):platformFor(row).label
export const platformIcon=row=>platformFor(row).icon
export const validPlatform=id=>Object.hasOwn(byId,id)
