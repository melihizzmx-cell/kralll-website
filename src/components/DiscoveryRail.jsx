import { useEffect, useId, useRef, useState } from "react"
import PortfolioText from "./PortfolioText"
import { ultrandGallery } from "../data/behanceUltrand"
import { dailySignalContent } from "../data/dailySignal"
import { monolitReels } from "../data/monolit"
import { sections } from "../data/sections"
import { generateDailySignal, getLocalDateKey } from "../lib/dailySignal"
import "../styles/discovery-rail.css"

const featuredReel = monolitReels.find(reel => reel.id === "DVbPWBmgpHr")
const reference = sections.referanslar.quotes[0]
const previews = {
  isler: {
    image: "/previews/rail-ultrand.webp", title: ultrandGallery.title, caption: "T08 · Lansman kampanyası",
  },
  "ai-arsiv": {
    image: `/monolit/${featuredReel.id}.webp`, title: featuredReel.title, lang: "en",
    caption: `Monolit · ${featuredReel.date.slice(0, 4)}`,
  },
  referanslar: { title: `“${reference.text}”`, caption: reference.meta },
  iletisim: { title: sections.iletisim.email, caption: "Melih Şentürk" },
}

function previewFor(id) {
  if (id !== "notlar") return previews[id]
  const signal = generateDailySignal(getLocalDateKey(), dailySignalContent)
  return { title: signal.rareEvent?.label ?? signal.word, caption: `Daily Signal №${signal.signalNumber}`, lang: "en" }
}

export default function DiscoveryRail({ sections: links, paused, onSelect }) {
  const [active, setActive] = useState(null)
  const timer = useRef()
  const nav = useRef(null)
  const card = useRef(null)
  const previewId = useId()
  const id = !paused && active?.id
  const preview = id && previewFor(id)

  function dismiss() {
    clearTimeout(timer.current)
    setActive(null)
  }

  useEffect(() => {
    if (paused) dismiss()
    return () => clearTimeout(timer.current)
  }, [paused])

  useEffect(() => {
    if (!id) return
    function onKey(event) {
      if (event.key === "Escape") dismiss()
    }
    function onMove(event) {
      if (!card.current || !nav.current || nav.current.contains(event.target)) return
      const bounds = card.current.getBoundingClientRect()
      // Crossing the narrow gap to read the card keeps it open. The card
      // itself passes clicks and drag gestures through to the stage.
      const inside = event.clientX >= nav.current.getBoundingClientRect().right - 1
        && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom
      if (!inside) dismiss()
    }
    const layout = window.matchMedia("(min-width: 900px) and (min-height: 510px)")
    layout.addEventListener("change", dismiss)
    window.addEventListener("keydown", onKey)
    window.addEventListener("blur", dismiss)
    if (active.mode === "pointer") window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      layout.removeEventListener("change", dismiss)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("blur", dismiss)
      window.removeEventListener("pointermove", onMove)
    }
  }, [id, active?.mode])

  function hover(event, next) {
    if (paused || event.buttons || event.pointerType === "touch") return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setActive({ id: next, mode: "pointer" }), 180)
  }

  return (
    <nav ref={nav} className="discovery-rail" aria-label="Portfolyo bölümleri">
      {links.map(({ id: target, label, accentColor }) => (
        <button key={target} type="button" data-accent={accentColor} style={{ "--area-accent": accentColor }}
          aria-describedby={id === target ? previewId : undefined}
          onPointerEnter={event => hover(event, target)}
          onPointerLeave={() => clearTimeout(timer.current)}
          onFocus={event => {
            if (!paused && event.currentTarget.matches(":focus-visible")) {
              clearTimeout(timer.current)
              setActive({ id: target, mode: "focus" })
            }
          }}
          onBlur={dismiss}
          onClick={() => { dismiss(); onSelect(target) }}>
          <PortfolioText text={label} />
        </button>
      ))}
      {preview && (
        <div key={id} ref={card} id={previewId} role="tooltip" data-section={id} className="rail-preview"
          style={{ "--rail-accent": links.find(link => link.id === id).accentColor }}>
          {preview.image && <img src={preview.image} alt="" width="512" height="260" decoding="async" />}
          <div className="rail-preview-copy">
            <p lang={preview.lang}><PortfolioText text={preview.title} /></p>
            <small><PortfolioText text={preview.caption} /></small>
          </div>
        </div>
      )}
    </nav>
  )
}
