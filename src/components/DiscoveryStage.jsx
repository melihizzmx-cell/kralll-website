import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import DiscoveryRail from "./DiscoveryRail"
import SheetGrip from "./SheetGrip"
import BrandMenuPage, { turknetMenu } from "./BrandMenuPage"
import { categories, categoryColors } from "../data/categories"
import EdgeGlow from "./EdgeGlow"
import { GlowCard } from "./ui/spotlight-card"
import PortfolioText from "./PortfolioText"
import { projects } from "../data/projects"
import { brands, discoveryMenus, otherProjects } from "../data/discoveryMenus"
import { sidebarSections } from "../data/sidebarSections"
import "../styles/discovery.css"
import "../styles/discovery-expression.css"
import "../styles/mobile-index.css"

const filmProjects = projects.filter(project => project.gallery?.items.some(item => item.type === "film" || item.type === "embed"))
const visualProjects = projects.filter(project => project.gallery?.items.some(item => item.type === "image"))
const railSections = sidebarSections.filter(section => section.id !== "hakkimda")
const directions = {
  ArrowLeft: [-75, 0],
  ArrowRight: [75, 0],
  ArrowUp: [0, -55],
  ArrowDown: [0, 55],
}
const limit = (value, max) => Math.max(-max, Math.min(max, value))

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
  onOpenSection, onOpenProject, onOpenPlayground, overlayOpen, settingsControls, menu: routeMenu,
  onOpenMenu, onMenuBack, onCloseMenu, light,
}) {
  const [discovered, setDiscovered] = useState(false)
  const [playgroundFound, setPlaygroundFound] = useState(false)
  const distanceTravelled = useRef(0)
  const lastMenu = useRef(null)
  // Native dialog exits keep painting briefly after the route has closed.
  const menu = routeMenu ?? lastMenu.current
  const menuInfo = discoveryMenus.get(menu)
  const workList = Boolean(menuInfo?.brand) || menu === "#isler" || menu === "#markalar" || menu === "#diger-isler"
  const shell = useRef(null)
  const stage = useRef(null)
  const field = useRef(null)
  const dialog = useRef(null)
  const indexButton = useRef(null)
  const closeButton = useRef(null)
  const pendingFocus = useRef(null)
  const pageMotion = useRef(null)
  const menuPage = useRef(null)
  const returningToStage = useRef(false)
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const found = useRef(false)
  const pan = useRef({ x: 0, y: 0 })
  const bounds = useRef({ x: 0, y: 0 })
  const frame = useRef(0)
  const coastFrame = useRef(0)
  const paused = Boolean(overlayOpen || routeMenu)

  useLayoutEffect(() => {
    // Read the hit boxes together, then write opacity. The beam and dragging
    // both use this pass, including the few frames of glide after release.
    const targets = [...shell.current.querySelectorAll(".discovery-place:not([data-undiscovered]), .discovery-rail button")]
    function illuminate() {
      const point = light.current.point
      const radius = point?.touch ? 120 : 220
      let closestDistance = radius
      let closestAccent
      const levels = targets.map((target) => {
        if (!point) return { opacity: "0.10" }
        const rect = target.getBoundingClientRect()
        if (!rect.width || !rect.height) return { opacity: "0.10" }
        const dx = Math.max(rect.left - point.x, point.x - rect.right, 0)
        const dy = Math.max(rect.top - point.y, point.y - rect.bottom, 0)
        const distance = Math.hypot(dx, dy)
        if (distance < closestDistance) {
          closestDistance = distance
          closestAccent = target.dataset.accent
        }
        const t = Math.max(0, Math.min(1, (radius - distance) / (radius - 14)))
        return {
          opacity: (0.1 + 0.9 * t * t * (3 - 2 * t)).toFixed(2),
          x: point.x - rect.left,
          y: point.y - rect.top,
        }
      })
      targets.forEach((target, index) => {
        const { opacity, x, y } = levels[index]
        if (target.style.getPropertyValue("--light-opacity") !== opacity) {
          target.style.setProperty("--light-opacity", opacity)
        }
        if (opacity !== "0.10" && target.classList.contains("discovery-place")) {
          target.style.setProperty("--place-light-x", `${Math.round(x)}px`)
          target.style.setProperty("--place-light-y", `${Math.round(y)}px`)
        }
      })
      light.current.setAccent?.(closestAccent)
    }
    light.current.onChange = illuminate
    illuminate()
    return () => { light.current.onChange = null }
  }, [discovered, playgroundFound, light])

  const paint = useCallback(() => {
    frame.current = 0
    const { x, y } = pan.current
    field.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    light.current.onChange?.()
  }, [light])

  const stopCoast = useCallback(() => {
    cancelAnimationFrame(coastFrame.current)
    coastFrame.current = 0
  }, [])

  useLayoutEffect(() => {
    const resize = () => {
      stopCoast()
      const { clientWidth: width, clientHeight: height } = stage.current
      bounds.current = { x: width * (width < 660 ? 0.07 : 0.08), y: height * 0.07 }
      pan.current.x = limit(pan.current.x, bounds.current.x)
      pan.current.y = limit(pan.current.y, bounds.current.y)
      paint()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(stage.current)
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    motionPreference.addEventListener("change", stopCoast)
    document.addEventListener("visibilitychange", stopCoast)
    return () => {
      motionPreference.removeEventListener("change", stopCoast)
      document.removeEventListener("visibilitychange", stopCoast)
      stopCoast()
      observer.disconnect()
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [paint, stopCoast])

  const move = useCallback((dx, dy) => {
    if (paused) return
    stopCoast()
    if (!found.current) {
      found.current = true
      setDiscovered(true)
    }
    if (!playgroundFound) {
      distanceTravelled.current += Math.hypot(dx, dy)
      if (distanceTravelled.current >= Math.min(100, stage.current.clientWidth * .22)) setPlaygroundFound(true)
    }
    pan.current.x = limit(pan.current.x + dx, bounds.current.x)
    pan.current.y = limit(pan.current.y + dy, bounds.current.y)
    if (!frame.current) frame.current = requestAnimationFrame(paint)
  }, [paused, paint, playgroundFound, stopCoast])

  useEffect(() => {
    if (paused) {
      gesture.current = null
      stage.current?.removeAttribute("data-dragging")
      return
    }
    function onKeyDown(event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const delta = directions[event.key]
      if (!delta || (event.target !== document.body && !stage.current?.parentElement?.contains(event.target))) return
      event.preventDefault()
      move(...delta)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [paused, move])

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
    stopCoast()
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
          indexButton.current?.focus({ preventScroll: true })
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
  }, [routeMenu, workList, overlayOpen, stopCoast])

  function onPointerDown(event) {
    if (paused || !event.isPrimary || event.button !== 0 || gesture.current) return
    suppressClick.current = false
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false,
      time: event.timeStamp, vx: 0, vy: 0,
    }
  }

  function onPointerMove(event) {
    const active = gesture.current
    if (paused || !active || event.pointerId !== active.id) return
    const dx = event.clientX - active.x, dy = event.clientY - active.y
    if (!active.dragging) {
      if (Math.hypot(dx, dy) < 8) return
      active.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.setAttribute("data-dragging", "")
    }
    const dt = Math.max(8, event.timeStamp - active.time)
    active.vx = dx / dt
    active.vy = dy / dt
    active.time = event.timeStamp
    active.x = event.clientX
    active.y = event.clientY
    move(dx, dy)
  }

  function coast({ vx, vy }) {
    const speed = Math.hypot(vx, vy)
    if (speed < 0.5 || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const distance = Math.min(32, speed * 28)
    const { x, y } = pan.current
    const dx = limit(x + vx / speed * distance, bounds.current.x) - x
    const dy = limit(y + vy / speed * distance, bounds.current.y) - y
    if (Math.hypot(dx, dy) < 1) return
    const start = performance.now()
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 160))
      const progress = 1 - (1 - t) ** 3
      pan.current = { x: x + dx * progress, y: y + dy * progress }
      paint()
      coastFrame.current = t < 1 ? requestAnimationFrame(tick) : 0
    }
    coastFrame.current = requestAnimationFrame(tick)
  }

  function endGesture(event) {
    const active = gesture.current
    if (!active || event.pointerId !== active.id) return
    if (active.dragging && event.type === "pointerup" && event.timeStamp - active.time < 60) coast(active)
    suppressClick.current = active.dragging
    gesture.current = null
    event.currentTarget.removeAttribute("data-dragging")
  }

  function selectArea(id) {
    if (!found.current) move(0, 0)
    if (id === "ai-lab") onOpenSection("ai-arsiv")
    else if (id === "playground") onOpenPlayground()
    else onOpenMenu("#isler")
  }

  function openContent(event, callback) {
    pendingFocus.current = event.currentTarget
    dialog.current.close()
    callback()
  }

  return (
    <main ref={shell} className="discovery-shell" data-stage-paused={paused ? "" : undefined} onPointerDownCapture={stopCoast} aria-label="Melih Şentürk portfolyosu" inert={overlayOpen ? "" : undefined}>
      <header className="discovery-top">
        <button ref={indexButton} type="button" className="discovery-index" aria-haspopup="dialog"
          aria-controls="discovery-menu" onClick={() => onOpenMenu("#dizin")}>
          Dizin <i aria-hidden="true" />
        </button>
        {discovered && <ArchiveClock />}
      </header>
      <div
        ref={stage}
        className={`discovery-sky${discovered ? " is-discovered" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onLostPointerCapture={event => {
          if (event.target === event.currentTarget) endGesture(event)
        }}
        onPointerLeave={event => { if (!gesture.current?.dragging) endGesture(event) }}
        onClickCapture={event => {
          if (suppressClick.current && event.detail !== 0) {
            event.stopPropagation()
            suppressClick.current = false
          }
        }}
      >
        {!discovered && (
          <button type="button" className="discovery-prompt" onClick={() => move(0, 0)}>
            Tut ve sürükle
          </button>
        )}
        <div className="discovery-field" ref={field}>
          {categories.map(category => (
            <button
              key={category.id}
              type="button"
              className={`discovery-place discovery-place--${category.id} discovery-place--${category.size}`}
              style={{
                "--area-x": `${category.x}%`,
                "--area-y": `${category.y}%`,
                "--area-tilt": `${category.rotation / 2}deg`,
                "--area-accent": category.accentColor,
              }}
              data-accent={category.accentColor}
              data-undiscovered={category.id === "playground" && !playgroundFound ? "" : undefined}
              onFocus={category.id === "playground" ? () => setPlaygroundFound(true) : undefined}
              onClick={() => selectArea(category.id)}
            >
              <GlowCard as="span" customSize trackPointer={false} className="discovery-place-glow" />
              <span lang="en" className="discovery-place-word"><PortfolioText text={category.title} /></span>
              <small lang="en">{category.tagline}</small>
            </button>
          ))}
        </div>
      </div>
      {discovered && (
        <DiscoveryRail sections={railSections} paused={paused}
          onSelect={id => id === "isler" ? onOpenMenu("#isler") : onOpenSection(id)} />
      )}
      <footer className="discovery-bottom">
        <div className="discovery-signature">
          <h1><PortfolioText text="Melih Şentürk" /></h1>
          <span lang="en">Art Director &amp; AI Creative</span>
        </div>
        <div className="discovery-arrows">
          <button type="button" onClick={() => move(-75, 0)} aria-label="Alanı sola taşı">←</button>
          <button type="button" onClick={() => move(75, 0)} aria-label="Alanı sağa taşı">→</button>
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
                  {["#isler", "#motion", "#image-direction", "#diger-isler"].map(hash => (
                    <MenuLink key={hash} label={discoveryMenus.get(hash).title} menuTarget={hash}
                      accent={discoveryMenus.get(hash).accentColor} onClick={() => onOpenMenu(hash)} />
                  ))}
                  <MenuLink label={<PortfolioText text="Little Melih" />} accent={categoryColors.playground} onClick={event => openContent(event, onOpenPlayground)} />
                  {sidebarSections.filter(({ id }) => id !== "isler").map(({ id, label, accentColor }) => (
                    <MenuLink key={id} label={label} accent={accentColor} onClick={event => openContent(event, () => onOpenSection(id))} />
                  ))}
                </>}
                {menu === "#isler" && (
                  <MenuLink label={discoveryMenus.get("#markalar").title} menuTarget="#markalar"
                    onClick={() => onOpenMenu("#markalar")} />
                )}
                {menu === "#markalar" && brands.map(brand => (
                  <MenuLink key={brand.id} label={brand.name} accent={brand.accentColor}
                    menuTarget={`#marka/${brand.id}`} onClick={() => onOpenMenu(`#marka/${brand.id}`)} />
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
