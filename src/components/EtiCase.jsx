import { useState } from "react"
import { ArrowUpRight, Expand, GalleryHorizontalEnd } from "lucide-react"
import CasePresentation, { useSlides } from "./CasePresentation"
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
  const [cover, brief, logo, board] = items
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
      {selected !== null && (
        <CasePresentation title="ETİ PROETİN sunumu" items={items} initial={selected} onDismiss={() => setSelected(null)}
          brief={{ item: brief, content: (
            <div className="eti-brief">
              <h3>Gücün lezzeti</h3>
              <p>Gücü bisküvinin üzerindeki halterle, lezzeti iki bisküvinin arasından akan çikolatayla anlattım.</p>
              <p>Afişlerde paketi bir spor çantasına ve sokakta kameraya gülümseyen bir gencin eline yerleştirdim.</p>
            </div>
          ) }} />
      )}
    </>
  )
}
