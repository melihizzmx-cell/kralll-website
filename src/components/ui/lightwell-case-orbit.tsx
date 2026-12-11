"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { AnimatedText } from "./animated-text"
import "./lightwell-case-orbit.css"

export type OrbitItem = {
  id: string
  name: string
  image?: string
  wordmark?: string
  focus?: string
  band?: "top" | "side"
  lightInk?: boolean
  color: string
}

type OrbitProps = {
  items: OrbitItem[]
  initialIndex?: number
  onIndexChange?: (index: number) => void
  onOpen: (id: string) => void
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const modulo = (n: number, count: number) => ((n % count) + count) % count
const degrees = Math.PI / 180
const smooth = (n: number) => n * n * (3 - 2 * n)

// Lightwell Case Orbit by Kedhareswer Naidu. The lead poster lifts off a
// foreshortened ring; the receding end of the ring folds into the light.
function ringAt(distance: number, count: number) {
  const span = Math.min(8.4, Math.max(3, count - 0.6))
  const angle = 222 * degrees - distance * 2 * Math.PI / span
  const perspective = 1 / (1 - 0.31 * Math.cos(angle - 140 * degrees))
  const lift = smooth(clamp(1 - distance, 0, 1))
  const inward = clamp((distance - (span - 2.6)) / 2.6, 0, 1)
  const radius = perspective * (1 - 0.6 * inward) * (1 + 0.55 * lift)
  return {
    angle, radius,
    scale: perspective * (1 - 0.55 * inward) * (1 + 1.25 * lift),
    opacity: (0.54 + lift * 0.46) * smooth(clamp((span + 0.8 - distance) / 1.4, 0, 1)),
    depth: Math.round(40 + perspective * 8 + lift * 20 - inward * 10),
  }
}

const nearScale = ringAt(0, 8).scale
function poseAt(distance: number, count: number) {
  // Once the outgoing poster clears the camera, fade it back into the far
  // end before the index wraps. This keeps both travel directions continuous.
  const reentering = distance <= -0.8
  const p = ringAt(reentering ? count + distance : Math.max(0, distance), count)
  const departure = reentering ? 0 : Math.max(0, -distance)
  const fade = reentering ? (-distance - 0.8) / 0.2 : 1 - departure / 0.8
  const angle = p.angle + departure * 0.32
  const radius = p.radius * (1 + departure * 0.55)
  return {
    x: Math.cos(angle) * radius, y: Math.sin(angle) * radius,
    scale: p.scale / nearScale * (1 + departure * 0.7),
    opacity: p.opacity * smooth(clamp(fade, 0, 1)),
    depth: departure > 0 ? 72 : p.depth,
  }
}

// Hinged strips share the same crop. Their tangents approximate one curved sheet.
const stripCount = 6
const bend = 0.7
const strips = Array.from({ length: stripCount }, (_, index) => {
  const centre = (index + 0.5) / stripCount - 0.5
  const angle = centre * bend
  const dx = Math.sin(angle) / bend - centre
  const dz = (Math.cos(angle) - 1) / bend
  return {
    left: `calc(${100 * index / stripCount}% - 1px)`,
    width: `calc(${100 / stripCount}% + 2px)`,
    transform: `translate3d(calc(var(--lw-width) * ${dx}),0,calc(var(--lw-width) * ${dz})) rotateY(${angle / degrees}deg)`,
    "--lw-offset": `calc(1px - var(--lw-width) * ${index / stripCount})`,
  } as CSSProperties
})

export default function LightwellCaseOrbit({ items, initialIndex = 0, onIndexChange, onOpen }: OrbitProps) {
  const count = items.length
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(() => clamp(initialIndex, 0, Math.max(0, count - 1)))
  const currentIndex = useRef(active)
  const onChangeRef = useRef(onIndexChange)
  const move = useRef<(index: number, absolute?: boolean) => void>(() => {})
  const suppressClick = useRef(false)

  useLayoutEffect(() => { onChangeRef.current = onIndexChange }, [onIndexChange])

  useLayoutEffect(() => {
    const el = stage.current
    const container = root.current
    if (!el || !container || !count) return
    const surface = el
    const keyboardScope = container.closest("dialog") ?? container
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let position = clamp(currentIndex.current, 0, count - 1)
    let target = position
    let previousTime = 0
    let frame = 0
    let snapTimer = 0
    let capture: number | null = null
    let dragStart = 0
    let dragPosition = 0
    let width = 0, height = 0, originX = 0, originY = 0, reachX = 0, reachY = 0

    function draw() {
      for (let i = 0; i < count; i++) {
        const card = cards.current[i]
        if (!card) continue
        const offset = modulo(i - position, count)
        const p = poseAt(offset > count - 1 ? offset - count : offset, count)
        const x = p.x * reachX
        const y = p.y * reachY
        const length = Math.hypot(x, y) || 1
        const nx = x / length, ny = y / length
        card.style.transform = `translate3d(${(originX + x).toFixed(2)}px,${(originY + y).toFixed(2)}px,0) rotateY(${(-nx * 32).toFixed(2)}deg) rotateX(${(ny * 19).toFixed(2)}deg) rotateZ(${(-nx * ny * 15 - 4).toFixed(2)}deg) scale(${p.scale.toFixed(4)})`
        card.style.zIndex = String(p.depth)
        const alpha = Math.min(1, p.opacity * 7)
        card.style.opacity = alpha.toFixed(3)
        card.style.setProperty("--lw-shade", (alpha ? 1 - p.opacity / alpha : 0).toFixed(3))
        card.style.visibility = p.opacity < 0.03 ? "hidden" : "visible"
        card.style.pointerEvents = p.opacity < 0.18 ? "none" : "auto"
      }
      const selected = modulo(Math.round(position), count)
      if (selected !== currentIndex.current) {
        currentIndex.current = selected
        setActive(selected)
        onChangeRef.current?.(selected)
      }
    }

    function measure() {
      width = surface.clientWidth
      height = surface.clientHeight
      if (!width || !height) return
      const portrait = width < 660 && height > width * 0.86
      const cardWidth = portrait ? Math.min(width * 0.84, height * 0.75) : Math.min(width * 0.4, height * 0.60)
      reachX = portrait ? width * 0.19 : Math.min(width * 0.21, height * 0.34)
      reachY = Math.min(height * 0.235, width * 0.45)
      originX = width * (portrait ? 0.70 : 0.59)
      originY = height * 0.54
      surface.style.setProperty("--lw-width", `${cardWidth}px`)
      surface.style.setProperty("--lw-x", `${originX}px`)
      surface.style.setProperty("--lw-y", `${originY}px`)
      draw()
    }

    function animate(now: number) {
      frame = 0
      const elapsed = Math.min(48, now - previousTime)
      previousTime = now
      position += (target - position) * (1 - Math.exp(-elapsed / 82))
      if (Math.abs(target - position) < 0.001 || motionPreference.matches) position = target
      draw()
      if (position !== target) frame = requestAnimationFrame(animate)
    }

    function travel(to: number) {
      target = to
      if (motionPreference.matches) {
        position = target
        draw()
      } else if (!frame && position !== target) {
        previousTime = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }

    function step(amount: number, absolute = false) {
      window.clearTimeout(snapTimer)
      travel(absolute ? amount : Math.round(target) + amount)
    }
    move.current = step

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || count < 2 || capture !== null) return
      event.preventDefault()
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (!delta) return
      const factor = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1
      travel(target + clamp(delta * factor, -140, 140) * 0.0035)
      window.clearTimeout(snapTimer)
      snapTimer = window.setTimeout(() => travel(Math.round(target + Math.sign(delta) * 0.31)), 120)
    }

    function down(event: PointerEvent) {
      if (count < 2 || !event.isPrimary || event.button !== 0 || capture !== null) return
      window.clearTimeout(snapTimer)
      capture = event.pointerId
      dragStart = event.clientX
      dragPosition = position
      suppressClick.current = false
    }

    function drag(event: PointerEvent) {
      if (capture !== event.pointerId) return
      const dx = event.clientX - dragStart
      if (!suppressClick.current && Math.abs(dx) < 7) return
      if (!suppressClick.current) {
        suppressClick.current = true
        surface.setPointerCapture(event.pointerId)
      }
      travel(dragPosition - dx / clamp(width * 0.34, 105, 240))
    }

    function release(event: PointerEvent) {
      if (capture !== event.pointerId) return
      capture = null
      const nudge = suppressClick.current ? Math.sign(target - dragPosition) * 0.21 : 0
      travel(Math.round(target + nudge))
    }

    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
      switch (event.key) {
        case "ArrowRight": case "ArrowDown": step(1); break
        case "ArrowLeft": case "ArrowUp": step(-1); break
        case "Home": step(0, true); break
        case "End": step(count - 1, true); break
        default: return
      }
      event.preventDefault()
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(surface)
    surface.addEventListener("wheel", wheel, { passive: false })
    surface.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", drag)
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    keyboardScope.addEventListener("keydown", key as EventListener)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(snapTimer)
      surface.removeEventListener("wheel", wheel)
      surface.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", drag)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      keyboardScope.removeEventListener("keydown", key as EventListener)
      move.current = () => {}
    }
  }, [count])

  const current = items[active] ?? items[0]
  if (!current) return null

  function open(index: number) {
    onIndexChange?.(index)
    onOpen(items[index].id)
  }

  return (
    <div ref={root} className="lightwell-orbit" role="region" aria-roledescription="galeri" aria-label="Marka seçimi"
      style={{ "--lw-scene-color": current.color } as CSSProperties}>
      <div ref={stage} className="lightwell-stage">
        <div className="lightwell-flare" aria-hidden="true"><i /><b /></div>
        {items.map((brand, i) => (
          <button key={brand.id} type="button" className="lightwell-card" data-brand={brand.id}
            data-band={brand.band ?? "top"} data-light-ink={brand.lightInk || undefined}
            data-active={i === active ? "" : undefined} ref={node => { cards.current[i] = node }}
            style={{ "--lw-accent": brand.color } as CSSProperties}
            tabIndex={-1} aria-label={`${brand.name} projelerini aç`}
            onClick={event => { if (event.detail === 0 || !suppressClick.current) open(i) }}>
            {strips.map((style, k) => (
              <span key={k} className="lightwell-strip" style={style} aria-hidden="true">
                <span className="lightwell-face">
                  <span className="lightwell-band-name">
                    {brand.wordmark ? <img src={brand.wordmark} alt="" draggable={false} /> : brand.name}
                  </span>
                  <span className="lightwell-artwork">
                    {brand.image && <img src={brand.image} alt="" draggable={false} style={{ objectPosition: brand.focus }} />}
                  </span>
                </span>
              </span>
            ))}
          </button>
        ))}
      </div>
      <div className="lightwell-footer">
        <button type="button" className="lightwell-title" data-menu-target={`#marka/${current.id}`}
          aria-label={`${current.name} işlerini gör`} onClick={() => open(active)}>
          <span data-turknet-word={current.id === "turknet" ? "" : undefined} key={current.id}>
            {current.wordmark
              ? <img className="lightwell-wordmark" src={current.wordmark} alt={current.name} />
              : <AnimatedText text={current.name} fontSize="inherit" />}
          </span>
          <ArrowUpRight size={22} strokeWidth={1.4} aria-hidden="true" />
        </button>
        <div className="lightwell-nav">
          <span className="lightwell-count" aria-live="polite" aria-atomic="true">
            <span className="sr-only">{current.name}, </span>{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <button type="button" aria-label="Önceki marka" disabled={count < 2} onClick={() => move.current(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Sonraki marka" disabled={count < 2} onClick={() => move.current(1)}><ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  )
}
