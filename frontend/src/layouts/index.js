// Register a new layout here, then set `layout` on any slide in shared/projects.js.
// Arch, Layers and Pedestal share Showcase and differ only by their CSS class.
import { createElement } from 'react'
import Welcome from './Welcome'
import Showcase from '../components/Showcase'

const variant = name => props => createElement(Showcase, { ...props, variant: name })

export const layouts = {
  welcome: Welcome,
  arch: variant('arch'),
  layers: variant('layers'),
  pedestal: variant('pedestal')
}
