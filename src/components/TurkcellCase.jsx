import { useId, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, GalleryHorizontalEnd } from "lucide-react"
import { prefersReducedMotion } from "../lib/caseTransition"
import CaseChapterNav from "./CaseChapterNav"
import CasePresentation, { useSlides } from "./CasePresentation"
import { AnimatedText } from "./ui/animated-text"
import "../styles/turkcell-case.css"

const chapters = [
  { id: "opening", label: "Giriş" },
  { id: "visuals", label: "Afişler" },
  { id: "screens", label: "Ekranlar" },
  { id: "stage", label: "Sahne" },
]

// Windows on the original 1400 × 10486 Behance board, in source pixels.
const cover = { box: [0, 0, 1400, 1563], alt: "Turkcell GNÇYTNK 2025 — Artık ben de Turkcell’liyim" }
const posters = [
  { box: [27, 1661, 654, 908], alt: "Hoş geldin GNÇYTNK 2025" },
  { box: [713, 1665, 649, 900], alt: "Zaman senin zamanın" },
  { box: [26, 2581, 657, 912], alt: "Gençsin, yeteneklisin!" },
  { box: [710, 2578, 661, 916], alt: "Artık ben de Turkcell’liyim — illüstrasyonlu afiş" },
]
const screens = [
  { box: [102, 3746, 593, 333], alt: "Artık ben de Turkcell’liyim" },
  { box: [705, 3746, 594, 333], alt: "Turkcell’de hayat" },
  { box: [99, 4098, 598, 334], alt: "T.Life uygulamamız" },
  { box: [707, 4098, 593, 333], alt: "CEO ile ilham veren buluşma" },
  { box: [99, 4445, 598, 330], alt: "Hoş geldin GNÇYTNK 2025" },
  { box: [707, 4446, 588, 330], alt: "Kahve molası" },
  { box: [95, 4793, 605, 338], alt: "Kahoot yarışması" },
  { box: [710, 4796, 594, 333], alt: "T.Life özellikleri" },
]
const stage = { box: [0, 5929, 1400, 580], alt: "GNÇYTNK sahnesi ve karşılama bankosu" }
const backdrop = { box: [0, 8760, 1400, 1460], alt: "GNÇYTNK ve T.Life logolu fotoğraf fonu" }
const passes = [
  { box: [16, 6562, 340, 798], alt: "Mor yaka kartı" },
  { box: [358, 6562, 340, 798], alt: "Sarı yaka kartı" },
]
const slides = [cover, ...posters, ...screens, stage, backdrop, ...passes]

function Artwork({ art }) {
  const [, , width, height] = art.box
  return (
    <svg className="gnc-art" viewBox={art.box.join(" ")} preserveAspectRatio="xMidYMid slice"
      style={{ "--art-ratio": width / height }} role="img" aria-label={art.alt}>
      <use href="#gnc-board" />
    </svg>
  )
}

// Both lanyards have the same outline. Keep the original fabric and metal clip.
const badgePath = `M147 1H232L231 150Q254 177 212 219L207 226L216 308H313
  Q330 308 330 326V752Q330 770 312 770H58Q40 770 40 752V326Q40 308 58 308H150
  L158 278H145C133 278 132 256 145 256L165 255L173 225Q127 193 147 150Z
  M148 161Q142 187 168 204L181 202Q181 188 202 195L202 203L211 205Q234 193 232 166Z
  M166 308Q178 255 204 278L207 308Z`

function Badge({ item, onOpen }) {
  const clip = useId()
  const grab = useRef(null)
  const dragged = useRef(false)
  const gold = item === passes[1]

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return
    dragged.current = false
    if (prefersReducedMotion()) return
    const node = event.currentTarget
    node.getAnimations().forEach(animation => animation.cancel())
    node.setPointerCapture(event.pointerId)
    grab.current = { x: event.clientX, length: node.offsetHeight, angle: 0 }
  }

  function swing(event) {
    const hold = grab.current
    if (!hold || !event.isPrimary) return
    const dx = hold.x - event.clientX
    if (Math.abs(dx) > 5) dragged.current = true
    hold.angle = Math.max(-19, Math.min(19, dx * 75 / hold.length))
    event.currentTarget.style.transform = "rotate(" + hold.angle + "deg)"
  }

  function release(event) {
    if (!grab.current) return
    const { angle } = grab.current
    grab.current = null
    const node = event.currentTarget
    node.style.transform = ""
    if (angle) node.animate([1, -.42, .16, -.06, 0].map(factor => ({
      transform: "rotate(" + angle * factor + "deg)", easing: "ease-in-out",
    })), { duration: 960 })
  }

  return (
    <button type="button" className="gnc-pass" aria-label={item.alt + " detayını aç"} aria-haspopup="dialog"
      onPointerDown={start} onPointerMove={swing} onLostPointerCapture={release}
      onClick={event => { if (!event.detail || !dragged.current) onOpen(item) }}>
      <svg viewBox="38 1 294 770" aria-hidden="true">
        <defs><clipPath id={clip}><path clipRule="evenodd" d={badgePath} /></clipPath></defs>
        <g clipPath={"url(#" + clip + ")"}>
          <use href="#gnc-board" x={gold ? -341.5 : 0} y={gold ? -6574.5 : -6560} />
        </g>
      </svg>
    </button>
  )
}

function Opening({ project, open }) {
  return (
    <header className="gnc-hero" id="pd-opening">
      <svg className="gnc-lines" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
        <path stroke="#170075" opacity=".23" strokeWidth="86" d="M-190 1C148 -238 417 560 793 290S1226 -130 1510 69M-143 192C201 112 391 808 896 422S1307 252 1444 225M-14 426Q109 428 280 668M237 -145C508 73 621 310 902 -136" />
        <path stroke="#ffe308" strokeWidth="9" strokeLinecap="round" d="M-16 439C25 438 91 503 42 518C-8 520 15 433 75 488L117 527M1082 -33C1217 164 1256 13 1189 37C1120 61 1149 217 1264 199" />
        <path stroke="white" strokeWidth="5" strokeLinecap="round" d="M620 215l-17 -15m31 -2l-8 -22m-19 56l-19 -3M1050 433l9 19m11 -36l24 11m-61 14l-1 13" />
      </svg>
      <div className="gnc-intro">
        <div className="gnc-brand">
          <svg viewBox="500 71 174 178" aria-hidden="true">
            <clipPath id="gnc-mark">
              <path d="M503 149C519 87 578 56 630 86C699 126 673 245 587 245Q564 246 576 224Q590 193 616 181A19 19 0 1 0 610 165Q586 173 568 194Q543 211 551 177Q555 150 574 134A20 20 0 1 0 560 116Q534 120 510 148Q502 155 503 149Z" />
            </clipPath>
            <use href="#gnc-board" clipPath="url(#gnc-mark)" />
          </svg>
          {project.brand}
        </div>
        <h2 id="pd-title" aria-label={project.gallery.title}>
          <AnimatedText text="GNÇYTNK" fontSize="inherit" minWeight={570} maxWeight={735} animationDuration={2.3} />
          <span className="gnc-year">{project.year}</span>
        </h2>
        <p>“Artık ben de Turkcell’liyim” sözünü afişlere, dijital ekranlara ve yaka kartlarına taşıdım.</p>
        <button type="button" className="gnc-start" aria-haspopup="dialog" onClick={() => open(cover)}>
          <GalleryHorizontalEnd size={18} aria-hidden="true" /> Sunumu aç
        </button>
      </div>
      <div className="gnc-passes">
        {passes.map(item => <Badge key={item.alt} item={item} onOpen={open} />)}
      </div>
    </header>
  )
}

function Preview({ art, open }) {
  return (
    <button type="button" className="gnc-preview" aria-label={art.alt + " görselini aç"} aria-haspopup="dialog"
      onClick={() => open(art)}>
      <Artwork art={art} />
      <Expand size={17} className="gnc-expand" aria-hidden="true" />
    </button>
  )
}

function Screens({ open }) {
  const { index, step, select, swipe } = useSlides(screens.length)
  return (
    <section className="gnc-block" id="pd-screens" aria-labelledby="gnc-screens-title">
      <div className="gnc-heading">
        <h3 id="gnc-screens-title">Dijital ekranlar</h3>
        <div className="gnc-controls">
          <button type="button" aria-label="Önceki ekran" onClick={() => step(-1)}><ArrowLeft size={19} /></button>
          <span aria-live="polite" aria-atomic="true">{index + 1} / {screens.length}<span className="sr-only"> {screens[index].alt}</span></span>
          <button type="button" aria-label="Sonraki ekran" onClick={() => step(1)}><ArrowRight size={19} /></button>
        </div>
      </div>
      <div className="gnc-screens">
        <div className="gnc-display" {...swipe}>
          <Preview key={index} art={screens[index]} open={open} />
        </div>
        <div className="gnc-thumbs" role="group" aria-label="Ekran seçimi">
          {screens.map((art, i) => (
            <button type="button" key={art.alt} aria-label={art.alt} aria-pressed={i === index} onClick={() => select(i)}>
              <Artwork art={art} />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function TurkcellCase({ project, scrollRef }) {
  const { items: [sheet], sourceUrl } = project.gallery
  const [selected, setSelected] = useState(null)
  function open(art) { setSelected(slides.indexOf(art)) }

  return (
    <>
      <CaseChapterNav chapters={chapters} scrollRootRef={scrollRef} />
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs><image id="gnc-board" href={sheet.src} width={sheet.width} height={sheet.height} /></defs>
      </svg>
      <Opening project={project} open={open} />
      <section id="pd-visuals" className="gnc-block" aria-labelledby="gnc-posters-title">
        <div className="gnc-heading">
          <h3 id="gnc-posters-title">Etkinlik afişleri</h3>
          <span>6 Ağustos {project.year} <i /> Küçükyalı Plaza</span>
        </div>
        <div className="gnc-posters">
          {posters.map(art => <Preview key={art.alt} art={art} open={open} />)}
        </div>
      </section>
      <Screens open={open} />
      <section id="pd-stage" className="gnc-block" aria-labelledby="gnc-stage-title">
        <div className="gnc-heading"><h3 id="gnc-stage-title">Sahne ve fotoğraf fonu</h3></div>
        <div className="gnc-stage">
          <Preview art={stage} open={open} />
          <Preview art={backdrop} open={open} />
        </div>
      </section>
      <div className="gnc-links">
        <a href={sheet.src} target="_blank" rel="noopener noreferrer">Orijinal sunum <ArrowUpRight size={17} /></a>
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">Behance’te görüntüle <ArrowUpRight size={17} /></a>
      </div>
      {selected !== null && (
        <CasePresentation title={project.campaignTitle + " sunumu"} source={sheet.src} items={slides} initial={selected}
          onDismiss={() => setSelected(null)} renderSlide={item => <Artwork art={item} />} />
      )}
    </>
  )
}
