import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Waves } from "lucide-react"
import Atmosphere from "./components/Atmosphere"
import PortfolioOpener from "./components/PortfolioOpener"
import DiscoveryStage from "./components/DiscoveryStage"
import ProjectModal from "./components/ProjectModal"
import SectionPanel from "./components/SectionPanel"
import PlaygroundOverlay from "./components/PlaygroundOverlay"
import PortfolioMusic from "./components/PortfolioMusic"
import MusicGlyph from "./components/MusicGlyph"
import { useTextMotion } from "./lib/useTextMotion"
import { projects } from "./data/projects"
import { sidebarSections } from "./data/sidebarSections"
import { categoryColors } from "./data/categories"
import { brands, discoveryMenus } from "./data/discoveryMenus"
import { aiLabRoute, monolitReels, reelRoute } from "./data/monolit"

const projectRoutes = new Map(projects.map((project) => [`#proje/${project.id}`, project]))
const sectionRoutes = new Map(sidebarSections.filter(({ id }) => id !== "isler")
  .map(({ id }) => [`#bolum/${id}`, id]))
const reelRoutes = new Map(monolitReels.map(reel => [reelRoute(reel), reel]))
const playgroundRoute = "#deney/little-melih"
const openerRoute = "#giris"
const chapterCategories = { film: "motion", visuals: "image-direction" }
const entryKey = "portfolio.entered"

function needsOpener() {
  if (window.location.hash) return false
  try { return window.sessionStorage.getItem(entryKey) !== "1" } catch { return true }
}

// Only traverse entries that this page pushed. A shared URL can be the first
// visit, with an unrelated website immediately behind it in browser history.
function readPage() {
  const hash = window.location.hash
  const saved = window.history.state?.portfolio
  const page = saved?.hash === hash && Array.isArray(saved.trail)
    ? saved : { hash, trail: window.history.state?.fromDiscovery ? [""] : [] }
  // Old shared links open Selected Works in the same history entry.
  if (hash === "#isler") return replacePage("#markalar", page.trail, page.origin)
  if (hash.startsWith(aiLabRoute + "/") && !reelRoutes.has(hash)) return replacePage(aiLabRoute, page.trail, page.origin)
  return page
}

function replacePage(hash, trail, origin) {
  const page = { hash, trail, origin }
  window.history.replaceState({ portfolio: page }, "", window.location.pathname + window.location.search + hash)
  return page
}

function pushPage(hash, previous, origin) {
  const page = { hash, trail: [...previous.trail, previous.hash], origin }
  window.history.pushState({ portfolio: page }, "", hash)
  return page
}

export default function App() {
  const [page, setPage] = useState(readPage)
  const route = page.hash
  const [entryPending, setEntryPending] = useState(needsOpener)
  const showingOpener = route === openerRoute || (entryPending && !route)
  const enteredFromOpener = useRef(false)
  const [musicOpen, setMusicOpen] = useState(null)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const musicTrigger = useRef(null)
  const [textMotion, toggleTextMotion] = useTextMotion()
  const closing = useRef(null)
  const traversal = useRef(null)
  const activation = useRef(null)
  const stageTrigger = useRef(null)
  const light = useRef({ point: null, onChange: null })
  const [projectPath, chapter] = route.split("?bolum=")
  const project = projectRoutes.get(projectPath)
  const initialChapter = chapter === "film" || chapter === "visuals" ? chapter : undefined
  const selectedReel = reelRoutes.get(route)
  const sectionId = selectedReel ? "ai-arsiv" : sectionRoutes.get(route)
  const playgroundOpen = route === playgroundRoute
  const overlayOpen = Boolean(project || sectionId || playgroundOpen)
  const originMenu = overlayOpen ? page.trail.at(-1) : null
  const menu = discoveryMenus.has(route) ? route : discoveryMenus.has(originMenu) ? originMenu : null
  const menuData = discoveryMenus.get(menu)
  const projectGroup = menu === "#markalar" ? brands.find(brand => brand.id === project?.brandId) : menuData?.brand
  const section = sidebarSections.find(({ id }) => id === sectionId)
  const projectAccent = project && (categoryColors[chapterCategories[initialChapter]] ?? project.accentColor)
  const overlayAccent = projectAccent ?? section?.accentColor ?? (playgroundOpen ? categoryColors.playground : undefined)
  const origin = page.origin
  const openingStyle = origin?.cover ? {
    "--panel-origin": "center",
    "--panel-entry-x": `${origin.x - 50}vw`,
    "--panel-entry-y": `${origin.y - 50}dvh`,
    "--panel-entry-scale": origin.cover,
    "--panel-exit-transform": "translate(var(--panel-entry-x), var(--panel-entry-y)) scale(var(--panel-entry-scale))",
    "--panel-duration": "490ms",
  } : origin && {
    "--panel-origin": `${origin.x}% ${origin.y}%`,
    "--panel-entry-x": `${(origin.x - 50) * .34}px`,
    "--panel-entry-y": `${(origin.y - 50) * .28}px`,
  }

  useEffect(() => {
    if (showingOpener) return
    // A direct project link also counts as an entrance to the portfolio.
    if (entryPending) setEntryPending(false)
    try { window.sessionStorage.setItem(entryKey, "1") } catch { /* Remains dismissed in memory. */ }
  }, [showingOpener, entryPending])

  function enterPortfolio() {
    enteredFromOpener.current = true
    setEntryPending(false)
    if (route === openerRoute) setPage(replacePage("", []))
  }

  function rememberActivation(event) {
    const trigger = event.target.closest?.("button, a")
    if (!trigger) return
    const cover = trigger.closest(".gf-root")?.querySelector(".gf-sheet:last-child") ?? trigger.querySelector(".works-thumb")
    const rect = (cover ?? trigger).getBoundingClientRect()
    const x = event.detail && !cover ? event.clientX : rect.left + rect.width / 2
    const y = event.detail && !cover ? event.clientY : rect.top + rect.height / 2
    const point = { x: Math.round(x / window.innerWidth * 100), y: Math.round(y / window.innerHeight * 100) }
    if (cover) point.cover = Math.max(.18, rect.width / Math.min(window.innerWidth, 1100))
    const click = { trigger, point }
    activation.current = click
    // Click handlers navigate in the same event. A later shortcut opens from the centre.
    window.setTimeout(() => { if (activation.current === click) activation.current = null }, 0)
  }

  useLayoutEffect(() => {
    setMusicOpen(current => current === true ? false : current)
    if (route || !stageTrigger.current) return
    if (stageTrigger.current.isConnected) stageTrigger.current.focus({ preventScroll: true })
    stageTrigger.current = null
  }, [route])

  useEffect(() => {
    const sync = () => {
      const current = readPage()
      const pending = traversal.current
      traversal.current = null
      // When a menu was opened from a shared menu URL, close the full chain
      // at that first same-site entry and leave the preceding website intact.
      if (pending?.destination === "" && current.hash !== "") {
        setPage(replacePage("", []))
      } else if (pending?.destination && current.hash !== pending.destination) {
        // Forward can revisit a child after X replaced its original shared
        // parent with the stage. The labelled Back still opens that parent.
        setPage(pushPage(pending.destination, current))
      } else {
        setPage(current)
      }
    }
    window.addEventListener("popstate", sync)
    window.addEventListener("hashchange", sync)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener("hashchange", sync)
    }
  }, [])

  const navigate = useCallback((hash) => {
    const current = readPage()
    if (current.hash === hash || traversal.current) return
    const click = activation.current
    if (!current.hash) stageTrigger.current = click?.trigger ?? document.activeElement
    if (overlayOpen && !(current.hash === aiLabRoute && reelRoutes.has(hash))) {
      // The next project and contact CTA share their opener's return path.
      setPage(replacePage(hash, current.trail, click?.point))
    } else {
      setPage(pushPage(hash, current, click?.point))
    }
  }, [overlayOpen])

  const goBack = useCallback((steps, destination) => {
    if (traversal.current) return
    traversal.current = { destination }
    window.history.go(-steps)
  }, [])

  const closeDetail = useCallback(() => {
    const { trail } = readPage()
    if (trail.length) goBack(1)
    else setPage(replacePage("", []))
  }, [goBack])

  function backToMenu(parent) {
    if (traversal.current) return
    const { trail } = readPage()
    const index = trail.lastIndexOf(parent)
    if (index >= 0) goBack(trail.length - index, parent)
    else setPage(replacePage(parent, trail))
  }

  function closeMenus() {
    if (traversal.current) return
    const { trail } = readPage()
    const stage = trail.lastIndexOf("")
    if (trail.length) goBack(stage >= 0 ? trail.length - stage : trail.length, "")
    else setPage(replacePage("", []))
  }

  useEffect(() => () => {
    if (closing.current) {
      closing.current.effect?.target?.closest("dialog")?.removeAttribute("data-leaving")
      closing.current.cancel()
    }
    closing.current = null
  }, [route])

  const close = useCallback(() => {
    if (closing.current) return
    const dialog = document.querySelector(".pd-dialog[open], .section-dialog[open], .film-dialog[open]")
    const panel = dialog?.firstElementChild
    if (!panel?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      closeDetail()
      return
    }
    const hash = window.location.hash
    dialog.setAttribute("data-leaving", "")
    const animation = panel.animate([
      { opacity: 0, transform: "var(--panel-exit-transform, translate(var(--panel-entry-x, 0px), var(--panel-entry-y, 6px)) scale(.97))" },
    ], { duration: dialog.style.getPropertyValue("--panel-entry-scale") ? 280 : 165, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" })
    closing.current = animation
    animation.onfinish = () => {
      if (window.location.hash === hash && dialog.open) closeDetail()
    }
  }, [closeDetail])

  const openProject = (item, chapter) => navigate(`#proje/${item.id}${chapter ? `?bolum=${chapter}` : ""}`)
  const openSection = (id) => navigate(`#bolum/${id}`)
  const openPlayground = useCallback(() => navigate(playgroundRoute), [navigate])

  useEffect(() => {
    const handleShortcut = (event) => {
      if (showingOpener || overlayOpen || event.defaultPrevented || event.repeat || event.key.toLowerCase() !== "r") return
      if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return
      if (event.target.closest?.("input, textarea, select, [contenteditable=true]")) return
      event.preventDefault()
      openPlayground()
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [openPlayground, overlayOpen, showingOpener])

  useEffect(() => {
    const label = selectedReel?.title ?? project?.campaignTitle ?? project?.title ?? section?.label ?? (playgroundOpen ? "Little Melih" : menuData?.title)
    document.title = label ? `${label} · Melih Şentürk` : "Melih Şentürk — Art Director & AI Creative"
  }, [selectedReel, project, section, playgroundOpen, menuData])

  function openMusic(event) {
    musicTrigger.current = event.currentTarget
    setMusicOpen(true)
  }

  if (showingOpener) return <PortfolioOpener onEnter={enterPortfolio} textMotion={textMotion} />

  return (
    <div onClickCapture={rememberActivation}>
      <Atmosphere light={light} paused={overlayOpen || Boolean(menu) || musicOpen === true} accent={overlayAccent ?? menuData?.accentColor} />
      <DiscoveryStage
        focusOnEntry={enteredFromOpener.current}
        light={light}
        menu={menu}
        projectId={project?.id}
        menuOpeningStyle={origin?.cover && !overlayOpen ? openingStyle : undefined}
        onNavigate={navigate}
        onMenuBack={backToMenu}
        onCloseMenu={closeMenus}
        onOpenProject={openProject}
        onOpenSection={openSection}
        onOpenPlayground={openPlayground}
        overlayOpen={overlayOpen}
        musicOpen={musicOpen === true}
        settingsControls={
          <div className="discovery-preferences">
            <button className="sound-toggle" type="button" aria-label="Yazı hareketi" aria-pressed={textMotion} onClick={toggleTextMotion}>
              <Waves size={18} aria-hidden="true" />Yazı hareketi
              <span className="preference-value">{textMotion ? "açık" : "kapalı"}</span>
            </button>
            <button className="sound-toggle music-menu-control" type="button" aria-haspopup="dialog"
              aria-controls="portfolio-music" onClick={openMusic}>
              <MusicGlyph playing={musicPlaying} />
              Müzik <span className="preference-value">{musicPlaying ? "çalıyor" : "Spotify"}</span>
            </button>
          </div>
        }
      />
      <PortfolioMusic open={musicOpen} playing={musicPlaying} onPlayingChange={setMusicPlaying}
        showLauncher={!menu && !overlayOpen} onOpen={openMusic} onClose={() => setMusicOpen(false)} trigger={musicTrigger} />
      <ProjectModal openingStyle={openingStyle} projectList={projectGroup?.projects} initialChapter={initialChapter} project={project ?? null} accentColor={projectAccent} onClose={close} onNavigate={openProject} onOpenContact={() => openSection("iletisim")} />
      <SectionPanel openingStyle={openingStyle} sectionId={sectionId ?? null} selectedReel={selectedReel}
        onOpenReel={reel => navigate(reelRoute(reel))} onReelBack={() => backToMenu(aiLabRoute)}
        onClose={close} onNavigate={openSection} />
      <PlaygroundOverlay openingStyle={openingStyle} open={playgroundOpen} accentColor={categoryColors.playground} onClose={close} />
    </div>
  )
}
