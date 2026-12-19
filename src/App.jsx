import { useState } from 'react'
import { Camera, ScanLine } from 'lucide-react'
import CameraPanel from './components/CameraPanel'
import QualityCard from './components/QualityCard'
import AnnotationPanel from './components/AnnotationPanel'

export default function App() {
  const [image, setImage] = useState(null)
  const [tab, setTab] = useState('capture')

  return <div className="app-shell"><header className="topbar"><div className="brand"><div className="brand-mark"><ScanLine size={20} /></div><div><strong>VisionCapture</strong><span>Inspection workspace</span></div></div><div className="topbar-right"><span className="status-dot" />Local session <span className="divider" /><span className="version">v1.0</span></div></header><main><div className="page-intro"><div><span className="eyebrow">Image capture & annotation</span><h1>Inspect with confidence.</h1><p>Capture a high-quality frame, then mark the objects that matter.</p></div><div className="stepper"><div className={tab === 'capture' ? 'current' : 'done'}><span>01</span>Capture</div><i /><div className={image ? 'current' : ''}><span>02</span>Annotate</div></div></div><div className="workspace-tabs"><button className={tab === 'capture' ? 'active' : ''} onClick={() => setTab('capture')}><Camera size={16} />Capture</button><button className={tab === 'annotate' ? 'active' : ''} disabled={!image} onClick={() => setTab('annotate')}><ScanLine size={16} />Annotate {image && <b>Ready</b>}</button></div>{tab === 'capture' ? <div className="capture-layout"><div><CameraPanel captured={image} onCapture={setImage} /></div><div className="side-stack"><QualityCard image={image} /><section className="card guidance"><span className="eyebrow">Workflow guide</span><h3>Make every frame count</h3><div className="guide-item"><span>1</span><p><b>Frame the subject</b>Keep the object centered inside the guide.</p></div><div className="guide-item"><span>2</span><p><b>Check diagnostics</b>Use resolution and file size as a quick quality signal.</p></div><div className="guide-item"><span>3</span><p><b>Annotate precisely</b>Draw tight boxes around the objects you need to track.</p></div></section></div></div> : image && <AnnotationPanel image={image} />}</main><footer><span>VisionCapture runs locally in your browser.</span><span>Camera access stays on this device.</span></footer></div>
}
