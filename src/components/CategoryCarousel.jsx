import { useLayoutEffect, useRef } from "react"
import { categories } from "../data/categories"
import PortfolioText from "./PortfolioText"
import { CW, poseAt } from "./ui/warp-geometry"
import "../styles/category-carousel.css"

const count = categories.length
const turn = 2 * Math.PI / count
const sidePose = .32
const sideX = poseAt(sidePose)[0]
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
const wrapIndex = position => ((position % count) + count) % count

export default function CategoryCarousel({ light, paused, onSelect }) {
  const surface = useRef(null)
  const deck = useRef(null)
  const selected = useRef(0)
  const suppressClick = useRef(false)

  useLayoutEffect(() => {
    const region = surface.current
    const row = deck.current
    const cards = Array.from(row.children)
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let position = selected.current
    let frame = 0
    let gesture = null
    let width = 0
    let spacing = 0

    function render() {
      // Depth follows the far half of the ring too, so a wrapping card
      // passes behind its neighbours while its horizontal offset changes sign.
      cards.forEach((card, i) => {
        const angle = (i - position) * turn
        const depth = (1 - Math.cos(angle)) / (1 - Math.cos(turn))
        const [x, , yaw] = poseAt(Math.sin(angle) / Math.sin(turn) * sidePose)
        const [, z] = poseAt(depth * sidePose)
        card.style.transform = `translate(-50%, -50%) translate3d(${x / sideX * spacing}px, ${depth * width * .025}px, ${-z * width / CW}px) rotateY(${-yaw * .53}rad)`
        card.style.zIndex = String(Math.round(1000 - depth * 100))
        card.dataset.position = i === wrapIndex(Math.round(position)) ? "front" : "side"
      })
    }

    function illuminate() {
      const point = light.current.point
      let closest = Infinity
      let accent
      const bounds = point ? cards.map(card => card.getBoundingClientRect()) : []
      cards.forEach((card, i) => {
        let level = 0
        const rect = bounds[i]
        if (rect && rect.width && rect.height) {
          const dx = Math.max(rect.left - point.x, point.x - rect.right, 0)
          const dy = Math.max(rect.top - point.y, point.y - rect.bottom, 0)
          const distance = Math.hypot(dx, dy)
          level = Math.max(0, 1 - distance / (point.touch ? 90 : 165))
          if (level) {
            card.style.setProperty("--image-x", `${clamp((point.x - rect.left) / rect.width, 0, 1) * 100}%`)
            card.style.setProperty("--image-y", `${clamp((point.y - rect.top) / rect.height, 0, 1) * 100}%`)
            if (distance < closest || (distance === closest && card.dataset.position === "front")) {
              closest = distance
              accent = categories[i].accentColor
            }
          }
        }
        card.style.setProperty("--card-light", level.toFixed(2))
      })
      light.current.setAccent?.(accent)
    }

    function resize() {
      width = cards[0].offsetWidth
      spacing = Math.min(width * .98, row.clientWidth * .41)
      render()
      if (!paused) illuminate()
    }

    function settle(target) {
      cancelAnimationFrame(frame)
      selected.current = target
      const from = position
      if (motion.matches || Math.abs(target - from) < .001) {
        position = target
        render()
        illuminate()
        return
      }
      const start = performance.now()
      function tick(now) {
        const time = Math.min(1, (now - start) / 390)
        position = target + (from - target) * (1 - time) ** 3
        render()
        if (time < 1) frame = requestAnimationFrame(tick)
        else illuminate()
      }
      frame = requestAnimationFrame(tick)
    }

    function down(event) {
      if (!event.isPrimary || event.button !== 0 || gesture) return
      suppressClick.current = false
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position, target: selected.current, dragging: false }
    }

    function move(event) {
      if (event.pointerId !== gesture?.id) return
      const dx = event.clientX - gesture.x
      const dy = event.clientY - gesture.y
      if (!gesture.dragging) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
        suppressClick.current = true
        if (Math.abs(dy) > Math.abs(dx)) {
          gesture = null
          return
        }
        gesture.dragging = true
        gesture.start = position
        cancelAnimationFrame(frame)
        region.setPointerCapture(event.pointerId)
        region.dataset.dragging = ""
      }
      if (!motion.matches) {
        position = gesture.start - clamp(dx / Math.max(1, width * .78), -1, 1)
        render()
      }
    }

    function end(event) {
      if (event.pointerId !== gesture?.id) return
      // Touch starts with implicit capture on the button. Its loss of capture
      // bubbles here when the region takes ownership of a horizontal drag.
      if (event.type === "lostpointercapture" && event.target !== region) return
      const { dragging, x, target } = gesture
      gesture = null
      if (!dragging) return
      delete region.dataset.dragging
      const dx = event.clientX - x
      const step = event.type === "pointerup" && Math.abs(dx) >= clamp(width * .14, 28, 62) ? -Math.sign(dx) : 0
      settle(target + step)
    }

    function key(event) {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
      if (!step || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      const current = cards.indexOf(event.target.closest("button"))
      const target = current < 0 ? selected.current + step : current + step
      // Use the short arc even when a keypress wraps from the last card to the first.
      const relative = wrapIndex(target - selected.current + 1) - 1
      settle(selected.current + relative)
      cards[wrapIndex(target)].focus({ preventScroll: true })
    }

    const observer = new ResizeObserver(resize)
    observer.observe(row)
    observer.observe(cards[0])
    resize()
    if (paused) return () => observer.disconnect()
    light.current.onChange = illuminate
    const finishMotion = () => settle(selected.current)
    const leave = event => { if (!gesture?.dragging) end(event) }
    const listeners = new AbortController()
    const options = { signal: listeners.signal }
    region.addEventListener("pointerdown", down, options)
    region.addEventListener("pointermove", move, options)
    region.addEventListener("pointerup", end, options)
    region.addEventListener("pointercancel", end, options)
    region.addEventListener("lostpointercapture", end, options)
    region.addEventListener("pointerleave", leave, options)
    region.addEventListener("keydown", key, options)
    motion.addEventListener("change", finishMotion, options)
    return () => {
      cancelAnimationFrame(frame)
      delete region.dataset.dragging
      light.current.onChange = null
      observer.disconnect()
      listeners.abort()
    }
  }, [light, paused])

  return (
    <nav ref={surface} className="category-carousel" aria-label="Portfolyo kategorileri">
      <div className="category-deck" ref={deck}>
        {categories.map(category => (
          <button key={category.id} type="button" className="category-card" lang="en"
            data-accent={category.accentColor} aria-haspopup="dialog"
            aria-label={category.title}
            style={{ "--card-accent": category.accentColor, "--card-image-position": category.imagePosition }}
            onClick={event => {
              if (!paused && (event.detail === 0 || !suppressClick.current)) onSelect(category.id)
            }}>
            <img className="category-card-image" src={category.image} alt="" draggable="false" />
            <span className="category-card-reveal" aria-hidden="true">
              <img src={category.image} alt="" draggable="false" />
            </span>
            <span className="category-card-label"><PortfolioText text={category.title} /></span>
          </button>
        ))}
      </div>
    </nav>
  )
}
