import {themes} from '../../config/backgroundRegistry'
import {defaults} from '../../config/backgroundDefaults'
import Studio from '../../three/Studio'
import './background.css'
export default function Background({id,active,warm,composition='left',showcase=false,device}){
 const c=defaults[id], Motif=themes[id].art
 return <div aria-hidden="true" data-theme={id} className={'scene backdrop '+composition+(showcase?' behind':'')} style={{
 '--base':c.base,'--shade':c.shade,'--accent':c.accent,'--angle':c.angle+'deg','--stop':c.stop+'%','--depth':c.shadow}}>
 <div className="focus">{c.decor&&<Motif/>}</div>
 {c.objects&&<Studio warm={warm} id={id} active={active} c={c} device={device} showcase={showcase}/>}
 </div>
}
