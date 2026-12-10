import { lazy, Suspense, useEffect, useRef, useState } from "react"
import "../styles/drag-light.css"

const violet = "#9b4dff"
const Aurora = lazy(() => import("./ui/animated-shader-background")
  .catch(() => ({ default: () => null })))
const CursorCharacter = lazy(() => import("./ui/shader-svg")
  .then(module => ({ default: module.MeshGradientSVG }))
  .catch(() => ({ default: () => null })))

export default function Atmosphere({ paused, accent, light }) {
  const layer = useRef(null)
  const glow = useRef(null)
  const cursor = useRef(null)
  const [mouseActive, setMouseActive] = useState(false)
  const grid = useRef(null)
  const dragLight = useRef(null)

  useEffect(() => {
    const surface = layer.current
    let currentColor
    function setColor(hex = violet) {
      if (hex === currentColor) return
      currentColor = hex
      const rgb = parseInt(hex.slice(1), 16)
      surface.style.setProperty("--accent-r", (rgb >> 16) & 255)
      surface.style.setProperty("--accent-g", (rgb >> 8) & 255)
      surface.style.setProperty("--accent-b", rgb & 255)
    }
    setColor(accent || violet)
    if (paused) return
    light.current.setAccent = setColor

    let frame = 0
    let releaseTimer = 0
    let point = null
    let dragStart = null
    let tracking = false
    const mouseMode = window.matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)")
    function trackMouse(active) {
      if (active === tracking) return
      tracking = active
      setMouseActive(active)
    }
    function paint() {
      frame = 0
      const dragging = Boolean(point && dragStart?.stage.hasAttribute("data-dragging"))
      if (point) {
        const { x, y } = point
        const position = `translate3d(${x}px, ${y}px, 0)`
        glow.current.style.transform = position
        if (tracking) cursor.current.style.transform = position
        grid.current.style.transform = position
        grid.current.style.backgroundPosition = `${-(x % 46)}px ${-(y % 46)}px`
        if (dragging) {
          const angle = Math.atan2(y - dragStart.y, x - dragStart.x)
          dragLight.current.style.transform = `${position} rotate(${angle}rad)`
        }
      }
      cursor.current.toggleAttribute("data-tracking", Boolean(tracking && point))
      surface.toggleAttribute("data-drag-lit", dragging)
      surface.toggleAttribute("data-lit", Boolean(point))
      light.current.point = point
      light.current.onChange?.()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    function follow(event) {
      if (!event.isPrimary) return
      clearTimeout(releaseTimer)
      trackMouse(event.pointerType === "mouse" && mouseMode.matches)
      point = { x: event.clientX, y: event.clientY, touch: event.pointerType === "touch" }
      if (event.type === "pointerdown" && event.button === 0) {
        const stage = event.target.closest?.(".discovery-sky")
        dragStart = stage ? { stage, x: point.x, y: point.y } : null
      }
      schedule()
    }
    function reset() {
      clearTimeout(releaseTimer)
      trackMouse(false)
      cursor.current?.removeAttribute("data-tracking")
      dragStart = null
      point = null
      schedule()
    }
    function onRelease(event) {
      if (!event.isPrimary) return
      if (dragStart) {
        dragStart = null
        schedule()
      }
      if (event.pointerType === "touch") {
        clearTimeout(releaseTimer)
        releaseTimer = setTimeout(reset, 520)
      }
    }
    function onFocus(event) { setColor(event.target.closest?.("[data-accent]")?.dataset.accent) }
    window.addEventListener("pointermove", follow, { passive: true })
    window.addEventListener("pointerdown", follow, { passive: true })
    window.addEventListener("pointerup", onRelease, { passive: true })
    window.addEventListener("pointercancel", reset)
    window.addEventListener("blur", reset)
    window.addEventListener("keydown", reset)
    mouseMode.addEventListener("change", reset)
    document.addEventListener("mouseleave", reset)
    document.addEventListener("visibilitychange", reset)
    document.addEventListener("focusin", onFocus)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(releaseTimer)
      light.current.setAccent = null
      light.current.point = null
      light.current.onChange?.()
      surface.removeAttribute("data-lit")
      surface.removeAttribute("data-drag-lit")
      cursor.current?.removeAttribute("data-tracking")
      trackMouse(false)
      window.removeEventListener("pointermove", follow)
      window.removeEventListener("pointerdown", follow)
      window.removeEventListener("pointerup", onRelease)
      window.removeEventListener("pointercancel", reset)
      window.removeEventListener("blur", reset)
      window.removeEventListener("keydown", reset)
      mouseMode.removeEventListener("change", reset)
      document.removeEventListener("mouseleave", reset)
      document.removeEventListener("visibilitychange", reset)
      document.removeEventListener("focusin", onFocus)
    }
  }, [paused, accent, light])

  return (
    <>
      <div ref={layer} className="original-atmosphere" data-paused={paused || undefined} aria-hidden="true">
        <div className="aurora-surface">
          <Suspense fallback={null}><Aurora paused={paused} /></Suspense>
        </div>
        <div className="bg-vignette" />
        <div ref={grid} className="bg-grid" />
        <div className="bg-noise" />
        <div ref={glow} className="cursor-glow" />
        <div ref={dragLight} className="discovery-drag-light" />
      </div>
      <div ref={cursor} className="discovery-cursor" aria-hidden="true">
        {mouseActive && !paused && <Suspense fallback={null}><CursorCharacter cursor /></Suspense>}
      </div>
    </>
  )
}
