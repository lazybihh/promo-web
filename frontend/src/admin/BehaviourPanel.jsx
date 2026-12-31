import './BehaviourPanel.css'

function Choice({label,value,options,onChange,help,disabled}){
 return <label className="behaviour-choice"><span>{label}</span><select aria-label={label} value={value} disabled={disabled} onChange={e=>onChange(e.target.value)}>{options.map(([id,name])=><option value={id} key={id}>{name}</option>)}</select>{help&&<small>{help}</small>}</label>
}
function Toggle({label,help,checked,onChange,disabled}){
 return <label className="check-row"><input type="checkbox" checked={checked} disabled={disabled} onChange={e=>onChange(e.target.checked)}/><span>{label}{help&&<small>{help}</small>}</span></label>
}
export default function BehaviourPanel({now,change,busy}){
 const choice=(key,label,options,help)=><Choice label={label} value={now[key]} options={options} help={help} disabled={busy} onChange={v=>change({[key]:v},false)}/>
 const toggle=(key,label,help)=><Toggle key={key} label={label} help={help} checked={now[key]!==false} disabled={busy} onChange={v=>change({[key]:v},false)}/>
 return <div className="behaviour-panel">
  <section><h2>Device display</h2>
   {choice('defaultFocus','Initial device view',[['auto','Automatic'],['both','Desktop and mobile'],['desktop','Desktop only'],['mobile','Mobile only']],'Automatic uses both devices on larger screens and the desktop capture on small phones.')}
   {choice('composition','Information position',[['left','Left'],['right','Right']])}
   {toggle('allowExpand','Allow full-size screenshot viewing','Visitors can open the screenshot into a larger viewer.')}
  </section>
  <section><h2>Playback and motion</h2>
   {toggle('autoScroll','Automatically scroll screenshots','Start scrolling after a short delay. Visitors can still pause or read manually.')}
   {toggle('syncScroll','Synchronise desktop and mobile scrolling','Both devices follow the same relative scroll position.')}
   {choice('scrollSpeed','Automatic scroll speed',[['slow','Slow'],['normal','Normal'],['fast','Fast']],'Normal keeps the original scrolling speed.')}
   {choice('backgroundMotion','Background motion',[['animated','Animated'],['still','Still']],'Still keeps the theme visible without automatic background animation. Reduced-motion preferences are respected.')}
  </section>
  <section><h2>Visibility</h2>
   {toggle('heroFeatures','Show features on hero')}
   {toggle('heroStats','Show statistics on hero')}
   {toggle('sharing','Show share button')}
  </section>
 </div>
}
