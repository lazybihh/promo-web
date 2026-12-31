import './forms.css'
import './EditorPanels.css'

// Editor categories and their fields. State and save logic live in Editor.jsx.
export default function EditorPanels({ at, setAt, isWelcome, current, now, change, field, image, colour, gallery }) {
  const groups = isWelcome ? ['Design', 'Content'] : ['Design', 'Content', 'Detail Page', 'Behaviour']
  const sections = {
    Design: isWelcome ? ['Background', 'Colours'] : ['Background', 'Devices', 'Information', 'Detail Page', 'Colours'],
    Content: isWelcome ? ['Welcome', 'Social links'] : ['Website', 'Screenshots', 'Features', 'Buttons and statistics', 'Social links']
  }[at.group]
  const tab = sections ? at[at.group] : at.group

  return <div className="editpanel">
    <div className="tabs" role="group" aria-label="Editor category">
      {groups.map(g => <button key={g} aria-pressed={g === at.group} onClick={() => setAt({ ...at, group: g })}>{g}</button>)}
    </div>
    {sections && <div className="sections" role="group" aria-label={at.group + ' section'}>
      {sections.map(x => <button key={x} aria-label={x} aria-pressed={x === tab} onClick={() => setAt({ ...at, [at.group]: x })}>
        <span>{x}</span>{at.group === 'Design' && <small>{current[x]}</small>}
      </button>)}
    </div>}
    <div className="panel">
      {tab === 'Welcome' && <>
        {field('Welcome heading', 'title', 'textarea')}
        {field('Description', 'summary', 'textarea')}
        <label>Explore button text<input value={now.buttons.explore} onChange={e => change({ buttons: { explore: e.target.value } })} /></label>
        {image('logo')}{image('favicon')}
      </>}

      {tab === 'Website' && <>
        {field('Website name', 'title')}
        {field('Website URL (https)', 'url')}
        {field('Heading (Modern Impact layout)', 'tagline', 'textarea')}
        {field('Highlighted text', 'highlight')}
        {field('Category', 'category')}
        {field('Description', 'summary', 'textarea')}
        {image('logo')}{image('favicon')}
      </>}

      {tab === 'Features' && <>
        <label>Features, one per line
          <textarea value={now.features.join('\n')} onChange={e => change({ features: e.target.value.split('\n') })} />
        </label>
        {now.features.filter(f => f.trim()).length > 0 && <fieldset>
          <legend>Feature icons</legend>
          {now.features.map((f, i) => f.trim() && <label key={i}>{f}
            <select value={now.icons[i] || 'check'} onChange={e => {
              const icons = now.features.map((_, j) => j === i ? e.target.value : now.icons[j] || 'check')
              change({ icons })
            }}>
              {['check', 'grid', 'search', 'people', 'book', 'star', 'play', 'link'].map(v => <option key={v}>{v}</option>)}
            </select>
          </label>)}
        </fieldset>}
      </>}

      {tab === 'Detail Page' && at.group !== 'Design' && <>
        <p className="hint">To check this text, press View Details inside the preview.</p>
        {field('Extra details (details dialog)', 'details', 'textarea')}
        {field('Optional details URL (https)', 'detailsUrl')}
      </>}

      {tab === 'Detail Page' && at.group === 'Design' && gallery('detailLayout')}

      {tab === 'Background' && gallery('background')}

      {tab === 'Devices' && gallery('device')}

      {tab === 'Screenshots' && <>{image('desktop')}{image('mobile')}</>}

      {tab === 'Information' && gallery('info')}

      {tab === 'Buttons and statistics' && <>
        {['visit', 'details'].map(k => <label key={k}>
          {k === 'visit' ? 'Visit button text' : 'Details button text'}
          <input value={now.buttons[k]} onChange={e => change({ buttons: { ...now.buttons, [k]: e.target.value } })} />
        </label>)}
        <div className="editor-section"><h2>Statistics</h2></div>
        {now.stats.map((item, i) => <fieldset key={i}>
          {['value', 'label'].map(k => <label key={k}>
            {k === 'value' ? 'Value' : 'Label'}
            <input value={item[k]} onChange={e => change({ stats: now.stats.map((v, j) => j === i ? { ...v, [k]: e.target.value } : v) })} />
          </label>)}
          <button onClick={() => change({ stats: now.stats.filter((_, j) => j !== i) })}>Remove statistic</button>
        </fieldset>)}
        <button disabled={now.stats.length >= 4} onClick={() => change({ stats: [...now.stats, { value: '', label: '' }] })}>Add statistic</button>
      </>}

      {tab === 'Colours' && <>
        <div className="editor-section">
          <label className="check">
            <input type="checkbox" checked={now.match} onChange={e => change({ match: e.target.checked })} />
            Match selected theme automatically
          </label>
        </div>
        {colour('Heading', 'heading')}
        {colour('Description', 'body')}
        {!isWelcome && colour('Highlighted text', 'highlight')}
        {!isWelcome && colour('Category', 'category')}
        {colour('Primary button', 'primary')}
        {colour('Primary button text', 'primaryText')}
        {!isWelcome && colour('Details button', 'secondary')}
        {!isWelcome && colour('Details button text', 'secondaryText')}
        {colour('Social icons and links', 'social')}
        {!isWelcome && colour('Card surface', 'surface')}
        <button onClick={() => change({ custom: {}, match: true })}>Reset to theme</button>
      </>}

      {tab === 'Social links' && <>
        <label className="check">
          <input type="checkbox" checked={now.showSocials} onChange={e => change({ showSocials: e.target.checked })} />
          Show social links
        </label>
        {now.socials.map((x, i) => <fieldset key={i}>
          {['label', 'url'].map(k => <label key={k}>
            {k === 'url' ? 'Profile URL (https)' : 'Platform'}
            <input value={x[k]} onChange={e => change({ socials: now.socials.map((v, j) => i === j ? { ...v, [k]: e.target.value } : v) })} />
          </label>)}
          <div className="actions">
            <button disabled={!i} onClick={() => {
              const a = [...now.socials]
              a.splice(i - 1, 0, ...a.splice(i, 1))
              change({ socials: a })
            }}>Move earlier</button>
            <button onClick={() => change({ socials: now.socials.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        </fieldset>)}
        <button disabled={now.socials.length >= 12} onClick={() => change({ socials: [...now.socials, { label: '', url: '' }] })}>Add profile</button>
      </>}

      {tab === 'Behaviour' && <>
        <label>Information position
          <select value={now.composition} onChange={e => change({ composition: e.target.value })}>
            <option value="left">Left</option><option value="right">Right</option>
          </select>
        </label>
        <label>Initial device view
          <select value={now.defaultFocus} onChange={e => change({ defaultFocus: e.target.value })}>
            <option value="auto">Automatic (responsive)</option>
            <option value="both">Desktop and mobile</option>
            <option value="desktop">Desktop only</option>
            <option value="mobile">Mobile only</option>
          </select>
        </label>
        {Object.entries({
          autoScroll: 'Automatically scroll screenshots',
          syncScroll: 'Synchronise desktop and mobile scrolling',
          allowExpand: 'Allow full-size screenshot viewing',
          heroFeatures: 'Show features on hero',
          heroStats: 'Show statistics on hero',
          sharing: 'Show share button'
        }).map(([k, label]) => <label className="check" key={k}>
          <input type="checkbox" checked={now[k] !== false} onChange={e => change({ [k]: e.target.checked })} />
          {label}
        </label>)}
      </>}
    </div>
  </div>
}

