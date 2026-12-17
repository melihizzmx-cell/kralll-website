import { useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Plane, Play, Plus, X } from "lucide-react"
import { prefersReducedMotion } from "../lib/caseTransition"
import CaseChapterNav from "./CaseChapterNav"
import EmbeddedFilm from "./EmbeddedFilm"
import { AnimatedText } from "./ui/animated-text"
import "../styles/iga-case.css"

const chapters = [
  { id: "opening", label: "Açılış" },
  { id: "visuals", label: "Karakterler" },
  { id: "film", label: "Film" },
  { id: "notes", label: "Yapım notları" },
]

function FlightPath() {
  return (
    <div className="iga-flight" aria-hidden="true">
      <svg viewBox="0 0 260 92" fill="none">
        <path d="M2 86C64 87 142 40 108 29C76 19 89 102 249 7" stroke="currentColor" strokeDasharray="3 6" strokeLinecap="round" />
      </svg>
      <Plane size={24} strokeWidth={1.4} fill="currentColor" />
    </div>
  )
}

// Reuse the original artwork at different scales without re-encoding each crop.
function CharacterArt({ sheet, character, view = "portrait" }) {
  const isDetail = view === "detail"
  const width = isDetail ? 146 : 324
  const height = { detail: width, face: width, portrait: 398, full: 832 }[view]
  const x = isDetail ? character.detail[0] : character.x
  const top = isDetail ? character.detail[1] - height / 2 : character.top + 14
  return (
    <span className="iga-art" data-view={view} style={{ aspectRatio: width + " / " + height }}>
      <img src={sheet.src} width={sheet.width} height={sheet.height} alt={isDetail ? "" : character.alt}
        decoding="async" draggable={false}
        style={{
          width: (sheet.width / width) * 100 + "%",
          transform: `translate(${(width / 2 - x) / sheet.width * 100}%, ${-top / sheet.height * 100}%)`,
        }} />
    </span>
  )
}

function CharacterViewer({ sheet, initialIndex, onDismiss }) {
  const dialogRef = useRef(null)
  const touchStart = useRef(null)
  const [index, setIndex] = useState(initialIndex)
  const { characters } = sheet
  const character = characters[index]

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function step(direction) {
    setIndex(current => (current + direction + characters.length) % characters.length)
  }

  function swipe(event) {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const end = event.changedTouches[0]
    const distance = end.clientX - start.clientX
    if (Math.abs(distance) > Math.max(44, Math.abs(end.clientY - start.clientY))) {
      step(distance < 0 ? 1 : -1)
    }
  }

  return (
    <dialog ref={dialogRef} className="iga-viewer" aria-labelledby="iga-look-title"
      onClick={event => { if (event.target === event.currentTarget) onDismiss() }}
      onCancel={event => { event.stopPropagation(); event.preventDefault(); onDismiss() }}
      onKeyDown={event => {
        event.stopPropagation()
        if (event.key === "ArrowRight") step(1)
        if (event.key === "ArrowLeft") step(-1)
      }}>
      <div className="iga-look"
        onTouchStart={event => { touchStart.current = event.touches.length === 1 ? event.touches[0] : null }}
        onTouchEnd={swipe}>
        <button className="iga-circle iga-dismiss" type="button" aria-label="Karakteri kapat" onClick={onDismiss}>
          <X size={20} />
        </button>
        <div key={index} className="iga-figure">
          <CharacterArt sheet={sheet} character={character} view="full" />
        </div>
        <div className="iga-look-copy">
          <div aria-live="polite" aria-atomic="true">
            <div className="iga-closeups" aria-hidden="true">
              <CharacterArt sheet={sheet} character={character} view="face" />
              <CharacterArt sheet={sheet} character={character} view="detail" />
            </div>
            <h3 id="iga-look-title">{character.title}</h3>
            <p>{character.note}</p>
          </div>
          <div className="iga-pager">
            <button className="iga-circle" type="button" onClick={() => step(-1)} aria-label="Önceki karakter"><ArrowLeft size={19} /></button>
            <span>{index + 1} / {characters.length}</span>
            <button className="iga-circle" type="button" onClick={() => step(1)} aria-label="Sonraki karakter"><ArrowRight size={19} /></button>
          </div>
        </div>
      </div>
    </dialog>
  )
}

function Characters({ sheet }) {
  const [view, setView] = useState("portrait")
  const [selected, setSelected] = useState(null)
  return (
    <section id="pd-visuals" className="iga-cast" aria-labelledby="iga-character-title">
      <div className="iga-heading">
        <h3 id="iga-character-title">Karakterler</h3>
        <div className="iga-options" role="group" aria-label="Karakter görünümü">
          <button type="button" aria-pressed={view === "portrait"} onClick={() => setView("portrait")}>Portre</button>
          <button type="button" aria-pressed={view === "full"} onClick={() => setView("full")}>Tam boy</button>
        </div>
      </div>
      <div className="iga-lineup">
        {sheet.characters.map((character, index) => (
          <button type="button" key={character.title} className="iga-portrait"
            aria-haspopup="dialog" aria-label={character.title + " detaylarını aç"} onClick={() => setSelected(index)}>
            <CharacterArt sheet={sheet} character={character} view={view} />
            <span aria-hidden="true"><Plus size={18} /></span>
          </button>
        ))}
      </div>
      {selected !== null && <CharacterViewer sheet={sheet} initialIndex={selected} onDismiss={() => setSelected(null)} />}
    </section>
  )
}

function ProductionNotes({ gallery, sheet, notes }) {
  return (
    <section id="pd-notes" className="iga-notes" aria-labelledby="iga-notes-title">
      <h3 id="iga-notes-title">Yapım notları</h3>
      <div className="iga-process">
        <p>Terminale vuran gün batımı ışığı, film ilerledikçe yerini gece mavisine bırakıyor.
          Beş çocuğun yüzleri ve kıyafetleri, kontrol kulesinin silueti ve uçakların renkleri
          farklı ışık koşullarında da her planda korunuyor.</p>
        <dl>
          <div><dt>Üretilen görsel</dt><dd>1.000+</dd></div>
          <div><dt>Üretilen video</dt><dd>300+</dd></div>
        </dl>
      </div>
      <div className="iga-script">
        <span>Gün batımı</span><span>Alacakaranlık</span><span>Hilalli gece</span>
      </div>
      <div className="iga-links">
        <a href={sheet.src} target="_blank" rel="noopener noreferrer">Karakter paftası <ArrowUpRight size={16} /></a>
        <a href={notes.src} target="_blank" rel="noopener noreferrer">Orijinal yapım notları <ArrowUpRight size={16} /></a>
        <a href={gallery.sourceUrl} target="_blank" rel="noopener noreferrer">Behance’te görüntüle <ArrowUpRight size={16} /></a>
      </div>
    </section>
  )
}

export default function IgaCase({ project, scrollRef }) {
  const { gallery } = project
  const [poster, sheet, film, notes] = gallery.items
  const filmRef = useRef(null)
  const [playRequested, setPlayRequested] = useState(false)

  function playFilm() {
    setPlayRequested(true)
    filmRef.current.focus({ preventScroll: true })
    filmRef.current.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "instant" : "smooth" })
  }

  return (
    <>
      <CaseChapterNav chapters={chapters} scrollRootRef={scrollRef} />
      <header className="iga-hero" id="pd-opening">
        <div className="iga-sky">
          <img src={poster.src} alt={poster.alt} width={poster.width} height={poster.height} fetchpriority="high" />
          <FlightPath />
          <i /><i /><i /><i /><i />
        </div>
        <div className="iga-intro">
          <p className="iga-brand">iGA İstanbul Havalimanı <span>{project.year}</span></p>
          <h2 id="pd-title" lang="en">
            <AnimatedText text="Ramadan" fontSize="inherit" minWeight={345} maxWeight={440} animationDuration={2.4} />{" "}
            <em><AnimatedText text="Mubarak" fontSize="inherit" minWeight={305} maxWeight={395} animationDuration={2.4} /></em>
          </h2>
          <p className="iga-synopsis">{gallery.description}</p>
          <div className="iga-action">
            <button type="button" onClick={playFilm}><Play size={16} fill="currentColor" /> Filmi izle</button>
            <span>01:30</span>
          </div>
        </div>
        <a className="iga-circle iga-poster" href={poster.src} target="_blank" rel="noopener noreferrer" aria-label="Film afişini aç" title="Film afişini aç">
          <Expand size={18} />
        </a>
      </header>
      <Characters sheet={sheet} />
      <section ref={filmRef} tabIndex={-1} id="pd-film" className="iga-film" aria-labelledby="iga-film-title">
        <div className="iga-heading">
          <h3 id="iga-film-title">Film</h3>
          <span>{project.subtitle}</span>
        </div>
        <EmbeddedFilm item={film} playRequested={playRequested} />
      </section>
      <ProductionNotes gallery={gallery} sheet={sheet} notes={notes} />
    </>
  )
}
