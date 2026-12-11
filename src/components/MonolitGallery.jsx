import PortfolioText from "./PortfolioText"
import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react"
import { monolitReels, reelRoute } from "../data/monolit"
import { notifyAudibleMediaStart, notifyAudibleMediaStop } from "../lib/audibleMedia"
import "../styles/monolit.css"

const DiscCascadeCarousel = lazy(() => import("./ui/disc-cascade-carousel"))
const discs = monolitReels.map(reel => ({
  title: reel.title,
  src: reel.discCover ?? `/monolit/${reel.id}.webp`,
  alt: "",
  label: "",
  fine: "",
}))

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
    <article className="monolit-player" style={{ "--reel-ratio": reel.width / reel.height }}>
      <button className="monolit-back" type="button" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" /> Seçkiye dön
      </button>
      <header className="section-heading">
        <h2 ref={headingRef} tabIndex={-1} id="section-title"><PortfolioText text={reel.title} /></h2>
      </header>
      <video ref={videoRef} aria-label={reel.title} width={reel.width} height={reel.height}
        src={`/monolit/${reel.id}.mp4`} poster={`/monolit/${reel.id}.webp`}
        controls playsInline preload="metadata" onError={() => setFailed(true)} />
      {failed && <p role="status" className="monolit-error">Video burada oynatılamadı.</p>}
      {(reel.date || reel.sourceUrl) && (
        <footer className="monolit-source">
          {reel.date && <time dateTime={reel.date}>{dateFormat.format(new Date(reel.date))}</time>}
          {reel.sourceUrl && (
            <a href={reel.sourceUrl} target="_blank" rel="noopener noreferrer">
              Instagram’da izle <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </footer>
      )}
    </article>
  )
}

export default function MonolitGallery({ selected, onSelect, onBack, scrollRef }) {
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, monolitReels.indexOf(selected)))
  const origin = useRef(null)
  const headingRef = useRef(null)
  const catalogue = useRef(null)
  const watch = useRef(null)
  const current = monolitReels[activeIndex]

  useLayoutEffect(() => {
    if (selected) {
      setActiveIndex(monolitReels.indexOf(selected))
      origin.current ??= { top: 0, fromDisc: false }
      if (scrollRef.current) scrollRef.current.scrollTop = 0
      headingRef.current.focus({ preventScroll: true })
    } else if (origin.current) {
      scrollRef.current.scrollTop = origin.current.top
      const trigger = origin.current.fromDisc
        ? catalogue.current.querySelector(".dcc-slide[data-active]")
        : watch.current
      const focusTarget = trigger ?? watch.current
      focusTarget?.focus({ preventScroll: true })
      origin.current = null
    }
  }, [selected, scrollRef])

  function openReel(index, fromDisc) {
    origin.current = { top: scrollRef.current.scrollTop, fromDisc }
    setActiveIndex(index)
    onSelect(monolitReels[index])
  }

  if (selected) {
    return <ReelPlayer key={selected.id} reel={selected} headingRef={headingRef} onBack={onBack} />
  }

  return (
    <div ref={catalogue} className="monolit-catalogue">
      <header className="section-heading">
        <p className="section-kicker">AI Lab</p>
        <h2 id="section-title" tabIndex={-1}><PortfolioText text="Film Seçkisi" /></h2>
      </header>
      <div className="monolit-disc-view">
        <Suspense fallback={<div className="monolit-deck-loading" role="status">Diskler yükleniyor…</div>}>
          <DiscCascadeCarousel
            items={discs} defaultIndex={activeIndex} onIndexChange={setActiveIndex}
            onActivate={index => openReel(index, true)}
            className="monolit-deck" ariaLabel="AI Lab film diskleri"
            height="var(--monolit-deck-height, 340px)" discSize="var(--monolit-disc-size, 220px)"
            background="transparent" color="inherit" sans="var(--ms-font)" serif="var(--ms-display)" display="var(--ms-display)"
            loop spin={0} autoplay={0} details={false} reviews={false}
            frame={false} indexLabel="" hint=""
          />
        </Suspense>
        <div className="monolit-selection">
          <h3><PortfolioText text={current.title} /></h3>
          <a ref={watch} className="monolit-watch" href={reelRoute(current)}
            aria-label={`${current.title} videosunu izle`} onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              openReel(activeIndex, false)
            }}>
            <Play size={14} aria-hidden="true" /> İzle
          </a>
        </div>
      </div>
    </div>
  )
}
