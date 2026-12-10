import { useEffect, useRef } from "react"
import WaveField from "./WaveField"
import FiberAmbience from "./FiberAmbience"

const violet = "#9b4dff"

export default function Atmosphere({ paused, accent }) {
  const layer = useRef(null)
  const glow = useRef(null)
  const dot = useRef(null)
  const grid = useRef(null)

  useEffect(() => {
    const surface = layer.current
    let currentColor
    function setColor(hex) {
      if (hex === currentColor) return
      currentColor = hex
      const rgb = parseInt(hex.slice(1), 16)
      surface.style.setProperty("--accent-r", (rgb >> 16) & 255)
      surface.style.setProperty("--accent-g", (rgb >> 8) & 255)
      surface.style.setProperty("--accent-b", rgb & 255)
    }
    setColor(accent || violet)
    if (paused) return

    let frame = 0
    let x = -1000, y = -1000
    function paint() {
      frame = 0
      const position = `translate3d(${x}px, ${y}px, 0)`
      glow.current.style.transform = position
      dot.current.style.transform = position
      grid.current.style.transform = position
      grid.current.style.backgroundPosition = `${-(x % 46)}px ${-(y % 46)}px`
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    function follow(event) {
      x = event.clientX
      y = event.clientY
      setColor(event.target.closest?.("[data-accent]")?.dataset.accent || violet)
      schedule()
    }
    function reset() {
      x = y = -1000
      setColor(violet)
      schedule()
    }
    function onRelease(event) { if (event.pointerType !== "mouse") reset() }
    function onFocus(event) { setColor(event.target.closest?.("[data-accent]")?.dataset.accent || violet) }
    window.addEventListener("pointermove", follow, { passive: true })
    window.addEventListener("pointerup", onRelease, { passive: true })
    window.addEventListener("pointercancel", reset)
    document.addEventListener("mouseleave", reset)
    document.addEventListener("focusin", onFocus)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", follow)
      window.removeEventListener("pointerup", onRelease)
      window.removeEventListener("pointercancel", reset)
      document.removeEventListener("mouseleave", reset)
      document.removeEventListener("focusin", onFocus)
    }
  }, [paused, accent])

  return (
    <div ref={layer} className="original-atmosphere" data-paused={paused || undefined} aria-hidden="true">
      <div className="bg-vignette" />
      <WaveField />
      <FiberAmbience paused={paused} />
      <div ref={grid} className="bg-grid" />
      <div className="bg-noise" />
      <div ref={glow} className="cursor-glow" />
      <div ref={dot} className="cursor-dot" />
    </div>
  )
}
