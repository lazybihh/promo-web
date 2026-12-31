import { themes, defaults } from './presets'
import ThemeMotif from './ThemeMotif'
import Studio from './Studio'
import CustomBackdrop from './CustomBackdrop'
import './background.css'

// Background layer for a slide: gradient, CSS motif and the Three.js scene.
export default function Background({ id, active, warm, composition = 'left', showcase = false, device, media, paused }) {
  const c = defaults[id]
  const freeze=!!paused||media?.backgroundMotion==='still'
  const custom = media?.bgMode === 'image' || media?.bgMode === 'video'
  return (
    <div
      aria-hidden="true"
      data-theme={id}
      className={'scene backdrop ' + (custom ? 'center' : composition) + (showcase ? ' behind' : '')}
      style={{
        '--base': c.base,
        '--shade': c.shade,
        '--accent': c.accent,
        '--angle': c.angle + 'deg',
        '--stop': c.stop + '%',
        '--depth': c.shadow
      }}
    >
      {custom ? <CustomBackdrop media={media} active={active} warm={warm} paused={freeze} /> : <>
      <div className="focus">{c.decor && <ThemeMotif name={themes[id].motif} />}</div>
      {c.objects && <Studio warm={warm} id={id} active={active} paused={freeze} c={c} device={device} showcase={showcase} />}
      </>}
    </div>
  )
}
