import { useEffect, useRef, useState } from 'react'

export function useCamera(videoRef) {
  const streamRef = useRef(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [torchSupported, setTorchSupported] = useState(false)
  const [torchOn, setTorchOn] = useState(false)
  const [settings, setSettings] = useState(null)

  const stop = () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    setTorchOn(false)
    setTorchSupported(false)
  }

  const start = async () => {
    stop()
    setError('')
    setStatus('loading')

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error')
      setError('Camera access is not supported in this browser. Use a current Chrome, Edge or Safari release.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      const track = stream.getVideoTracks()[0]
      setSettings(track.getSettings())
      setTorchSupported(Boolean(track.getCapabilities?.().torch))
      setStatus('ready')
    } catch (err) {
      const messages = {
        NotAllowedError: 'Camera permission was denied. Allow camera access and try again.',
        NotFoundError: 'No camera was found on this device.'
      }
      setStatus('error')
      setError(messages[err?.name] || 'Camera could not be started. It may be in use by another app.')
    }
  }

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0]
    if (!track || !torchSupported) return

    try {
      const next = !torchOn
      await track.applyConstraints({ advanced: [{ torch: next }] })
      setTorchOn(next)
    } catch {
      setError('This camera could not enable its flashlight.')
      setTorchOn(false)
    }
  }

  useEffect(() => () => stop(), [])

  return { start, stop, toggleTorch, status, error, torchSupported, torchOn, settings }
}
