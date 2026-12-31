import './motifs.css'

// One component for all ten CSS motifs. The theme class keeps each shape separate.
export default function ThemeMotif({ name }) {
  return (
    <div className={'motif ' + name}>
      {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
    </div>
  )
}
