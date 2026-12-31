import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import SocialEditor from './SocialEditor'
import FeatureEditor from './FeatureEditor'
import { moveRow } from './contentRows'
import './ContentPanel.css'

function Field({label, value, max, type='text', onChange, placeholder, multiline, busy, hint}) {
  const Tag = multiline ? 'textarea' : 'input'
  let valid = true
  if(type==='url'&&value){
    try{const url=new URL(value);valid=url.protocol==='https:'&&!url.username&&!url.password}catch{valid=false}
  }
  return <label className="content-field">
    <span>{label}{max&&<small>{String(value??'').length}/{max}</small>}</span>
    <Tag aria-label={label} value={value??''} maxLength={max} type={multiline?undefined:type} disabled={busy} placeholder={placeholder} aria-invalid={!valid||undefined} onChange={e=>onChange(e.target.value)}/>
    {(!valid||hint)&&<small className={!valid?'content-warning':''}>{!valid?'Enter a complete HTTPS address.':hint}</small>}
  </label>
}
function RowActions({index, count, label, busy, move, remove}) {
  return <div className="content-row-actions">
    <button type="button" disabled={busy||index===0} aria-label={'Move '+label+' earlier'} onClick={()=>move(-1)} title="Move earlier"><ChevronUp size={16}/></button>
    <button type="button" disabled={busy||index===count-1} aria-label={'Move '+label+' later'} onClick={()=>move(1)} title="Move later"><ChevronDown size={16}/></button>
    <button type="button" className="remove" disabled={busy} aria-label={'Remove '+label} onClick={remove} title="Remove"><Trash2 size={16}/></button>
  </div>
}

export default function ContentPanel({tab, now, change, image, busy}) {
  const field = (label,k,max,opts={}) => <Field key={k} label={label} value={now[k]} max={max} onChange={v=>change({[k]:v})} busy={busy} {...opts}/>
  const buttonField = (label,k,max) => <Field key={k} label={label} value={now.buttons[k]} max={max} onChange={v=>change({buttons:{...now.buttons,[k]:v}})} busy={busy}/>
  const rowField = (list,i,key,label,max,opts={}) => <Field key={key} label={label} value={now[list][i][key]} max={max} busy={busy} onChange={v=>change({[list]:now[list].map((x,j)=>i===j?{...x,[key]:v}:x)})} {...opts}/>
  const remove = (list,i) => change({[list]:now[list].filter((_,j)=>i!==j)},false)
  const move = (list,i,d) => change({[list]:moveRow(now[list],i,d)},false)
  if(tab==='Features') return <FeatureEditor now={now} change={change} busy={busy}/>
  return <div className="content-panel">
    {tab==='Website'&&<>
      <section className="content-section">
        <h2>Website identity</h2>
        {field('Website name','title',48)}
        {field('Website URL (https)','url',500,{type:'url',placeholder:'https://example.com'})}
        {field('Category','category',54)}
      </section>
      <section className="content-section">
        <h2>Hero content</h2>
        {field('Heading (Modern Impact layout)','tagline',90,{multiline:true})}
        {field('Highlighted text','highlight',90,{hint:'Match a word or phrase in the heading.'})}
        {field('Description','summary',420,{multiline:true})}
      </section>
      <section className="content-section">
        <h2>Brand assets</h2>
        <div className="content-media">{image('logo')}{image('favicon')}</div>
      </section>
    </>}
    {tab==='Welcome'&&<>
      <section className="content-section">
        {field('Welcome heading','title',90,{multiline:true})}
        {field('Description','summary',420,{multiline:true})}
        {buttonField('Explore button text','explore',40)}
      </section>
      <section className="content-section"><h2>Brand assets</h2><div className="content-media">{image('logo')}{image('favicon')}</div></section>
    </>}
    {tab==='Screenshots'&&<section className="content-section">
      <h2>Device screenshots</h2><p>Replace each device image independently. Your selection appears in the live preview.</p>
      <div className="content-media">{image('desktop')}{image('mobile')}</div>
    </section>}
    {tab==='Buttons and statistics'&&<>
      <section className="content-section">
        <h2>Action buttons</h2>
        {buttonField('Visit button text','visit',32)}
        {buttonField('Details button text','details',32)}
      </section>
      <section className="content-section">
        <div className="content-heading"><h2>Statistics</h2><small>{now.stats.length} / 4</small></div>
        {!now.stats.length&&<p className="content-empty">Add a number and label to highlight a result.</p>}
        {now.stats.map((item,i)=><div className="content-list-card" key={i}>
          <div className="content-heading"><strong>{item.value||item.label||'Statistic '+(i+1)}</strong><RowActions index={i} count={now.stats.length} label={'statistic '+(i+1)} busy={busy} move={d=>move('stats',i,d)} remove={()=>remove('stats',i)}/></div>
          <div className="content-stat-fields">
            {rowField('stats',i,'value','Value',16,{placeholder:'50K+'})}
            {rowField('stats',i,'label','Label',32,{placeholder:'Users'})}
          </div>
        </div>)}
        <button type="button" className="content-add" disabled={busy||now.stats.length>=4} onClick={()=>change({stats:[...now.stats,{value:'',label:''}]},false)}><Plus size={17}/>Add statistic</button>
      </section>
    </>}
    {tab==='Social links'&&<SocialEditor now={now} change={change} busy={busy}/>}
  </div>
}
