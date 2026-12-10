import PortfolioText from "./PortfolioText"
import { useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react"
import { monolitReels } from "../data/monolit"
import { notifyAudibleMediaStart, notifyAudibleMediaStop } from "../lib/ambientAudio"
import "../styles/monolit.css"

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul",
})

function ReelPlayer({ reel, onBack, headingRef }) {
  const videoRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useLayoutEffect(() => {
    const video = videoRef.current
    let audible = false
    function syncSound() {
      const next = !video.paused && !video.ended && !video.error && !video.muted && video.volume > 0
      if (next === audible) return
      audible = next
      if (audible) notifyAudibleMediaStart()
      else notifyAudibleMediaStop()
    }
    const events = ["play", "pause", "ended", "error", "volumechange"]
    events.forEach(name => video.addEventListener(name, syncSound))
    video.play().catch(() => {})
    return () => {
      events.forEach(name => video.removeEventListener(name, syncSound))
      video.pause()
      if (audible) notifyAudibleMediaStop()
    }
  }, [])

  return (
    <article className="monolit-player">
      <button className="monolit-back" type="button" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> <PortfolioText text="Monolit’e dön" />
      </button>
      <header className="section-heading">
        <h2 ref={headingRef} tabIndex={-1} id="section-title"><PortfolioText text={reel.title} /></h2>
      </header>
      <video ref={videoRef} aria-label={reel.title} width={reel.width} height={reel.height}
        src={`/monolit/${reel.id}.mp4`} poster={`/monolit/${reel.id}.webp`}
        controls playsInline preload="metadata" onError={() => setFailed(true)} />
      {failed && <p role="status" className="monolit-error"><PortfolioText text="Video burada oynatılamadı." /></p>}
      <footer className="monolit-source">
        <time dateTime={reel.date}><PortfolioText text={dateFormat.format(new Date(reel.date))} /></time>
        <a href={reel.sourceUrl} target="_blank" rel="noopener noreferrer">
          <PortfolioText text="Instagram’da izle" /> <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </footer>
    </article>
  )
}

export default function MonolitGallery({ archive, selected, onSelect, scrollRef }) {
  const origin = useRef(null)
  const headingRef = useRef(null)

  useLayoutEffect(() => {
    if (selected) {
      scrollRef.current.scrollTop = 0
      headingRef.current.focus({ preventScroll: true })
    } else if (origin.current) {
      scrollRef.current.scrollTop = origin.current.top
      origin.current.button.focus({ preventScroll: true })
      origin.current = null
    }
  }, [selected, scrollRef])

  function openReel(reel, button) {
    origin.current = { top: scrollRef.current.scrollTop, button }
    onSelect(reel)
  }

  return (
    <>
      <div hidden={Boolean(selected)}>
        <header className="section-heading">
          <p className="section-kicker"><PortfolioText text="AI Lab" /></p>
          <h2 id={selected ? undefined : "section-title"} tabIndex={-1}><PortfolioText text="Monolit" /></h2>
        </header>
        <ul className="monolit-grid" aria-label="Monolit videoları">
          {monolitReels.map(reel => (
            <li key={reel.id}>
              <button type="button" className="monolit-card" aria-label={`${reel.title} videosunu aç`}
                onClick={event => openReel(reel, event.currentTarget)}>
                <span className="monolit-cover">
                  <img src={`/monolit/${reel.id}.webp`} alt="" width={reel.width} height={reel.height}
                    loading="lazy" decoding="async" />
                  <span className="monolit-play" aria-hidden="true"><Play size={14} /></span>
                </span>
                <span className="monolit-caption"><PortfolioText text={reel.title} /></span>
              </button>
            </li>
          ))}
        </ul>
        <section className="section-block">
          <h3 className="section-label"><PortfolioText text={archive.title} /></h3>
          <ul className="section-index">
            {archive.list.map(({ title, meta }) => (
              <li key={title}>
                <span><PortfolioText text={title} /></span>
                <span><PortfolioText text={meta} /></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {selected && <ReelPlayer key={selected.id} reel={selected} headingRef={headingRef} onBack={() => onSelect(null)} />}
    </>
  )
}
