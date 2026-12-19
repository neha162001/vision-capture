import { Check, Info } from 'lucide-react'
import { assessImageQuality } from '../constants/quality'

export default function QualityCard({ image }) {
  const quality = assessImageQuality(image)

  if (!image) return <section className="card quality-card empty-card"><Info size={19} /><div><h3>Image quality</h3><p>Capture an image to see resolution and file diagnostics.</p></div></section>

  return <section className="card quality-card"><div className="section-head"><div><span className="eyebrow">Diagnostics</span><h2>Image quality</h2></div><span className={`quality-badge ${quality.tone}`}>{quality.label}</span></div><div className="metric-grid"><div><span>Resolution</span><strong>{image.width} × {image.height}</strong></div><div><span>File size</span><strong>{(image.size / 1024 / 1024).toFixed(2)} MB</strong></div><div><span>Format</span><strong>JPEG</strong></div></div><p className="quality-note"><Check size={15} />{quality.note}</p></section>
}
