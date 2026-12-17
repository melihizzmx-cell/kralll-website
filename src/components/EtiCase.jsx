import { useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, GalleryHorizontalEnd, X, ZoomIn, ZoomOut } from "lucide-react"
import CaseChapterNav from "./CaseChapterNav"
import { AnimatedText } from "./ui/animated-text"
import "../styles/eti-case.css"

const chapters = [
  { id: "opening", label: "Konsept" },
  { id: "visuals", label: "Görsel kimlik" },
  { id: "outdoor", label: "Açıkhava" },
]

const outdoor = ["Afişler", "Ambalaj", "Şehir", "Spor çantası"]

// Each viewBox picks out a detail in the original 1400 × 788 presentation.
function Detail({ item, viewBox, alt }) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}>
      <image href={item.src} width={item.width} height={item.height} />
    </svg>
  )
}

function useSlides(count, initial = 0) {
  const [index, select] = useState(initial)
  const touch = useRef(null)
  function step(delta) {
    select(current => (current + delta + count) % count)
  }
  const swipe = {
    onTouchStart(event) {
      touch.current = event.touches.length === 1 ? event.touches[0] : null
    },
    onTouchEnd(event) {
      const start = touch.current
      touch.current = null
      if (!start) return
      const end = event.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.max(44, Math.abs(end.clientY - start.clientY))) step(dx < 0 ? 1 : -1)
    },
  }
  return { index, select, step, swipe }
}

function Presentation({ items, initial, onDismiss }) {
  const ref = useRef(null)
  const slide = useRef(null)
  const [zoom, setZoom] = useState(false)
  const { index, step, swipe } = useSlides(items.length, initial)
  const item = items[index]
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function move(delta) {
    setZoom(false)
    step(delta)
  }

  useLayoutEffect(() => {
    if (!zoom) return
    const area = slide.current
    // Open the written brief at the start of its first line.
    if (index !== 1) {
      area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2
      area.scrollTop = (area.scrollHeight - area.clientHeight) / 2
    }
  }, [zoom, index])

  return (
    <dialog ref={ref} className="eti-viewer" aria-label="ETİ PROETİN sunumu"
      onClick={event => { if (event.target === event.currentTarget) onDismiss() }}
      onCancel={event => { event.stopPropagation(); event.preventDefault(); onDismiss() }}
      onKeyDown={event => {
        event.stopPropagation()
        if (zoom && event.target === slide.current) return
        if (event.key === "ArrowRight") move(1)
        if (event.key === "ArrowLeft") move(-1)
      }}>
      <div className="eti-tools">
        <a href={item.src} target="_blank" rel="noopener noreferrer">Orijinali aç <ArrowUpRight size={16} /></a>
        <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? "Ekrana sığdır" : "Görseli yakınlaştır"}>
          {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
        </button>
        <button type="button" aria-label="Sunumu kapat" onClick={onDismiss}><X size={21} /></button>
      </div>
      <div ref={slide} className="eti-slide" data-zoom={zoom} tabIndex={zoom ? 0 : undefined} {...(!zoom && swipe)}>
        <img src={item.src} width={item.width} height={item.height} alt={item.alt} draggable="false" />
        {index === 1 && !zoom && (
          <div className="eti-brief">
            <h3>Gücün lezzeti</h3>
            <p>Gücü bisküvinin üzerindeki halterle, lezzeti iki bisküvinin arasından akan çikolatayla anlattım.</p>
            <p>Afişlerde paketi bir spor çantasına ve sokakta kameraya gülümseyen bir gencin eline yerleştirdim.</p>
          </div>
        )}
      </div>
      <div className="eti-pager">
        <button type="button" aria-label="Önceki görsel" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
        <span aria-live="polite" aria-atomic="true">{index + 1} / {items.length}<span className="sr-only"> {item.alt}</span></span>
        <button type="button" aria-label="Sonraki görsel" onClick={() => move(1)}><ArrowRight size={20} /></button>
      </div>
    </dialog>
  )
}

function Identity({ logo, board, open }) {
  const [red, setRed] = useState(false)
  return (
    <section id="pd-visuals" className="eti-section" aria-labelledby="eti-identity">
      <div className="eti-heading">
        <h3 id="eti-identity">Görsel kimlik</h3>
        <p>PRO<em>ETİ</em>N’in ortasında ve “Gücün lezz<em>eti</em>” sloganının sonunda aynı üç harfi sarıyla öne çıkardım.</p>
      </div>
      <div className="eti-details">
        <div className="eti-logo" data-red={red}>
          <button type="button" aria-label="Logo uygulamalarını büyüt" aria-haspopup="dialog" onClick={() => open(logo)}>
            <Detail item={logo} viewBox={red ? "704 110 660 552" : "12 110 660 552"}
              alt={red ? "Kırmızı zeminde PROETİN logosu" : "Beyaz zeminde PROETİN logosu"} />
          </button>
          <div className="eti-swatches" role="group" aria-label="Logo zemini">
            <button type="button" aria-pressed={!red} aria-label="Beyaz zemin" onClick={() => setRed(false)} />
            <button type="button" aria-pressed={red} aria-label="Kırmızı zemin" onClick={() => setRed(true)} />
          </div>
        </div>
        <button type="button" aria-label="Kimlik panosunu büyüt" aria-haspopup="dialog" onClick={() => open(board)}>
          <Detail item={board} viewBox="89 405 508 361" alt="PROETİN paketini tutan genç kadın" />
        </button>
        <button type="button" aria-label="Ambalaj detaylarını büyüt" aria-haspopup="dialog" onClick={() => open(board)}>
          <Detail item={board} viewBox="790 32 294 365" alt="Alev deseniyle sarılı üç PROETİN paketi" />
        </button>
      </div>
    </section>
  )
}

function Outdoor({ items, open }) {
  const { index, select, swipe } = useSlides(items.length)
  return (
    <section id="pd-outdoor" className="eti-section" aria-labelledby="eti-outdoor">
      <div className="eti-heading">
        <h3 id="eti-outdoor">Açıkhava</h3>
        <div className="eti-choices" role="group" aria-label="Açıkhava uygulamaları">
          {outdoor.map((name, i) => (
            <button type="button" key={name} aria-pressed={i === index} onClick={() => select(i)}>{name}</button>
          ))}
        </div>
      </div>
      <button {...swipe} type="button" className="eti-billboard" aria-haspopup="dialog"
        aria-label={outdoor[index] + " görselini büyüt"} onClick={() => open(items[index])}>
        {items.map((item, i) => (
          <span key={item.src} aria-hidden={index !== i}>
            <Detail item={item} viewBox={i === 0 ? "0 52 1344 682" : "61 0 1339 788"} alt={item.alt} />
          </span>
        ))}
        <Expand size={18} aria-hidden="true" />
      </button>
    </section>
  )
}

export default function EtiCase({ project, scrollRef }) {
  const { items, note, sourceUrl } = project.gallery
  const [cover, , logo, board] = items
  const [selected, setSelected] = useState(null)
  function open(item) { setSelected(items.indexOf(item)) }

  return (
    <>
      <CaseChapterNav chapters={chapters} scrollRootRef={scrollRef} />
      <header className="eti-hero" id="pd-opening">
        <div className="eti-intro">
          <p className="eti-brand">{project.brand} {project.campaignTitle} <span>{project.year}</span></p>
          <h2 id="pd-title" aria-label={project.gallery.title + " — Gücün lezzeti"}>
            <AnimatedText text="GÜCÜN" fontSize="inherit" minWeight={655} maxWeight={790} animationDuration={2.3} />{" "}
            <AnimatedText text="LEZZETİ" fontSize="inherit" minWeight={655} maxWeight={790} animationDuration={2.3} />
          </h2>
          <p>Proteinli bisküvi için kişisel bir marka ve ambalaj konsepti.</p>
          <button className="eti-start" type="button" aria-haspopup="dialog" onClick={() => open(cover)}>
            <GalleryHorizontalEnd size={18} aria-hidden="true" /> Sunumu aç
          </button>
        </div>
        <button type="button" className="eti-pack" aria-label="Ambalajı büyüt" aria-haspopup="dialog" onClick={() => open(cover)}>
          <img src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} fetchpriority="high" />
        </button>
      </header>
      <Identity logo={logo} board={board} open={open} />
      <Outdoor items={items.slice(4, 8)} open={open} />
      <div className="eti-credit">
        <p>{note}</p>
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">Behance’te görüntüle <ArrowUpRight size={17} /></a>
      </div>
      {selected !== null && <Presentation items={items} initial={selected} onDismiss={() => setSelected(null)} />}
    </>
  )
}
