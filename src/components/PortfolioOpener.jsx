import { useEffect, useRef, useState } from "react"
import { LedBadges } from "@/components/ui/led-badges"
import OpeningReel from "./OpeningReel"
import PortfolioText from "./PortfolioText"
import "../styles/portfolio-opener.css"

const prologueDuration = 4000
const name = "Melih Şentürk"
const badgeMessages = ["MELİH", "ŞENTÜRK", "ART", "DIRECTOR", "AI", "CREATIVE", "HELLO"]

export default function PortfolioOpener({ onEnter, textMotion }) {
  const screen = useRef(null)
  const exit = useRef(null)
  const [badgesReady, setBadgesReady] = useState(false)
  const [prologueFinished, setPrologueFinished] = useState(false)
  const showPrologue = textMotion && !prologueFinished && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

  useEffect(() => {
    if (!showPrologue || !badgesReady) return
    const timer = window.setTimeout(() => setPrologueFinished(true), prologueDuration)
    return () => window.clearTimeout(timer)
  }, [showPrologue, badgesReady])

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

  return (
    <main className="portfolio-opener" ref={screen} aria-labelledby="opener-title">
      <header className="opener-identity">
        <h1 id="opener-title"><PortfolioText text={name} /></h1>
        <p lang="en">Art Director &amp; AI Creative</p>
      </header>
      <div className="opener-strip"><OpeningReel /></div>
      {showPrologue && (
        <div className="opener-prologue" aria-hidden="true" data-ready={badgesReady || undefined}
          style={{ animationDuration: `${prologueDuration}ms` }} onClick={enter}>
          <LedBadges messages={badgeMessages} className="opener-led-pile"
            onReady={() => setBadgesReady(true)} onUnavailable={() => setPrologueFinished(true)} />
        </div>
      )}
      <button type="button" className="opener-enter" aria-label="Portfolyoya gir" onClick={enter} />
    </main>
  )
}
