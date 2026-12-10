import { useLayoutEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { ArrowUpRight, X } from "lucide-react"
import { projects } from "../data/projects"
import { useCaseVideoAutoplay } from "../lib/useCaseVideoAutoplay"
import EdgeGlow from "./EdgeGlow"
import CaseChapterNav from "./CaseChapterNav"
import "../styles/project-detail.css"

const chapters = [
  { id: "overview", label: "Kampanya" },
  { id: "idea", label: "Fikir" },
  { id: "visuals", label: "Görsel dünya" },
  { id: "film", label: "Film" },
  { id: "process", label: "Üretim süreci" },
]

export default function ProjectModal({ project, initialChapter, accentColor, onClose, onNavigate, onOpenContact }) {
  if (!project) return null
  return createPortal(
    <ProjectDialog project={project} initialChapter={initialChapter} accentColor={accentColor ?? project.accentColor}
      onClose={onClose} onNavigate={onNavigate} onOpenContact={onOpenContact} />,
    document.body,
  )
}

function ProjectDialog({ project, initialChapter, accentColor, onClose, onNavigate, onOpenContact }) {
  const dialogRef = useRef(null)
  const scrollRef = useRef(null)
  const closeRef = useRef(null)
  const nextIndex = projects.findIndex((item) => item.id === project.id) + 1
  const next = projects[nextIndex % projects.length]

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const trigger = document.activeElement
    const bodyOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = "hidden"
    document.body.classList.add("modal-open")
    return () => {
      dialog.close()
      document.body.style.overflow = bodyOverflow
      document.body.classList.remove("modal-open")
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  useLayoutEffect(() => {
    const scroll = scrollRef.current
    closeRef.current.focus({ preventScroll: true })
    const target = (initialChapter === "film" || initialChapter === "visuals")
      ? scroll.querySelector(`#pd-${initialChapter}`)
      : null
    if (!target) {
      scroll.scrollTop = 0
      return
    }

    function alignChapter() {
      const navHeight = scroll.querySelector(".pd-nav").offsetHeight
      scroll.scrollTop += target.getBoundingClientRect().top - scroll.getBoundingClientRect().top - navHeight - 12
    }
    alignChapter()
    const initialTop = scroll.scrollTop
    let mounted = true
    document.fonts.ready.then(() => {
      // Allow a late font swap to settle without undoing a visitor's scroll.
      if (mounted && Math.abs(scroll.scrollTop - initialTop) < 2) alignChapter()
    })
    return () => { mounted = false }
  }, [project.id, initialChapter])

  function handleTab(event) {
    if (event.key !== "Tab") return
    const controls = event.currentTarget.querySelectorAll("button:not(:disabled), video[controls]")
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="pd-dialog"
      style={{ "--pd-project": accentColor }}
      aria-labelledby="pd-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
      onKeyDown={handleTab}
    >
      <article className="pd-frame">
        <div className="pd-bar">
          <span className="pd-label">Seçili işler</span>
          <button type="button" className="pd-close" ref={closeRef} onClick={onClose} aria-label="Projeyi kapat">
            Kapat <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div ref={scrollRef} className="pd-scroll" key={project.id}>
          <header className="pd-header">
            {project.subtitle && <p className="pd-kicker">{project.subtitle}</p>}
            <h2 id="pd-title">{project.campaignTitle ?? project.title}</h2>
            <div className="pd-meta">
              {project.brand && project.brand !== project.title && <span>{project.brand}</span>}
              {project.role && <span>{project.role}</span>}
              {project.year && <span>{project.year}</span>}
            </div>
          </header>
          {project.caseStudy ? (
            <Campaign project={project} scrollRef={scrollRef} />
          ) : (
            <div className="pd-notes">
              <CopyBlock label="Fikir" text={project.idea} feature />
              <CopyBlock label="İçgörü" text={project.insight} />
              <CopyBlock label="Uygulama" text={project.execution} />
            </div>
          )}
          {(onNavigate || onOpenContact) && (
            <footer className="pd-footer">
              {next && onNavigate && (
                <button type="button" className="pd-next" onClick={() => onNavigate(next)}>
                  <span><small>Sıradaki proje</small><strong>{next.title}</strong></span>
                  <ArrowUpRight aria-hidden="true" />
                </button>
              )}
              {onOpenContact && (
                <button type="button" className="pd-contact" onClick={onOpenContact}>
                  İletişime geç <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              )}
            </footer>
          )}
        </div>
        <EdgeGlow active radius="var(--pd-radius)" accentColor="var(--pd-project)" />
      </article>
    </dialog>
  )
}

function CopyBlock({ label, text, feature = false }) {
  if (!text) return null
  return (
    <section className={feature ? "pd-copy pd-copy--feature" : "pd-copy"}>
      <h3>{label}</h3>
      <p>{text}</p>
    </section>
  )
}

function CaseVideo({ src, poster }) {
  const autoplayRef = useCaseVideoAutoplay()
  return (
    <video ref={autoplayRef} aria-label="Kampanya filmi"
      src={src} poster={poster} controls muted playsInline loop preload="none" />
  )
}

function Campaign({ project, scrollRef }) {
  const { media = {} } = project
  const hasVisuals = project.charactersText?.length || media.art?.length || media.campaignVisuals?.length
  const visibleChapters = chapters.filter(({ id }) => (
    (id !== "film" || media.film) && (id !== "process" || project.aiProcess) &&
    (id !== "visuals" || hasVisuals)
  ))
  return (
    <>
      {media.heroDesktop && (
        <picture className="pd-hero">
          {media.heroMobile && <source media="(max-width: 640px)" srcSet={media.heroMobile} width="1080" height="1350" />}
          <img decoding="async" src={media.heroDesktop} alt={`${project.campaignTitle ?? project.title} kampanya afişi`} width="1920" height="1080" />
        </picture>
      )}
      <CaseChapterNav chapters={visibleChapters} scrollRootRef={scrollRef} />
      <div className="pd-campaign">
        <section className="pd-chapter" id="pd-overview">
          <h3>Kampanya</h3>
          <p className="pd-lead">{project.campaignSummary}</p>
          <CopyBlock label="Rolüm" text={project.myRole} />
          <CopyBlock label="Problem" text={project.challenge} />
          <CopyBlock label="İçgörü" text={project.insight} />
        </section>
        <section className="pd-chapter pd-idea" id="pd-idea">
          <h3>Fikir</h3>
          <p className="pd-statement">{project.bigIdeaTagline}</p>
          <p>{project.bigIdeaStatement}</p>
        </section>
        {!!hasVisuals && (
          <section className="pd-chapter" id="pd-visuals">
            <h3>Görsel dünya</h3>
            {project.charactersText?.map((text) => <p key={text}>{text}</p>)}
            <div className="pd-gallery">
              {media.art?.map((src) => (
                <img key={src} decoding="async" src={src} alt={`${project.title} kampanyasının karakter tasarımı`} width="1920" height="1080" loading="lazy" />
              ))}
              {media.campaignVisuals?.map((src, index) => (
                <img key={src} decoding="async" src={src} alt={`${project.title} kampanya görseli ${index + 1}`} width="1920" height="1080" loading="lazy" />
              ))}
            </div>
            {project.campaignMessages?.length > 0 && (
              <div className="pd-messages">
                <h4>Kampanya mesajları</h4>
                <ul>{project.campaignMessages.map((message) => <li key={message}>{message}</li>)}</ul>
              </div>
            )}
          </section>
        )}
        {media.film && (
          <section className="pd-chapter" id="pd-film">
            <h3>Film</h3>
            <CaseVideo src={media.film} poster={media.filmPoster} />
          </section>
        )}
        {project.aiProcess && (
          <section className="pd-chapter" id="pd-process">
            <h3>Üretim süreci</h3>
            <p>{project.aiProcess}</p>
          </section>
        )}
      </div>
    </>
  )
}
