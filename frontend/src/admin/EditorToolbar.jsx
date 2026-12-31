import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, MoreHorizontal, Redo2, Undo2 } from 'lucide-react'
import './EditorToolbar.css'

// Editor top bar. Editor.jsx owns every action; this file only draws them.
export default function EditorToolbar({ title, live, status, failed, busy, canUndo, canRedo, canRestore, canUnpublish, back, undo, redo, restore, unpublish, saveDraft, publish }) {
  const [open, setOpen] = useState(false)
  const menu = useRef()
  useEffect(() => {
    if (!open) return
    const outside = e => !menu.current.contains(e.target) && setOpen(false)
    const esc = e => e.key === 'Escape' && setOpen(false)
    addEventListener('pointerdown', outside)
    addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', outside); removeEventListener('keydown', esc) }
  }, [open])
  const pick = action => () => { setOpen(false); action() }

  return <header className="editor-toolbar">
    <button disabled={busy} onClick={back}><ArrowLeft size={16} />Back to Websites</button>
    <div className="identity">
      <h1 title={title}>{title}</h1>
      <span className={'badge' + (live ? ' live' : '')}>{live ? 'Published' : 'Unpublished'}</span>
      <span role="status" className={failed ? 'failed' : ''}>{status}</span>
    </div>
    <div className="tool-actions">
      <button onClick={undo} disabled={busy || !canUndo}><Undo2 size={16} />Undo</button>
      <button onClick={redo} disabled={busy || !canRedo}><Redo2 size={16} />Redo</button>
      <button disabled={busy} onClick={saveDraft}>Save draft</button>
      <button className="main" disabled={busy} onClick={publish}>Publish</button>
      <div className="more" ref={menu}>
        <button aria-label="More actions" aria-expanded={open} onClick={() => setOpen(!open)}><MoreHorizontal size={18} /></button>
        {open && <div className="more-list">
          <button disabled={busy || !canRestore} onClick={pick(restore)}>Restore published version</button>
          {canUnpublish && <button className="danger" disabled={busy} onClick={pick(unpublish)}>Unpublish</button>}
        </div>}
      </div>
    </div>
  </header>
}
