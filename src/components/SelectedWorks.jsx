import { useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, LayoutGrid, List, X } from "lucide-react"
import { brands } from "../data/discoveryMenus"
import { TicketMark } from "./MilliPiyangoTickets"
import { GlassFolderCard } from "./ui/glass-folder-cards"
import "../styles/selected-works.css"

const covers = {
  turknet: ["turknet-hiz", "#8042ff"],
  ultrand: ["ultrand-gece", "#3375ff"],
  "milli-piyango": ["milli-piyango-cekilis", "#ff2b46"],
  iga: ["iga-ekip", "#ff55a9"],
  eti: ["eti-proetin-studio", "#ff6c23"],
  turkcell: ["turkcell-genc-yetenek", "#ffc719"],
  binbin: ["binbin-rota", "#00d8b6"],
}

const projectCount = brands.reduce((sum, brand) => sum + brand.projects.length, 0)

function Spark() {
  return (
    <svg className="works-spark" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="works-star" x1="5" y1="4" x2="41" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffe1fa" />
          <stop offset=".49" stopColor="#c2a5ff" />
          <stop offset="1" stopColor="#8054eb" />
        </linearGradient>
      </defs>
      <path fill="url(#works-star)" d="M24 0C26 18 30 22 48 24 30 26 26 30 24 48 22 30 18 26 0 24 18 22 22 18 24 0Z" />
      <path d="M39 1c.6 6 1.7 7 7.5 7.5C40.7 9 39.6 10 39 16c-.6-6-1.7-7-7.5-7.5C37.3 8 38.4 7 39 1Z" fill="#faf6ff" />
    </svg>
  )
}

function WorksBackground() {
  return (
    <div className="works-sky" aria-hidden="true">
      <svg viewBox="0 0 1600 960" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="works-line" x1="0" y1=".15" x2="1" y2=".85">
            <stop stopColor="#9464f6" stopOpacity=".06" />
            <stop offset=".12" stopColor="#ad7dff" stopOpacity=".32" />
            <stop offset=".37" stopColor="#bbadff" stopOpacity=".1" />
            <stop offset=".7" stopColor="#6f74ff" stopOpacity=".09" />
            <stop offset=".98" stopColor="#9983ff" stopOpacity=".38" />
          </linearGradient>
          <path id="works-trace" d="M-60 554C240 990 507 240 904 446S1430 1090 1680 469" />
        </defs>
        <use href="#works-trace" stroke="url(#works-line)" />
        <use href="#works-trace" className="works-pulse" stroke="#c7a5ff" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export default function SelectedWorks({ onClose, onNavigate, onOpenProject, covered }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const [list, setList] = useState(false)
  const [selected, setSelected] = useState(null)

  // The case or ticket dialog opens above this one. Leave the grid mounted
  // so that Back also restores the chosen view, scroll position and focus.
  useLayoutEffect(() => {
    const screen = dialog.current
    screen.showModal()
    heading.current.focus({ preventScroll: true })
    return () => screen.close()
  }, [])

  function select(event, brand) {
    event.currentTarget.focus({ preventScroll: true })
    setSelected(brand.id)
    if (brand.projects.length === 1) onOpenProject(brand.projects[0])
    else onNavigate(`#marka/${brand.id}`)
  }

  return (
    <dialog ref={dialog} className="works-screen" aria-labelledby="works-title" data-covered={covered || undefined}
      onCancel={event => { event.preventDefault(); onClose() }}>
      <WorksBackground />
      <div className="works-scroll">
        <div className="works-layout">
          <header className="works-heading">
            <h2 id="works-title" ref={heading} tabIndex={-1} lang="en"><Spark />Selected Works</h2>
            <div className="works-tools">
              <span className="works-count">{brands.length} marka <i /> {projectCount} proje</span>
              <div className="works-switch" role="group" aria-label="Görünüm">
                <button type="button" title="Klasörler" aria-label="Klasörler" aria-pressed={!list} onClick={() => setList(false)}>
                  <LayoutGrid size={18} strokeWidth={1.7} />
                </button>
                <button type="button" title="Liste" aria-label="Liste" aria-pressed={list} onClick={() => setList(true)}>
                  <List size={20} strokeWidth={1.7} />
                </button>
              </div>
              <button type="button" className="works-close" aria-label="Ana sayfaya dön" title="Ana sayfaya dön" onClick={onClose}>
                <X size={21} strokeWidth={1.5} />
              </button>
            </div>
          </header>
          <nav aria-label="Markalar" className={list ? "works-list" : "works-desk"}>
            {brands.map((brand, index) => {
              const { id, name, projects } = brand
              const [file, color] = covers[id] ?? [id, brand.accentColor]
              const cover = `/previews/brands/${file}.webp`
              const lettering = id === "milli-piyango" ? <TicketMark name="brand" /> : name
              const onSelect = event => select(event, brand)
              return list ? (
                <button key={id} className="works-row" type="button" aria-label={name} aria-haspopup="dialog"
                  data-menu-target={`#marka/${id}`} style={{ "--brand-color": color, "--index": index }} onClick={onSelect}>
                  <img className="works-thumb" src={cover} alt="" />
                  <span>{lettering}</span>
                  <ArrowUpRight strokeWidth={1.45} aria-hidden="true" />
                </button>
              ) : (
                <GlassFolderCard key={id} id={id} index={index} label={name} lettering={lettering} cover={cover}
                  secondaryCover={projects.length > 1 ? projects[0].gallery?.items[0]?.poster : undefined}
                  color={color} active={covered && selected === id} onSelect={onSelect} />
              )
            })}
          </nav>
          <footer className="works-footer">
            <span>Melih Şentürk</span><span lang="en">Art Director &amp; AI Creative</span>
          </footer>
        </div>
      </div>
    </dialog>
  )
}
