import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Camera, Flashlight, ImagePlus, RotateCcw, ScanLine, Trash2, X, Check, AlertTriangle, Info, Move, Maximize2 } from 'lucide-react'
import './styles.css'

const QUALITY = { goodWidth: 1280, goodHeight: 720, minWidth: 640, minHeight: 480, maxBytes: 5 * 1024 * 1024 }

function qualityFor(image) {
  if (!image) return null
  const { width, height, size } = image
  if (width >= QUALITY.goodWidth && height >= QUALITY.goodHeight && size < QUALITY.maxBytes) return { label: 'Good', tone: 'good', note: 'Resolution and file size meet the preferred capture profile.' }
  if (width >= QUALITY.minWidth && height >= QUALITY.minHeight) return { label: 'Acceptable', tone: 'warn', note: 'Usable capture. Consider a higher resolution for fine detail.' }
  return { label: 'Poor', tone: 'bad', note: 'Retake with better lighting or a higher resolution camera.' }
}

function useCamera(videoRef) {
  const streamRef = useRef(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [torchSupported, setTorchSupported] = useState(false)
  const [torchOn, setTorchOn] = useState(false)
  const [settings, setSettings] = useState(null)
  const stop = () => { streamRef.current?.getTracks().forEach(track => track.stop()); streamRef.current = null; setTorchOn(false); setTorchSupported(false) }
  const start = async () => {
    stop(); setError(''); setStatus('loading')
    if (!navigator.mediaDevices?.getUserMedia) { setStatus('error'); setError('Camera access is not supported in this browser. Use a current Chrome, Edge or Safari release.'); return }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      streamRef.current = stream
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play() }
      const track = stream.getVideoTracks()[0]; const trackSettings = track.getSettings(); setSettings(trackSettings)
      setTorchSupported(Boolean(track.getCapabilities?.().torch)); setStatus('ready')
    } catch (err) {
      const message = err?.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access and try again.' : err?.name === 'NotFoundError' ? 'No camera was found on this device.' : 'Camera could not be started. It may be in use by another app.'
      setStatus('error'); setError(message)
    }
  }
  const toggleTorch = async () => { const track = streamRef.current?.getVideoTracks()[0]; if (!track || !torchSupported) return; try { const next = !torchOn; await track.applyConstraints({ advanced: [{ torch: next }] }); setTorchOn(next) } catch { setError('This camera could not enable its flashlight.'); setTorchOn(false) } }
  useEffect(() => () => stop(), [])
  return { start, stop, toggleTorch, status, error, torchSupported, torchOn, settings }
}

function CameraPanel({ onCapture, captured }) {
  const videoRef = useRef(null); const camera = useCamera(videoRef)
  const capture = () => {
    const video = videoRef.current; if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas'); canvas.width = video.videoWidth; canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(blob => { if (!blob) return; onCapture({ blob, width: canvas.width, height: canvas.height, size: blob.size, url: URL.createObjectURL(blob) }); camera.stop() }, 'image/jpeg', 0.92)
  }
  const upload = e => { const file = e.target.files?.[0]; if (!file || !file.type.startsWith('image/')) return; const url = URL.createObjectURL(file); const img = new Image(); img.onload = () => onCapture({ blob: file, width: img.naturalWidth, height: img.naturalHeight, size: file.size, url }); img.src = url }
  useEffect(() => { if (!captured && camera.status === 'idle') camera.start() }, [captured])
  return <section className="capture-card card">
    <div className="section-head"><div><span className="eyebrow">Capture station</span><h2>Camera preview</h2></div><span className={`live-pill ${camera.status === 'ready' ? 'active' : ''}`}><i />{camera.status === 'ready' ? 'Live' : camera.status === 'loading' ? 'Starting' : 'Offline'}</span></div>
    <div className="preview-wrap">{captured ? <img className="preview-media" src={captured.url} alt="Captured inspection" /> : <><video className="preview-media" ref={videoRef} playsInline muted /><div className="crosshair"><span /><span /></div>{camera.status === 'loading' && <div className="preview-message">Starting camera…</div>}{camera.status === 'idle' && <div className="preview-message">Camera is ready to start</div>}</>}</div>
    {camera.error && <div className="notice error"><AlertTriangle size={16} />{camera.error}</div>}
    <div className="camera-actions">{captured ? <button className="button secondary" onClick={() => { URL.revokeObjectURL(captured.url); onCapture(null); camera.start() }}><RotateCcw size={17} />Retake</button> : <button className="button primary" disabled={camera.status !== 'ready'} onClick={capture}><Camera size={17} />Capture image</button>}{!captured && <label className="button ghost upload-button"><ImagePlus size={16} />Upload image<input type="file" accept="image/*" onChange={upload} /></label>}{!captured && camera.torchSupported && <button className={`icon-button ${camera.torchOn ? 'selected' : ''}`} title="Toggle flashlight" onClick={camera.toggleTorch}><Flashlight size={18} /></button>}{!captured && camera.status === 'error' && <button className="button ghost" onClick={camera.start}>Try again</button>}</div>
    <div className="camera-meta"><span><span className="meta-label">Mode</span>Rear camera preferred</span><span><span className="meta-label">Input</span>{camera.settings ? `${camera.settings.width} × ${camera.settings.height}` : 'Awaiting device'}</span><span><span className="meta-label">Torch</span>{camera.torchSupported ? 'Available' : 'Auto-detected'}</span></div>
  </section>
}

function QualityCard({ image }) { const quality = qualityFor(image); if (!image) return <section className="card quality-card empty-card"><Info size={19} /><div><h3>Image quality</h3><p>Capture an image to see resolution and file diagnostics.</p></div></section>; return <section className="card quality-card"><div className="section-head"><div><span className="eyebrow">Diagnostics</span><h2>Image quality</h2></div><span className={`quality-badge ${quality.tone}`}>{quality.label}</span></div><div className="metric-grid"><div><span>Resolution</span><strong>{image.width} × {image.height}</strong></div><div><span>File size</span><strong>{(image.size / 1024 / 1024).toFixed(2)} MB</strong></div><div><span>Format</span><strong>JPEG</strong></div></div><p className="quality-note"><Check size={15} />{quality.note}</p></section> }

function AnnotationCanvas({ image, annotations, setAnnotations, selectedId, setSelectedId }) {
  const ref = useRef(null); const [draft, setDraft] = useState(null); const [action, setAction] = useState(null)
  const bounds = () => { const r = ref.current.getBoundingClientRect(); return { r, sx: image.width / r.width, sy: image.height / r.height } }
  const point = e => { const { r, sx, sy } = bounds(); return { x: Math.max(0, Math.min(image.width, (e.clientX - r.left) * sx)), y: Math.max(0, Math.min(image.height, (e.clientY - r.top) * sy)) } }
  const down = e => { if (e.target !== ref.current) return; const p = point(e); setDraft({ x: p.x, y: p.y, w: 0, h: 0 }); setSelectedId(null); ref.current.setPointerCapture?.(e.pointerId) }
  const move = e => { if (draft) { const p = point(e); setDraft(d => ({ x: Math.min(d.x, p.x), y: Math.min(d.y, p.y), w: Math.abs(p.x - d.x), h: Math.abs(p.y - d.y) })) } else if (action) { const p = point(e); setAnnotations(items => items.map(a => a.id !== action.id ? a : { ...a, x: Math.max(0, Math.min(image.width - a.w, p.x - action.dx)), y: Math.max(0, Math.min(image.height - a.h, p.y - action.dy)) })) } }
  const up = () => { if (draft?.w > 8 && draft?.h > 8) { const id = `A-${String(annotations.length + 1).padStart(2, '0')}`; setAnnotations(items => [...items, { ...draft, id, label: `Object ${items.length + 1}` }]); setSelectedId(id) } setDraft(null); setAction(null) }
  return <div className="annotation-stage" ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ backgroundImage: `url(${image.url})`, aspectRatio: `${image.width} / ${image.height}` }}>{annotations.map(a => { const style = { left: `${a.x / image.width * 100}%`, top: `${a.y / image.height * 100}%`, width: `${a.w / image.width * 100}%`, height: `${a.h / image.height * 100}%` }; return <div key={a.id} className={`annotation-box ${selectedId === a.id ? 'selected' : ''}`} style={style} onPointerDown={e => { e.stopPropagation(); const p = point(e); setSelectedId(a.id); setAction({ id: a.id, dx: p.x - a.x, dy: p.y - a.y }); ref.current.setPointerCapture?.(e.pointerId) }}><span>{a.label}</span>{selectedId === a.id && <><i className="handle tl" /><i className="handle tr" /><i className="handle bl" /><i className="handle br" /></>}</div> })}{draft && <div className="annotation-box selected draft" style={{ left: `${draft.x / image.width * 100}%`, top: `${draft.y / image.height * 100}%`, width: `${draft.w / image.width * 100}%`, height: `${draft.h / image.height * 100}%` }} />}</div>
}

function AnnotationPanel({ image }) { const [annotations, setAnnotations] = useState([]); const [selectedId, setSelectedId] = useState(null); const selected = annotations.find(a => a.id === selectedId); const update = (id, patch) => setAnnotations(items => items.map(a => a.id === id ? { ...a, ...patch } : a)); return <section className="annotation-card card"><div className="section-head"><div><span className="eyebrow">Workspace</span><h2>Annotate image</h2></div><span className="count-badge">{annotations.length} {annotations.length === 1 ? 'box' : 'boxes'}</span></div><div className="editor-layout"><div><div className="canvas-help"><Move size={15} />Drag on the image to draw a box. Drag a box to reposition it.</div><AnnotationCanvas image={image} annotations={annotations} setAnnotations={setAnnotations} selectedId={selectedId} setSelectedId={setSelectedId} /></div><aside className="annotation-sidebar"><div className="sidebar-title"><span>Annotations</span>{annotations.length > 0 && <button className="text-button" onClick={() => { if (window.confirm('Delete all annotations?')) { setAnnotations([]); setSelectedId(null) } }}>Clear all</button>}</div>{annotations.length === 0 ? <div className="empty-list"><ScanLine size={25} /><p>No annotations yet</p><span>Draw a rectangle over an object to begin.</span></div> : annotations.map(a => <div key={a.id} className={`annotation-row ${selectedId === a.id ? 'active' : ''}`} onClick={() => setSelectedId(a.id)}><div className="row-top"><strong>{a.id}</strong><button className="delete-button" onClick={e => { e.stopPropagation(); setAnnotations(items => items.filter(x => x.id !== a.id)); if (selectedId === a.id) setSelectedId(null) }}><Trash2 size={14} /></button></div><input value={a.label} aria-label={`Label for ${a.id}`} onChange={e => update(a.id, { label: e.target.value })} /><span>{Math.round(a.w)} × {Math.round(a.h)} px</span></div>)}</aside></div>{selected && <div className="selection-bar"><span>Selected <b>{selected.id}</b></span><label>Label <input value={selected.label} onChange={e => update(selected.id, { label: e.target.value })} /></label><button className="icon-button" onClick={() => setSelectedId(null)}><X size={16} /></button></div>}</section> }

function App() { const [image, setImage] = useState(null); const [tab, setTab] = useState('capture'); return <div className="app-shell"><header className="topbar"><div className="brand"><div className="brand-mark"><ScanLine size={20} /></div><div><strong>VisionCapture</strong><span>Inspection workspace</span></div></div><div className="topbar-right"><span className="status-dot" />Local session <span className="divider" /><span className="version">v1.0</span></div></header><main><div className="page-intro"><div><span className="eyebrow">Image capture & annotation</span><h1>Inspect with confidence.</h1><p>Capture a high-quality frame, then mark the objects that matter.</p></div><div className="stepper"><div className={tab === 'capture' ? 'current' : 'done'}><span>01</span>Capture</div><i /><div className={image ? 'current' : ''}><span>02</span>Annotate</div></div></div><div className="workspace-tabs"><button className={tab === 'capture' ? 'active' : ''} onClick={() => setTab('capture')}><Camera size={16} />Capture</button><button className={tab === 'annotate' ? 'active' : ''} disabled={!image} onClick={() => setTab('annotate')}><ScanLine size={16} />Annotate {image && <b>Ready</b>}</button></div>{tab === 'capture' ? <div className="capture-layout"><div><CameraPanel captured={image} onCapture={setImage} /></div><div className="side-stack"><QualityCard image={image} /><section className="card guidance"><span className="eyebrow">Workflow guide</span><h3>Make every frame count</h3><div className="guide-item"><span>1</span><p><b>Frame the subject</b>Keep the object centered inside the guide.</p></div><div className="guide-item"><span>2</span><p><b>Check diagnostics</b>Use resolution and file size as a quick quality signal.</p></div><div className="guide-item"><span>3</span><p><b>Annotate precisely</b>Draw tight boxes around the objects you need to track.</p></div></section></div></div> : image && <AnnotationPanel image={image} />}</main><footer><span>VisionCapture runs locally in your browser.</span><span>Camera access stays on this device.</span></footer></div> }

createRoot(document.getElementById('root')).render(<App />)
