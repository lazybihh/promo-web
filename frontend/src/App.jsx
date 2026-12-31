import {lazy,Suspense,useEffect} from 'react'

// Every frontend page route is chosen here. Express keeps the /api and /media routes.
export const isAdmin = /\/admin(\.html)?\/?$/.test(location.pathname)
const mode = import.meta.env.MODE

// Each page is its own chunk, so visitors never download the admin or its styles.
// The standalone and production builds drop the routes they do not include.
function choosePage() {
  if (!__STANDALONE__ && isAdmin) {
    if (location.hash === '#preview') return lazy(() => import('./admin/Preview'))
    if (location.hash.startsWith('#draft=')) return lazy(() => import('./admin/DraftView'))
    return lazy(() => import('./admin/Admin'))
  }
  if (__LAB__) {
    if (mode === 'devices' || ['#devices', '#information'].includes(location.hash)) return lazy(() => import('./lab/DevicePicker'))
    if (mode === 'gallery' || location.hash === '#themes') return lazy(() => import('./lab/Lab'))
  }
  return lazy(() => import('./PublicSite'))
}
const Page = choosePage()

export default function App() {
  useEffect(() => { if (!__STANDALONE__ && isAdmin) document.title = 'Arc Studio admin' }, [])
  return <Suspense><Page /></Suspense>
}
