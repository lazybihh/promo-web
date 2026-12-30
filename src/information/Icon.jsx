const paths={
 share:'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 11l7-5M8 13l7 5',
 plus:'M12 5v14M5 12h14',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 people:'M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2q0-5 8-5t8 5v2M18 4q5 3 0 6M20 14q3 1 2 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 play:'M5 3l15 9L5 21z',check:'M4 13l5 5L20 6',
 arrow:'M5 19L19 5M6 5h13v13',link:'M10 14l4-4M11 6l2-2a5 5 0 0 1 7 7l-3 3M13 18l-2 2a5 5 0 0 1-7-7l3-3',
 instagram:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.3',
 youtube:'M6 5h12q4 0 4 4v6q0 4-4 4H6q-4 0-4-4V9q0-4 4-4M10 9l5 3-5 3z',
 linkedin:'M4 9v11M4 4v.5M10 9v11M10 14c0-7 10-7 10 0v6',
 facebook:'M17 3h-2q-5 0-5 5v13h3V13h4l.5-3H13V8q0-2 2-2h2zM10 10H7v3h3',
 x:'M3 3h5l13 18h-5zM21 3l-7 8M10 14l-7 7'
}
export default function Icon({name}){
 return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name==='linkedin'?3:1.8} strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]||paths.link}/></svg>
}
