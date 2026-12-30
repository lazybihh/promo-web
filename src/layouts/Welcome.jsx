import SocialLinks from '../components/SocialLinks'
import Background from "../components/backgrounds/BackgroundRenderer"
import './Welcome.css'
import {palette} from '../information/settings'
export default function Welcome({ data: d, active, warm, near, next }) {
  const c={...palette(d),...(!d.match&&d.custom)}
  return <div className="welcome" style={{'--welcome-heading':c.heading,'--welcome-body':c.body,'--welcome-social':c.social,'--accent':c.primary,'--on-accent':c.primaryText}}>
    <Background warm={warm} id={d.background} composition={d.composition} active={active} />
    <p className="brand">{d.logo?<img src={d.logo} alt=""/>:<svg viewBox="0 0 24 24" width="26" aria-hidden="true"><path d="M2 21 12 3l10 18h-3.5L12 9 5.500 21Z" fill="currentColor" /></svg>}{d.brand||"Arc Studio"}</p>
    <span className="anchor" data-anchor />
    <div className="welcome-copy">
      <h1 data-enter>{d.title}</h1>
      <p data-enter>{d.summary}</p>
      {next&&d.buttons.explore&&<button data-enter className="btn solid" onClick={next}>{d.buttons.explore}</button>}
      <SocialLinks data={d}/>
    </div>
  </div>
}
