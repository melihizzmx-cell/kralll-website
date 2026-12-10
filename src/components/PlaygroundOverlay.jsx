import PortfolioText from "./PortfolioText"
import { useEffect, useRef } from "react"
import { X } from "lucide-react"
import { notifyAudibleMediaStart, notifyAudibleMediaStop } from "../lib/ambientAudio"
import { playgroundItems } from "../data/playground"
import EdgeGlow from "./EdgeGlow"

export default function PlaygroundOverlay({ open, onClose, openingStyle, accentColor }) {
  const dialogRef = useRef(null)
  const videoRef = useRef(null)
  const item = playgroundItems[0]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open) {
      if (dialog.open) dialog.close()
      return
    }
    dialog.showModal()
    const video = videoRef.current
    let audible = false
    function syncSound() {
      const isAudible = !video.paused && !video.ended && !video.muted && video.volume > 0
      if (audible === isAudible) return
      audible = isAudible
      if (audible) notifyAudibleMediaStart()
      else notifyAudibleMediaStop()
    }
    const events = ["playing", "pause", "ended", "volumechange"]
    events.forEach((name) => video.addEventListener(name, syncSound))
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.play().catch(() => {})
    return () => {
      events.forEach((name) => video.removeEventListener(name, syncSound))
      video.pause()
      if (audible) notifyAudibleMediaStop()
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="film-dialog"
      style={{ ...openingStyle, "--film-accent": accentColor }}
      aria-labelledby="film-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose() }}
    >
      <div className="film-shell">
        <header className="film-header">
          <div>
            <p><PortfolioText text="Deneyler" /></p>
            <h2 id="film-dialog-title"><PortfolioText text={item.title} /></h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Kapat"><X size={20} /></button>
        </header>
        <video ref={videoRef} src={open ? item.media : undefined} poster={open ? item.poster : undefined}
          aria-label="Little Melih kısa filmi" playsInline controls preload="none" />
        <EdgeGlow active={open} radius="var(--film-radius)" accentColor="var(--film-accent)" />
      </div>
    </dialog>
  )
}
