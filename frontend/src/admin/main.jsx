import {lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/bodoni-moda/latin-500.css'
import '../App.css'
import './main.css'
const Page=lazy(location.hash==='#preview'?()=>import('./Preview'):location.hash.startsWith('#draft=')?()=>import('./DraftView'):()=>import('./Admin'))
createRoot(document.getElementById('root')).render(<Suspense><Page/></Suspense>)
