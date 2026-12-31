import {mediaUrl} from '../services/api'
import './Brand.css'

export default function Brand({name='Arc Studio',logo}){
 return <strong className="word">
  {logo?<img src={mediaUrl(logo)} alt=""/>:<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 20 12 2l10 18h-4L12 9l-6 11zM10 19l2-4 2 4z"/></svg>}
  <span>{name}</span>
 </strong>
}
