import { useEffect, useState } from 'react'
import './ColourPanel.css'

const validHex = value => /^#[0-9a-f]{6}$/i.test(value)
function ColourField({label,value,change,busy}) {
  const [hex,setHex] = useState(value)
  useEffect(()=>setHex(value),[value])
  return <div className="colour-field">
    <span>{label}</span>
    <input type="color" aria-label={label+' colour'} value={value} disabled={busy} onChange={e=>change(e.target.value)}/>
    <input aria-label={label+' HEX'} value={hex} maxLength={7} disabled={busy} spellCheck={false} aria-invalid={!validHex(hex)||undefined} onBlur={()=>setHex(value)} onChange={e=>{setHex(e.target.value);if(validHex(e.target.value))change(e.target.value)}}/>
  </div>
}
const groups = [
  ['Typography',[['Heading','heading'],['Description','body'],['Highlighted text','highlight',true],['Category','category',true]]],
  ['Buttons',[['Primary button','primary'],['Primary button text','primaryText'],['Details button','secondary',true],['Details button text','secondaryText',true]]],
  ['Other',[['Social icons and links','social'],['Card surface','surface',true]]]
]
export default function ColourPanel({now,base,change,isWelcome,busy}) {
  return <div className="colour-panel">
    <label className="check-row"><input type="checkbox" checked={now.match} disabled={busy} onChange={e=>change({match:e.target.checked},false)}/><span>Match selected theme automatically</span></label>
    {groups.map(([title,items])=><section key={title} className="colour-group">
      <h2>{title}</h2>
      {items.filter(([, ,website])=>!isWelcome||!website).map(([label,key])=><ColourField key={key} label={label} value={(!now.match&&now.custom?.[key])||base[key]} busy={busy} change={v=>change({custom:{...now.custom,[key]:v},match:false})}/>)}
    </section>)}
    <button type="button" disabled={busy} onClick={()=>change({custom:{},match:true},false)}>Reset to theme</button>
  </div>
}
