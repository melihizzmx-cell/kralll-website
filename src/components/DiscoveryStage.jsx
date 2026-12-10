import { useEffect, useLayoutEffect, useRef, useState } from "react"
import DiscoveryDock from "./DiscoveryDock"
import SheetGrip from "./SheetGrip"
import BrandMenuPage, { turknetMenu } from "./BrandMenuPage"
import { categoryColors } from "../data/categories"
import EdgeGlow from "./EdgeGlow"
import CategoryCarousel from "./CategoryCarousel"
import PortfolioText from "./PortfolioText"
import { projects } from "../data/projects"
import { brands, discoveryMenus, otherProjects } from "../data/discoveryMenus"
import { sidebarSections } from "../data/sidebarSections"
import "../styles/discovery.css"
import "../styles/discovery-expression.css"
import "../styles/mobile-index.css"

const filmProjects = projects.filter(project => project.gallery?.items.some(item => item.type === "film" || item.type === "embed"))
const visualProjects = projects.filter(project => project.gallery?.items.some(item => item.type === "image"))

function ArchiveClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer
    function update() {
      const current = new Date()
      setNow(current)
      timer = window.setTimeout(update, 60000 - current.getTime() % 60000)
    }
    update()
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <time className="discovery-clock" dateTime={now.toISOString()}>
      <span>{now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
      <span>{now.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" }).replaceAll(".", "-")}</span>
    </time>
  )
}

function MenuLink({ label, detail, accent, menuTarget, onClick }) {
  return (
    <button type="button" className="discovery-menu-link" data-menu-target={menuTarget}
      style={{ "--link-accent": accent }} onClick={onClick}>
      <span data-turknet-word={menuTarget === turknetMenu ? "" : undefined}>
        {label}
        {detail && <small>{detail}</small>}
      </span>
      <span className="discovery-link-arrow" aria-hidden="true">{menuTarget ? "→" : "↗"}</span>
    </button>
  )
}

function ProjectMenuLink({ project, showBrand = false, accent, onClick }) {
  const title = project.campaignTitle ?? project.title
  return (
    <MenuLink label={<PortfolioText text={title} />}
      detail={showBrand && project.brand !== title ? project.brand : undefined}
      accent={accent} onClick={onClick} />
  )
}

export default function DiscoveryStage({
  onOpenSection, onOpenProject, onOpenPlayground, overlayOpen, settingsControls, menu: routeMenu, focusOnEntry,
  onNavigate, onMenuBack, onCloseMenu, light,
}) {
  const lastMenu = useRef(null)
  // Native dialog exits keep painting briefly after the route has closed.
  const menu = routeMenu ?? lastMenu.current
  const menuInfo = discoveryMenus.get(menu)
  const workList = Boolean(menuInfo?.brand) || menu === "#isler" || menu === "#markalar" || menu === "#diger-isler"
  const dialog = useRef(null)
  const dockEntry = useRef(null)
  const closeButton = useRef(null)
  const pendingFocus = useRef(null)
  const pageMotion = useRef(null)
  const menuPage = useRef(null)
  const returningToStage = useRef(false)
  const paused = Boolean(overlayOpen || routeMenu)

  useLayoutEffect(() => {
    if (focusOnEntry) dockEntry.current?.focus({ preventScroll: true })
  }, [focusOnEntry])

  useLayoutEffect(() => {
    const frame = dialog.current
    const sheet = frame.querySelector(".discovery-sheet")
    // Only measure the naturally sized sheet. Its animated parent never
    // determines the sheet height, so the observer cannot feed back into it.
    const observer = new ResizeObserver(() => {
      if (frame.open) frame.style.height = `${sheet.offsetHeight + frame.clientTop * 2}px`
    })
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const sheet = dialog.current
    pageMotion.current?.cancel()
    const page = sheet.querySelector(".discovery-page")
    delete page.dataset.wordFlight
    if (routeMenu || overlayOpen) returningToStage.current = true
    if (!routeMenu || overlayOpen) {
      if (sheet.open) sheet.close()
      if (!overlayOpen) {
        pendingFocus.current = null
        if (returningToStage.current && document.activeElement === document.body) {
          dockEntry.current?.focus({ preventScroll: true })
        }
        returningToStage.current = false
      }
      return
    }
    const previousMenu = sheet.open ? lastMenu.current : null
    if (!sheet.open) {
      sheet.style.removeProperty("height")
      sheet.showModal()
    }
    const surface = sheet.querySelector(".discovery-sheet")
    const scroller = sheet.querySelector(".discovery-scroll")
    sheet.style.height = `${surface.offsetHeight + sheet.clientTop * 2}px`
    const back = discoveryMenus.get(previousMenu)?.parent === routeMenu
    const returnLink = back ? sheet.querySelector(`[data-menu-target="${previousMenu}"]`)
      : null
    const focusTarget = pendingFocus.current?.isConnected ? pendingFocus.current : returnLink
    if (focusTarget) {
      focusTarget.focus({ preventScroll: true })
      focusTarget.scrollIntoView({ block: "nearest" })
    } else {
      const initialFocus = workList ? sheet.querySelector("h2") : closeButton.current
      initialFocus?.focus({ preventScroll: true })
      scroller.scrollTop = 0
    }
    if (previousMenu && previousMenu !== routeMenu && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pageMotion.current = menuPage.current.animateWord() ?? page.animate([
        { opacity: 0.2, transform: `translateX(${back ? -18 : 18}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ], { duration: 230, easing: "cubic-bezier(.2,.75,.25,1)" })
    }
    pendingFocus.current = null
    lastMenu.current = routeMenu
  }, [routeMenu, workList, overlayOpen])

  function selectArea(id) {
    if (id === "ai-lab") onOpenSection("ai-arsiv")
    else if (id === "playground") onOpenPlayground()
    else onNavigate("#isler")
  }

  function openContent(event, callback) {
    pendingFocus.current = event.currentTarget
    dialog.current.close()
    callback()
  }

  return (
    <main className="discovery-shell" data-stage-paused={paused ? "" : undefined} aria-label="Melih Şentürk portfolyosu" inert={overlayOpen ? "" : undefined}>
      <DiscoveryDock entryRef={dockEntry} onNavigate={onNavigate} />
      <header className="discovery-top"><ArchiveClock /></header>
      <div className="discovery-sky">
        <CategoryCarousel light={light} paused={paused} onSelect={selectArea} />
      </div>
      <footer className="discovery-bottom">
        <div className="discovery-signature">
          <h1><PortfolioText text="Melih Şentürk" /></h1>
          <span lang="en">Art Director &amp; AI Creative</span>
        </div>
      </footer>
      <dialog
        ref={dialog}
        id="discovery-menu"
        className="discovery-dialog"
        style={{ "--menu-accent": menuInfo?.accentColor }}
        aria-labelledby="discovery-menu-title"
        onCancel={event => { event.preventDefault(); onCloseMenu() }}
        onClick={event => { if (event.target === event.currentTarget) onCloseMenu() }}
        onKeyDown={event => { if (event.key.toLowerCase() === "r") event.stopPropagation() }}
      >
        <div className={workList ? "discovery-sheet discovery-works" : "discovery-sheet"}>
          <SheetGrip key={overlayOpen ? "detail" : routeMenu ?? "closed"} onDismiss={onCloseMenu} />
          <div className="discovery-sheet-top">
            {menuInfo?.parent ? (
              <button type="button" className="discovery-back" onClick={() => onMenuBack(menuInfo.parent)}>
                ← {discoveryMenus.get(menuInfo.parent).title}
              </button>
            ) : (
              <span>Melih Şentürk</span>
            )}
            <button ref={closeButton} type="button" className="discovery-close" aria-label="Paneli kapat" onClick={onCloseMenu}>
              <span className="discovery-close-label">Kapat</span><span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="discovery-scroll">
            <BrandMenuPage ref={menuPage} route={overlayOpen ? null : routeMenu}>
              <h2 id="discovery-menu-title" tabIndex={-1}>
                <span data-turknet-word={menu === turknetMenu ? "" : undefined}>
                  {menuInfo && <PortfolioText text={menuInfo.title} />}
                </span>
              </h2>
              <nav aria-label={menuInfo?.title}>
                {menu === "#dizin" && <>
                  {["#motion", "#image-direction", "#diger-isler"].map(hash => (
                    <MenuLink key={hash} label={discoveryMenus.get(hash).title} menuTarget={hash}
                      accent={discoveryMenus.get(hash).accentColor} onClick={() => onNavigate(hash)} />
                  ))}
                  <MenuLink label={<PortfolioText text="Little Melih" />} accent={categoryColors.playground} onClick={event => openContent(event, onOpenPlayground)} />
                  {sidebarSections.filter(({ id }) => !["isler", "ai-arsiv", "iletisim"].includes(id)).map(({ id, label, accentColor }) => (
                    <MenuLink key={id} label={label} accent={accentColor} onClick={event => openContent(event, () => onOpenSection(id))} />
                  ))}
                </>}
                {menu === "#isler" && (
                  <MenuLink label={discoveryMenus.get("#markalar").title} menuTarget="#markalar"
                    onClick={() => onNavigate("#markalar")} />
                )}
                {menu === "#markalar" && brands.map(brand => (
                  <MenuLink key={brand.id} label={brand.name} accent={brand.accentColor}
                    menuTarget={`#marka/${brand.id}`} onClick={() => onNavigate(`#marka/${brand.id}`)} />
                ))}
                {menuInfo?.brand?.projects.map(project => (
                  <ProjectMenuLink key={project.id} project={project} accent={menuInfo.accentColor}
                    onClick={event => openContent(event, () => onOpenProject(project))} />
                ))}
                {menu === "#diger-isler" && otherProjects.map(project => (
                  <ProjectMenuLink key={project.id} project={project}
                    onClick={event => openContent(event, () => onOpenProject(project))} />
                ))}
                {menu === "#motion" && <>
                  {filmProjects.map(project => (
                    <ProjectMenuLink key={project.id} project={project} showBrand onClick={event => openContent(event, () => onOpenProject(project, "film"))} />
                  ))}
                  <MenuLink label={<PortfolioText text="Little Melih" />} onClick={event => openContent(event, onOpenPlayground)} />
                </>}
                {menu === "#image-direction" && visualProjects.map(project => (
                  <ProjectMenuLink key={project.id} project={project} showBrand onClick={event => openContent(event, () => onOpenProject(project, "visuals"))} />
                ))}
              </nav>
              {menu === "#dizin" && settingsControls}
            </BrandMenuPage>
          </div>
        </div>
        <EdgeGlow active={Boolean(menu) && !overlayOpen} radius="var(--discovery-radius)" accentColor="var(--menu-accent)" />
      </dialog>
    </main>
  )
}
