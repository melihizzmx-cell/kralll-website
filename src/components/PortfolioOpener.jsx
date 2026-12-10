import { useEffect, useRef } from "react"
import { MoveHorizontal } from "lucide-react"
import OpeningReel from "./OpeningReel"
import PortfolioText from "./PortfolioText"
import "../styles/portfolio-opener.css"

export default function PortfolioOpener({ onEnter }) {
  const screen = useRef(null)
  const gesture = useRef(null)
  const exit = useRef(null)

  useEffect(() => () => exit.current?.cancel(), [])

  function enter() {
    if (exit.current) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !screen.current.animate) {
      onEnter()
      return
    }
    exit.current = screen.current.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 280, easing: "ease-in", fill: "forwards",
    })
    exit.current.onfinish = onEnter
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0 || exit.current) return
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.target.setPointerCapture(event.pointerId)
  }

  function drag(event) {
    const start = gesture.current
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    screen.current.style.setProperty("--opener-pull", `${Math.max(-32, Math.min(32, dx / 3))}px`)
  }

  function endDrag(event) {
    const start = gesture.current
    if (start?.id !== event.pointerId) return
    gesture.current = null
    screen.current.style.removeProperty("--opener-pull")
    if (event.type === "pointerup" && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 36) enter()
  }

  return (
    <main className="portfolio-opener" ref={screen} aria-labelledby="opener-title"
      onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag}
      onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <header className="opener-identity">
        <h1 id="opener-title"><PortfolioText text="Melih Şentürk" /></h1>
        <p lang="en">Art Director &amp; AI Creative</p>
      </header>
      <div className="opener-strip"><OpeningReel /></div>
      <button type="button" className="opener-enter" onClick={enter} aria-description="Portfolyoya gir">
        <MoveHorizontal size={18} strokeWidth={1.4} aria-hidden="true" />
        Tut ve sürükle
      </button>
    </main>
  )
}
