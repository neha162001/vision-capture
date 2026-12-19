import { useRef, useState } from 'react'

export default function AnnotationCanvas({ image, annotations, setAnnotations, selectedId, setSelectedId }) {
  const ref = useRef(null)
  const [draft, setDraft] = useState(null)
  const [action, setAction] = useState(null)

  const bounds = () => {
    const rect = ref.current.getBoundingClientRect()
    return { rect, sx: image.width / rect.width, sy: image.height / rect.height }
  }

  const point = event => {
    const { rect, sx, sy } = bounds()
    return { x: Math.max(0, Math.min(image.width, (event.clientX - rect.left) * sx)), y: Math.max(0, Math.min(image.height, (event.clientY - rect.top) * sy)) }
  }

  const handlePointerDown = event => {
    if (event.target !== ref.current) return
    const start = point(event)
    setDraft({ x: start.x, y: start.y, w: 0, h: 0 })
    setSelectedId(null)
    ref.current.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = event => {
    if (draft) {
      const current = point(event)
      setDraft(previous => ({ x: Math.min(previous.x, current.x), y: Math.min(previous.y, current.y), w: Math.abs(current.x - previous.x), h: Math.abs(current.y - previous.y) }))
    } else if (action) {
      const current = point(event)
      setAnnotations(items => items.map(annotation => annotation.id !== action.id ? annotation : { ...annotation, x: Math.max(0, Math.min(image.width - annotation.w, current.x - action.dx)), y: Math.max(0, Math.min(image.height - annotation.h, current.y - action.dy)) }))
    }
  }

  const handlePointerUp = () => {
    if (draft?.w > 8 && draft?.h > 8) {
      setAnnotations(items => {
        const id = `A-${String(items.length + 1).padStart(2, '0')}`
        return [...items, { ...draft, id, label: `Object ${items.length + 1}` }]
      })
    }
    setDraft(null)
    setAction(null)
  }

  return <div className="annotation-stage" ref={ref} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} style={{ backgroundImage: `url(${image.url})`, aspectRatio: `${image.width} / ${image.height}` }}>{annotations.map(annotation => { const style = { left: `${annotation.x / image.width * 100}%`, top: `${annotation.y / image.height * 100}%`, width: `${annotation.w / image.width * 100}%`, height: `${annotation.h / image.height * 100}%` }; return <div key={annotation.id} className={`annotation-box ${selectedId === annotation.id ? 'selected' : ''}`} style={style} onPointerDown={event => { event.stopPropagation(); const current = point(event); setSelectedId(annotation.id); setAction({ id: annotation.id, dx: current.x - annotation.x, dy: current.y - annotation.y }); ref.current.setPointerCapture?.(event.pointerId) }}><span>{annotation.label}</span>{selectedId === annotation.id && <><i className="handle tl" /><i className="handle tr" /><i className="handle bl" /><i className="handle br" /></>}</div> })}{draft && <div className="annotation-box selected draft" style={{ left: `${draft.x / image.width * 100}%`, top: `${draft.y / image.height * 100}%`, width: `${draft.w / image.width * 100}%`, height: `${draft.h / image.height * 100}%` }} />}</div>
}
