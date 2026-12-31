import { featureIconPaths, featureIconStyle } from '../../../shared/featureIcons.js'
const paths={
 share:'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 11l7-5M8 13l7 5',
 plus:'M12 5v14M5 12h14',
 ...featureIconPaths,
 arrow:'M5 19L19 5M6 5h13v13',
 instagram:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.3',
 youtube:'M6 5h12q4 0 4 4v6q0 4-4 4H6q-4 0-4-4V9q0-4 4-4M10 9l5 3-5 3z',
 linkedin:'M4 9v11M4 4v.5M10 9v11M10 14c0-7 10-7 10 0v6',
 facebook:'M17 3h-2q-5 0-5 5v13h3V13h4l.5-3H13V8q0-2 2-2h2zM10 10H7v3h3',
 whatsapp:'M20 11a8 8 0 0 1-12 7L3 20l1.6-5A8 8 0 1 1 20 11M8 7q2-1 3 3l-1 1q1 3 4 3l1-1 3 2q-2 5-7 1T8 7',
 telegram:'M2 11 22 3l-4 18-6-5-4 4 1-7 9-7-12 8z',
 threads:'M17 8q-1-4-6-4-7 0-7 8t7 8q8 0 8-6t-8-5q-5 0-5 4t5 3q4 0 4-5',
 tiktok:'M13 3v13a5 5 0 1 1-5-5M13 3q1 6 7 6',
 pinterest:'M8 21l3-12M9 16q-7 1-6-6 1-7 9-7t8 7q0 6-5 7-4 1-4-4',
 snapchat:'M7 9q0-6 5-6t5 6l3 3-3 2 3 3-4 1-1 3H9l-1-3-4-1 3-3-3-2z',
 reddit:'M4 12q-4-4 1-4l2 2q4-2 10 0l2-2q5 0 1 4 2 7-8 7T4 12M12 9l2-6 5 1M9 13h.1M15 13h.1M8 16q4 3 8 0',
 discord:'M6 6h3l1 2h4l1-2h3q4 5 3 12l-5 2-1-3H9l-1 3-5-2Q2 11 6 6M9 13h.1M15 13h.1',
 dribbble:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M4 5q12 7 14 15M2 12q10 0 18-6M5 20q2-10 17-7',
 x:'M3 3h5l13 18h-5zM21 3l-7 8M10 14l-7 7'
}
export default function Icon({name, variant='outline'}){
 const style=featureIconStyle(variant), badge=style==='badge'
 return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={style==='bold'?2.65:name==='linkedin'?3:1.8} strokeLinecap="round" strokeLinejoin="round">
  {badge&&<rect width="24" height="24" rx="6" fill="currentColor" opacity=".18" stroke="none"/>}
  <path d={Object.hasOwn(paths,name)?paths[name]:paths.link} transform={badge?'translate(4 4) scale(.667)':undefined}/>
 </svg>
}
