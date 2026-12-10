import { useCallback, useEffect, useRef, useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import Atmosphere from "./components/Atmosphere"
import DiscoveryStage from "./components/DiscoveryStage"
import ProjectModal from "./components/ProjectModal"
import SectionPanel from "./components/SectionPanel"
import PlaygroundOverlay from "./components/PlaygroundOverlay"
import AmbientAudio from "./components/AmbientAudio"
import { setAmbientEnabled } from "./lib/ambientAudio"
import { projects } from "./data/projects"
import { sidebarSections } from "./data/sidebarSections"
import { categoryColors } from "./data/categories"

const projectRoutes = new Map(projects.map((project) => [`#proje/${project.id}`, project]))
const sectionRoutes = new Map(sidebarSections.filter(({ id }) => id !== "isler")
  .map(({ id }) => [`#bolum/${id}`, id]))
const playgroundRoute = "#deney/little-melih"
const chapterCategories = { film: "motion", visuals: "image-direction" }

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash)
  const [activeMenu, setActiveMenu] = useState(null)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const closing = useRef(null)
  const light = useRef({ point: null, onChange: null })
  const [projectPath, chapter] = route.split("?bolum=")
  const project = projectRoutes.get(projectPath)
  const initialChapter = chapter === "film" || chapter === "visuals" ? chapter : undefined
  const sectionId = sectionRoutes.get(route)
  const playgroundOpen = route === playgroundRoute
  const overlayOpen = Boolean(project || sectionId || playgroundOpen)
  const section = sidebarSections.find(({ id }) => id === sectionId)
  const projectAccent = project && (categoryColors[chapterCategories[initialChapter]] ?? project.accentColor)
  const overlayAccent = projectAccent ?? section?.accentColor ?? (playgroundOpen ? categoryColors.playground : undefined)

  useEffect(() => {
    const sync = () => setRoute(window.location.hash)
    window.addEventListener("popstate", sync)
    window.addEventListener("hashchange", sync)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener("hashchange", sync)
    }
  }, [])

  // A selection from the stage creates one history entry. Moving between details
  // replaces that entry, so Back returns to the same position in the stage.
  const navigate = useCallback((hash) => {
    if (window.location.hash === hash) return
    if (overlayOpen) {
      window.history.replaceState(window.history.state, "", hash)
    } else {
      window.history.pushState({ fromDiscovery: true }, "", hash)
    }
    setRoute(hash)
  }, [overlayOpen])

  useEffect(() => () => {
    closing.current?.cancel()
    closing.current = null
  }, [route])

  const returnToStage = useCallback(() => {
    if (window.history.state?.fromDiscovery) {
      window.history.back()
    } else {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search)
      setRoute("")
    }
  }, [])

  const close = useCallback(() => {
    if (closing.current) return
    const dialog = document.querySelector("dialog[open]:not(.discovery-dialog)")
    const panel = dialog?.firstElementChild
    if (!panel?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      returnToStage()
      return
    }
    const hash = window.location.hash
    const animation = panel.animate(
      [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(5px)" }],
      { duration: 120, easing: "ease-in", fill: "forwards" },
    )
    closing.current = animation
    animation.onfinish = () => {
      if (window.location.hash === hash && dialog.open) returnToStage()
    }
  }, [returnToStage])

  const openProject = (item, chapter) => navigate(`#proje/${item.id}${chapter ? `?bolum=${chapter}` : ""}`)
  const openSection = (id) => navigate(`#bolum/${id}`)
  const openPlayground = useCallback(() => navigate(playgroundRoute), [navigate])

  useEffect(() => {
    const handleShortcut = (event) => {
      if (overlayOpen || event.defaultPrevented || event.repeat || event.key.toLowerCase() !== "r") return
      if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return
      if (event.target.closest?.("input, textarea, select, [contenteditable=true]")) return
      event.preventDefault()
      openPlayground()
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [openPlayground, overlayOpen])

  useEffect(() => {
    const label = project?.campaignTitle ?? project?.title ?? section?.label
    document.title = label || playgroundOpen
      ? `${label ?? "Little Melih"} · Melih Şentürk`
      : "Melih Şentürk — Art Director & AI Creative"
  }, [project, section, playgroundOpen])

  function toggleSound() {
    setAmbientEnabled(!soundEnabled)
    setSoundEnabled(!soundEnabled)
  }

  return (
    <>
      <AmbientAudio />
      <Atmosphere light={light} paused={overlayOpen || Boolean(activeMenu)} accent={overlayAccent ?? categoryColors[activeMenu]} />
      <DiscoveryStage
        light={light}
        onMenuChange={setActiveMenu}
        onOpenProject={openProject}
        onOpenSection={openSection}
        onOpenPlayground={openPlayground}
        overlayOpen={overlayOpen}
        soundControl={
          <button className="sound-toggle" type="button" aria-pressed={soundEnabled} onClick={toggleSound}>
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            Ortam sesi <span>{soundEnabled ? "açık" : "kapalı"}</span>
          </button>
        }
      />
      <ProjectModal initialChapter={initialChapter} project={project ?? null} accentColor={projectAccent} onClose={close} onNavigate={openProject} onOpenContact={() => openSection("iletisim")} />
      <SectionPanel sectionId={sectionId ?? null} onClose={close} onNavigate={openSection} />
      <PlaygroundOverlay open={playgroundOpen} accentColor={categoryColors.playground} onClose={close} />
    </>
  )
}
