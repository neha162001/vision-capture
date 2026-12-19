import { useEffect, useRef } from 'react'
import { AlertTriangle, Camera, Flashlight, ImagePlus, RotateCcw } from 'lucide-react'
import { useCamera } from '../hooks/useCamera'

export default function CameraPanel({ onCapture, captured }) {
  const videoRef = useRef(null)
  const camera = useCamera(videoRef)

  const capture = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(blob => {
      if (!blob) return
      onCapture({ blob, width: canvas.width, height: canvas.height, size: blob.size, url: URL.createObjectURL(blob) })
      camera.stop()
    }, 'image/jpeg', 0.92)
  }

  const upload = event => {
    const file = event.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => onCapture({ blob: file, width: image.naturalWidth, height: image.naturalHeight, size: file.size, url })
    image.src = url
  }

  useEffect(() => {
    if (!captured && camera.status === 'idle') camera.start()
  }, [captured])

  return <section className="capture-card card"><div className="section-head"><div><span className="eyebrow">Capture station</span><h2>Camera preview</h2></div><span className={`live-pill ${camera.status === 'ready' ? 'active' : ''}`}><i />{camera.status === 'ready' ? 'Live' : camera.status === 'loading' ? 'Starting' : 'Offline'}</span></div><div className="preview-wrap">{captured ? <img className="preview-media" src={captured.url} alt="Captured inspection" /> : <><video className="preview-media" ref={videoRef} playsInline muted /><div className="crosshair"><span /><span /></div>{camera.status === 'loading' && <div className="preview-message">Starting camera…</div>}{camera.status === 'idle' && <div className="preview-message">Camera is ready to start</div>}</>}</div>{camera.error && <div className="notice error"><AlertTriangle size={16} />{camera.error}</div>}<div className="camera-actions">{captured ? <button className="button secondary" onClick={() => { URL.revokeObjectURL(captured.url); onCapture(null); camera.start() }}><RotateCcw size={17} />Retake</button> : <button className="button primary" disabled={camera.status !== 'ready'} onClick={capture}><Camera size={17} />Capture image</button>}{!captured && <label className="button ghost upload-button"><ImagePlus size={16} />Upload image<input type="file" accept="image/*" onChange={upload} /></label>}{!captured && camera.torchSupported && <button className={`icon-button ${camera.torchOn ? 'selected' : ''}`} title="Toggle flashlight" onClick={camera.toggleTorch}><Flashlight size={18} /></button>}{!captured && camera.status === 'error' && <button className="button ghost" onClick={camera.start}>Try again</button>}</div><div className="camera-meta"><span><span className="meta-label">Mode</span>Rear camera preferred</span><span><span className="meta-label">Input</span>{camera.settings ? `${camera.settings.width} × ${camera.settings.height}` : 'Awaiting device'}</span><span><span className="meta-label">Torch</span>{camera.torchSupported ? 'Available' : 'Auto-detected'}</span></div></section>
}
