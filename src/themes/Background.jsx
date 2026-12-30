import { themes, defaults } from './presets'
import ThemeMotif from './ThemeMotif'
import Studio from './Studio'
import './background.css'

// Background layer for a slide: gradient, CSS motif and the Three.js scene.
export default function Background({ id, active, warm, composition = 'left', showcase = false, device }) {
  const c = defaults[id]
  return (
    <div
      aria-hidden="true"
      data-theme={id}
      className={'scene backdrop ' + composition + (showcase ? ' behind' : '')}
      style={{
        '--base': c.base,
        '--shade': c.shade,
        '--accent': c.accent,
        '--angle': c.angle + 'deg',
        '--stop': c.stop + '%',
        '--depth': c.shadow
      }}
    >
      <div className="focus">{c.decor && <ThemeMotif name={themes[id].motif} />}</div>
      {c.objects && <Studio warm={warm} id={id} active={active} c={c} device={device} showcase={showcase} />}
    </div>
  )
}
