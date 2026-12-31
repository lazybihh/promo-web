import { defaults } from '../themes/presets'
import { captures } from '../components/captures'
import { mediaUrl } from '../lib/api'

// Gallery thumbnails are generated at build time from the admin thumbs folder.
const thumbs = import.meta.glob('./thumbs/*.{jpg,png}', { eager: true, import: 'default' })
const thumb = id => thumbs['./thumbs/' + id + (id[0] === 'I' ? '.png' : '.jpg')]

const about = {
  D01: 'Straight desktop with the phone overlapping the right edge.',
  D02: 'Tilted desktop with a raised phone on the right.',
  D03: 'Angled layers with the phone lower on the left.',
  D04: 'Lifted desktop above a lower-left phone.',
  D05: 'Larger phone in front of a smaller desktop.'
}

// The six editor tabs and their fields. State and save logic live in Editor.jsx.
export default function EditorPanels({ tab, setTab, isWelcome, now, change, field, image, colour, gallery }) {
  const shot = v => captures[now[v]] || mediaUrl(now[v])
  const tabs = isWelcome
    ? ['General', 'Background', 'Information', 'Social links']
    : ['General', 'Background', 'Devices', 'Information', 'Social links', 'Behaviour']

  return <div className="editpanel">
    <div className="tabs">
      {tabs.map(t => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}
    </div>
    <div className="panel">
      {tab === 'General' && isWelcome && <>
        {field('Welcome heading', 'title', 'textarea')}
        {field('Description', 'summary', 'textarea')}
        <label>Explore button text<input value={now.buttons.explore} onChange={e => change({ buttons: { explore: e.target.value } })} /></label>
        {image('logo')}{image('favicon')}
      </>}

      {tab === 'General' && !isWelcome && <>
        {field('Website name', 'title')}
        {field('Website URL (https)', 'url')}
        {field('Heading (Modern Impact layout)', 'tagline', 'textarea')}
        {field('Highlighted text', 'highlight')}
        {field('Category', 'category')}
        {field('Description', 'summary', 'textarea')}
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
        {field('Extra details (details dialog)', 'details', 'textarea')}
        {field('Optional details URL (https)', 'detailsUrl')}
        {image('logo')}{image('favicon')}
      </>}

      {tab === 'Background' && gallery('background')}

      {tab === 'Devices' && <>{image('desktop')}{image('mobile')}{gallery('device')}</>}

      {tab === 'Information' && <>
        {!isWelcome && gallery('info')}
        {!isWelcome && ['visit', 'details'].map(k => <label key={k}>
          {k === 'visit' ? 'Visit button text' : 'Details button text'}
          <input value={now.buttons[k]} onChange={e => change({ buttons: { ...now.buttons, [k]: e.target.value } })} />
        </label>)}
        <div className="editor-section">
          <h2>Colours</h2>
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
        {!isWelcome && <>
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

// Kept here so Editor.jsx does not need the thumbnail lookup.
export { thumb, about }
