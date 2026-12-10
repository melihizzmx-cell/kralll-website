import PortfolioText from "./PortfolioText"
import { useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { sections } from "../data/sections"
import { sidebarSections } from "../data/sidebarSections"
import AboutPanelContent from "./AboutPanelContent"
import ContactPanelContent from "./ContactPanelContent"
import DailySignalContent from "./DailySignalContent"
import EdgeGlow from "./EdgeGlow"
import MonolitGallery from "./MonolitGallery"
import "../styles/section-detail.css"

function ArchiveContent({ data }) {
  return (
    <>
      <header className="section-heading">
        <h2 tabIndex={-1} id="section-title"><PortfolioText text={data.title} /></h2>
      </header>
      {data.body?.map((paragraph) => <p className="section-lead" key={paragraph}><PortfolioText text={paragraph} /></p>)}
      {data.quotes && (
        <div className="section-quotes">
          {data.quotes.map(({ text, meta }) => (
            <figure key={text}>
              <blockquote><PortfolioText text={`“${text}”`} /></blockquote>
              <figcaption><PortfolioText text={meta} /></figcaption>
            </figure>
          ))}
        </div>
      )}
      {data.list && (
        <div className="section-block">
          <ul className="section-index">
            {data.list.map(({ title, meta }) => (
              <li key={title}>
                <span><PortfolioText text={title} /></span>
                <span><PortfolioText text={meta} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

function SectionDialog({ sectionId, data, openingStyle, onClose, onNavigate }) {
  const dialogRef = useRef(null)
  const scrollerRef = useRef(null)
  const [selectedReel, setSelectedReel] = useState(null)
  const accent = sidebarSections.find(({ id }) => id === sectionId)?.accentColor

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = "hidden"
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])

  useLayoutEffect(() => {
    scrollerRef.current.scrollTop = 0
    scrollerRef.current.querySelector("h2")?.focus({ preventScroll: true })
  }, [sectionId])

  return (
    <dialog
      ref={dialogRef}
      className="section-dialog"
      style={openingStyle}
      aria-labelledby="section-title"
      onCancel={(event) => {
        event.preventDefault()
        if (selectedReel) setSelectedReel(null)
        else onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={`section-sheet section-sheet--${sectionId}`} style={{ "--section-accent": accent }}>
        <button type="button" className="section-close" onClick={onClose} aria-label="Kapat">
          <X size={19} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <div ref={scrollerRef} className="section-scroll" key={sectionId}>
          {sectionId === "hakkimda" ? (
            <AboutPanelContent data={data} onOpenContact={onNavigate} />
          ) : sectionId === "iletisim" ? (
            <ContactPanelContent data={data} />
          ) : sectionId === "notlar" ? (
            <DailySignalContent data={data} />
          ) : sectionId === "ai-arsiv" ? (
            <MonolitGallery archive={data} selected={selectedReel} onSelect={setSelectedReel} scrollRef={scrollerRef} />
          ) : (
            <ArchiveContent data={data} />
          )}
        </div>
        <EdgeGlow active accentColor="var(--section-accent)" radius="var(--section-radius)" />
      </div>
    </dialog>
  )
}

export default function SectionPanel({ sectionId, openingStyle, onClose, onNavigate }) {
  const data = sections[sectionId]
  if (!data) return null
  return createPortal(
    <SectionDialog key={sectionId} sectionId={sectionId} data={data} openingStyle={openingStyle} onClose={onClose} onNavigate={onNavigate} />,
    document.body
  )
}
