import { defaults } from '../themes/presets'
import '../components/Devices.css'
import './PresetGallery.css'

// One horizontal row of presets. Clicking a thumbnail applies it to the draft.
const thumbs = import.meta.glob('./thumbs/*.{jpg,png}', { eager: true, import: 'default' })
const thumb = id => thumbs['./thumbs/' + id + (id[0] === 'I' ? '.png' : '.jpg')]
export const details = { showcase: 'Showcase', explorer: 'Explorer', editorial: 'Editorial' }

export default function PresetGallery({ kind, items, selected, locked, busy, now, shot, choose }) {
  return <div className="presets">
    {locked && <p>This website has no full detail page yet. Detail content arrives in Phase 05.</p>}
    {Object.entries(items).map(([id, name]) => <button key={id} type="button" disabled={busy || locked}
      aria-pressed={selected === id} onClick={() => choose(kind, id)}>
      {kind === 'device'
        ? <span className="shot device" style={{ '--accent': defaults[now.background].accent, background: defaults[now.background].base }}>
          <span className={'devices tiny focus-both ' + id}>
            <span className="pair">
              {['desktop', 'mobile'].map(v => <span key={v} className={'frame ' + v}>
                <span className="screen">{now[v] && <img src={shot(v)} alt="" />}</span>
              </span>)}
            </span>
          </span>
        </span>
        : kind === 'detailLayout'
          ? <span className={'shot wire ' + id} aria-hidden="true"><i /><i /><i /><i /></span>
          : <img className={'shot ' + kind} src={thumb(id)} alt="" />}
      <span className="name">{selected === id && '✓ '}{name}</span>
    </button>)}
  </div>
}
