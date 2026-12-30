import Background from './backgrounds/BackgroundRenderer'
import Information from '../information/Information'
import Devices from './Devices'
import './Showcase.css'
export default function Showcase({data:d,active,warm,near,variant}){
 return <div className={'show '+variant+' copy-'+d.composition}>
  <Background warm={warm} id={d.background} composition={d.composition} active={active} device={d.device} showcase/>
  <div className="showFlow">
   <Information key={d.background} d={d} active={active}/>
   <div className="stage" data-enter><Devices key={d.id} data={d} active={active} near={near}/></div>
  </div>
 </div>
}
