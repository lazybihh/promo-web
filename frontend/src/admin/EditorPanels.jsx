import {useLayoutEffect,useRef} from 'react'
import DetailEditor from './DetailEditor'
import BehaviourPanel from './BehaviourPanel'
import ContentPanel from './ContentPanel'
import ColourPanel from './ColourPanel'
import './forms.css'
import './EditorPanels.css'

// Editor categories and their fields. State and save logic live in Editor.jsx.
export default function EditorPanels({ at, setAt, isWelcome, current, now, change, field, image, base, gallery, busy, site, addFile }) {
  const groups = isWelcome ? ['Design', 'Content'] : ['Design', 'Content', 'Detail Page', 'Behaviour']
  const sections = {
    Design: isWelcome ? ['Background', 'Colours'] : ['Background', 'Devices', 'Information', 'Detail Page', 'Colours'],
    Content: isWelcome ? ['Welcome', 'Social links'] : ['Website', 'Screenshots', 'Features', 'Buttons and statistics', 'Social links'],
    'Detail Page':['Layout','Intro','Images','Benefits','Features','Audience','Steps','FAQs','Proof','Enquiry']
  }[at.group]
  const tab = sections ? at[at.group] : at.group

  const panelRef=useRef(null)
  useLayoutEffect(()=>{panelRef.current?.scrollTo({top:0,behavior:'instant'})},[at.group,tab])

  return <div className="editpanel" ref={panelRef}>
    <div className="tabs" role="group" aria-label="Editor category">
      {groups.map(g => <button key={g} aria-pressed={g === at.group} onClick={() => setAt({ ...at, group: g })}>{g}</button>)}
    </div>
    {sections && <div className="sections" role="group" aria-label={at.group + ' section'}>
      {sections.map(x => <button key={x} aria-label={x} aria-pressed={x === tab} onClick={() => setAt({ ...at, [at.group]: x })}>
        <span>{x}</span>{at.group === 'Design' && <small>{current[x]}</small>}
      </button>)}
    </div>}
    <div className="panel">
      {at.group === 'Content' && <ContentPanel tab={tab} now={now} change={change} image={image} busy={busy}/>}

      {at.group==='Detail Page'&&<DetailEditor key={tab} tab={tab} site={site} now={now} change={change} busy={busy} addFile={addFile} gallery={gallery}/>}

      {tab === 'Detail Page' && at.group === 'Design' && gallery('detailLayout')}

      {tab === 'Background' && gallery('background')}

      {tab === 'Devices' && gallery('device')}

      {tab === 'Information' && gallery('info')}

      {tab === 'Colours' && <ColourPanel now={now} base={base} change={change} isWelcome={isWelcome} busy={busy}/>}

      {tab === 'Behaviour' && <BehaviourPanel now={now} change={change} busy={busy}/> }
    </div>
  </div>
}

