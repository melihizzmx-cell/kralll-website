import PortfolioText from "./PortfolioText"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ArrowUpRight, Pause, Play, X } from "lucide-react"
import { projects } from "../data/projects"
import { monolitReels, reelRoute } from "../data/monolit"
import { useCaseVideoAutoplay } from "../lib/useCaseVideoAutoplay"
import { notifyAudibleMediaStart, notifyAudibleMediaStop } from "../lib/audibleMedia"
import EdgeGlow from "./EdgeGlow"
import CaseChapterNav from "./CaseChapterNav"
import "../styles/project-detail.css"

export default function ProjectModal({ project, projectList = projects, initialChapter, openingStyle, accentColor, onClose, onNavigate, onOpenContact }) {
  if (!project) return null
  return createPortal(
    <ProjectDialog project={project} projectList={projectList} initialChapter={initialChapter} openingStyle={openingStyle} accentColor={accentColor ?? project.accentColor}
      onClose={onClose} onNavigate={onNavigate} onOpenContact={onOpenContact} />,
    document.body,
  )
}

function ProjectDialog({ project, projectList, initialChapter, openingStyle, accentColor, onClose, onNavigate, onOpenContact }) {
  const dialogRef = useRef(null)
  const scrollRef = useRef(null)
  const closeRef = useRef(null)
  const index = projectList.findIndex((item) => item.id === project.id)
  const featuredReel = project.featuredReelId && monolitReels.find(reel => reel.id === project.featuredReelId)
  const next = index >= 0 && projectList.length > 1 ? projectList[(index + 1) % projectList.length] : null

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
      const navHeight = scroll.querySelector(".pd-nav")?.offsetHeight ?? 0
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
    const controls = event.currentTarget.querySelectorAll("button:not(:disabled), video[controls], iframe, a[href]")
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
      data-project-brand={project.brandId}
      style={{ ...openingStyle, "--pd-project": accentColor }}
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
            {project.subtitle && project.subtitle !== project.campaignTitle && <p className="pd-kicker">{project.subtitle}</p>}
            <h2 id="pd-title">
              {project.gallery?.titleArtwork ? (
                <span className="pd-title-artwork">
                  <img src={project.gallery.titleArtwork} alt={project.campaignTitle} />
                  <svg className="pd-title-ink" aria-hidden="true" focusable="false">
                    <use href={`${project.gallery.titleArtwork}#lettering`} width="100%" height="100%" />
                  </svg>
                </span>
              ) : <PortfolioText text={project.campaignTitle ?? project.title} />}
            </h2>
            <div className="pd-meta">
              {project.brand && project.brand !== (project.campaignTitle ?? project.title) && <span>{project.brand}</span>}
              {project.role && <span>{project.role}</span>}
              {project.year && <span>{project.year}</span>}
            </div>
          </header>
          {project.gallery ? (
            <CampaignGallery gallery={project.gallery} scrollRef={scrollRef} />
          ) : (
            <div className="pd-notes">
              <CopyBlock label="Fikir" text={project.idea} feature />
              {featuredReel && (
                <a className="pd-reel-example" href={reelRoute(featuredReel)}>
                  <img src={`/monolit/${featuredReel.id}.webp`} width={featuredReel.width} height={featuredReel.height} alt="" />
                  <span><strong lang="en">{featuredReel.title}</strong><span>AI Lab’da izle <Play size={14} aria-hidden="true" /></span></span>
                </a>
              )}
              <CopyBlock label="İçgörü" text={project.insight} />
              <CopyBlock label="Uygulama" text={project.execution} />
            </div>
          )}
          {(onNavigate || onOpenContact) && (
            <footer className="pd-footer">
              {next && onNavigate && (
                <button type="button" className="pd-next" onClick={() => onNavigate(next)}>
                  <span>
                    <small>Sıradaki proje</small>
                    <strong data-project-brand={next.brandId}><PortfolioText text={next.campaignTitle ?? next.title} /></strong>
                  </span>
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

function GalleryVideo({ item }) {
  const playback = useCaseVideoAutoplay()
  const [playing, setPlaying] = useState(false)
  const isLoop = item.type === "loop"
  const video = (
    <video ref={playback} src={item.src} poster={item.poster} aria-label={item.alt}
      width={item.width} height={item.height} controls={!isLoop} muted playsInline
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      loop={isLoop} preload="none" />
  )
  if (!isLoop) return video
  return (
    <div className="pd-loop">
      {video}
      <button type="button" aria-label={playing ? "Döngüyü duraklat" : "Döngüyü oynat"}
        onClick={() => playing ? playback.current.pause() : playback.current.play().catch(() => {})}>
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
    </div>
  )
}

function EmbeddedFilm({ item }) {
  const [started, setStarted] = useState(false)
  // Playback inside a cross-origin project film belongs to its own player.
  useLayoutEffect(() => {
    if (!started) return
    notifyAudibleMediaStart()
    return notifyAudibleMediaStop
  }, [started])
  return (
    <div className="pd-embedded-film">
      {started ? (
        <iframe className="pd-film-player" src={item.src} title={item.alt} autoFocus
          style={{ aspectRatio: `${item.width} / ${item.height}` }}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
      ) : (
        <button className="pd-film-cover" type="button" onClick={() => setStarted(true)} aria-label={`Oynat: ${item.alt}`}>
          <img src={item.poster} alt="" width={item.width} height={item.height} loading="lazy" />
          <span><Play size={22} aria-hidden="true" /></span>
        </button>
      )}
      <a className="pd-watch-link" href={item.watchUrl} target="_blank" rel="noopener noreferrer">
        {item.watchLabel} <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  )
}

// The tall presentation scrolls inside its own dialog. Load its next slice
// shortly before it enters that scroller instead of fetching the whole poster.
function PosterSlice({ image, first }) {
  const slot = useRef(null)
  const [nearby, setNearby] = useState(first || typeof IntersectionObserver === "undefined")
  useEffect(() => {
    if (nearby) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNearby(true)
    }, { root: slot.current.closest(".pd-scroll"), rootMargin: "180px 0px" })
    observer.observe(slot.current)
    return () => observer.disconnect()
  }, [nearby])

  return (
    <picture ref={slot} style={{ display: "block", aspectRatio: `${image.width}/${image.height}` }}>
      {nearby && <>
        <source media="(max-width: 640px)" srcSet={image.mobileSrcSet} sizes="calc(96vw - 14px)" />
        <img src={image.src} srcSet={image.srcSet} sizes="(max-width: 1170px) 90vw, 1050px"
          alt={image.alt} width={image.width} height={image.height} decoding="async"
          loading={first ? "eager" : "lazy"} fetchpriority={first ? "high" : undefined} />
      </>}
    </picture>
  )
}

function GalleryMedia({ item, first }) {
  if (item.type === "embed") return <EmbeddedFilm item={item} />
  if (item.type === "image") {
    return (
      <a href={item.src} target="_blank" rel="noopener noreferrer" aria-label={item.slices ? item.alt : undefined}>
        {item.slices
          ? item.slices.map((image, index) => <PosterSlice key={image.src} image={image} first={first && index === 0} />)
          : <img src={item.src} alt={item.alt} width={item.width} height={item.height}
              loading={first ? "eager" : "lazy"} decoding="async" />}
      </a>
    )
  }
  return <GalleryVideo item={item} />
}

function CampaignGallery({ gallery, scrollRef }) {
  const { items } = gallery
  const filmIndex = items.findIndex(item => item.type === "film" || item.type === "embed")
  const groups = filmIndex < 0 ? [
    { id: "visuals", label: "Görsel dünya", media: items },
  ] : [
    { id: "opening", label: "Açılış", media: items.slice(0, filmIndex) },
    { id: "film", label: "Film", media: [items[filmIndex]] },
    { id: "visuals", label: "Görsel dünya", media: items.slice(filmIndex + 1) },
  ].filter(group => group.media.length)

  return (
    <>
      {groups.length > 1 && <CaseChapterNav chapters={groups} scrollRootRef={scrollRef} />}
      <div className="pd-presentation">
        {groups.map(group => (
          <section key={group.id} id={`pd-${group.id}`} aria-label={group.label}>
            {group.media.map(item => <GalleryMedia key={item.src} item={item} first={item === items[0]} />)}
          </section>
        ))}
      </div>
      <div className="pd-gallery-copy">
        {gallery.description && <p>{gallery.description}</p>}
        {gallery.note && <p>{gallery.note}</p>}
        {gallery.sourceUrl && (
          <a href={gallery.sourceUrl} target="_blank" rel="noopener noreferrer">
            Behance’te görüntüle ↗
          </a>
        )}
      </div>
    </>
  )
}
