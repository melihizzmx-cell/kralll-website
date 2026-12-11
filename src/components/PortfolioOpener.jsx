import { useEffect, useRef, useState } from "react"
import { LedBadges } from "@/components/ui/led-badges"
import "../styles/portfolio-opener.css"

const badgeMessages = ["MELİH", "ŞENTÜRK", "ART", "DIRECTOR", "AI", "CREATIVE", "HELLO"]

export default function PortfolioOpener({ onEnter, textMotion }) {
  const screen = useRef(null)
  const exit = useRef(null)
  const [unavailable, setUnavailable] = useState(false)
  const animate = textMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

  useEffect(() => () => exit.current?.cancel(), [])

  function enter() {
    if (exit.current) return
    if (!animate || !screen.current.animate) {
      onEnter()
      return
    }
    exit.current = screen.current.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 280, easing: "ease-in", fill: "forwards",
    })
    exit.current.onfinish = onEnter
  }

  return (
    <main className="portfolio-opener" ref={screen} aria-label="Melih Şentürk portfolyosu">
      <div className="opener-prologue" aria-hidden="true" onClick={enter}>
        {unavailable ? <span className="opener-name">Melih Şentürk</span> : (
          <LedBadges key={animate ? "moving" : "still"} messages={badgeMessages} font="5x7" className="opener-led-pile"
            speed={animate ? 1 : 0} interactive={animate} onUnavailable={() => setUnavailable(true)} />
        )}
      </div>
      <button className="opener-enter" type="button" onClick={enter}>Portfolyoya gir</button>
    </main>
  )
}
