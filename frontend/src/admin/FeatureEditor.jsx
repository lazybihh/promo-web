import {useEffect, useRef, useState} from 'react'
import { ChevronDown, ChevronUp, Plus, Search, Trash2, X } from 'lucide-react'
import Icon from '../information/Icon'
import { featureIcons, featureIconStyle } from '../../../shared/featureIcons.js'
import { featureRows, featurePatch, moveRow } from './contentRows'
import './FeatureEditor.css'

const styles = [['outline','Outline'],['bold','Bold'],['badge','Soft tile']]
export default function FeatureEditor({now, change, busy}) {
  const rows = featureRows(now), style = featureIconStyle(now.featureIconStyle)
  const [picker, setPicker] = useState(-1), [query, setQuery] = useState('')
  const search = useRef(), opener = useRef()
  const filtered = featureIcons.filter(x => (x.label+' '+x.id).toLowerCase().includes(query.trim().toLowerCase()))
  useEffect(() => { if (picker >= 0) search.current?.focus() }, [picker])
  useEffect(() => { if (picker >= rows.length) setPicker(-1) }, [rows.length, picker])
  const commit = (next, discrete=true) => change(featurePatch(next), !discrete)
  const update = (index, patch, discrete=true) => commit(rows.map((row,i) => i===index?{...row,...patch}:row),discrete)
  const close = () => { setPicker(-1); opener.current?.focus() }
  const move = (i, direction) => { setPicker(-1); commit(moveRow(rows,i,direction)) }
  return <div className="feature-editor">
    <div className="feature-head"><div><h2>Feature icons</h2><p>Choose a style for this website.</p></div></div>
    <div className="feature-styles" role="group" aria-label="Feature icon style">
      {styles.map(([id,label])=><button type="button" key={id} disabled={busy} aria-pressed={style===id} onClick={()=>style!==id&&change({featureIconStyle:id},false)}><Icon name="star" variant={id}/><span>{label}</span></button>)}
    </div>
    <div className="feature-head"><h2>Features</h2><small>{rows.length} / 8</small></div>
    {!rows.length&&<p className="feature-empty">Add a feature to highlight what this website offers.</p>}
    {rows.map((row,i)=><div key={i} className="feature-card">
      <div className="feature-row">
        <button type="button" className="feature-icon" disabled={busy} aria-label={'Choose icon for feature '+(i+1)} aria-expanded={picker===i} onClick={e=>{opener.current=e.currentTarget;setQuery('');setPicker(picker===i?-1:i)}}>
          <Icon name={row.icon} variant={style}/><small>Icon</small>
        </button>
        <label>Feature {i+1}<input aria-label={'Feature '+(i+1)} value={row.label} maxLength={40} placeholder="e.g. Career advice" disabled={busy} onChange={e=>update(i,{label:e.target.value},false)}/></label>
        <div className="feature-actions">
          <button type="button" aria-label={'Move feature '+(i+1)+' earlier'} title="Move earlier" disabled={busy||i===0} onClick={()=>move(i,-1)}><ChevronUp size={16}/></button>
          <button type="button" aria-label={'Move feature '+(i+1)+' later'} title="Move later" disabled={busy||i===rows.length-1} onClick={()=>move(i,1)}><ChevronDown size={16}/></button>
          <button type="button" aria-label={'Remove feature '+(i+1)} title="Remove feature" className="remove" disabled={busy} onClick={()=>{setPicker(-1);commit(rows.filter((_,j)=>j!==i))}}><Trash2 size={15}/></button>
        </div>
      </div>
      {picker===i&&<div className="feature-picker" role="region" aria-label={'Icons for feature '+(i+1)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}>
        <div className="feature-search"><Search size={16}/><input ref={search} type="search" aria-label="Search icons" placeholder="Search icons" value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" aria-label="Close icon picker" onClick={close}><X size={15}/></button></div>
        <div className="feature-grid">
          {filtered.map(({id,label})=><button type="button" key={id} title={label} aria-label={label+' icon'} aria-pressed={row.icon===id} disabled={busy} onClick={()=>{update(i,{icon:id});close()}}><Icon name={id} variant={style}/><span>{label}</span></button>)}
        </div>
        {!filtered.length&&<p>No matching icons. Try a different search.</p>}
      </div>}
    </div>)}
    <button type="button" className="feature-add" disabled={busy||rows.length>=8} onClick={()=>{setPicker(-1);commit([...rows,{label:'',icon:'check'}])}}><Plus size={17}/>Add feature</button>
  </div>
}
