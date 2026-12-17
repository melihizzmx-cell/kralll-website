import { useId, useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import "./glass-folder-cards.css"

interface GlassFolderCardProps {
  id: string
  label: string
  lettering?: ReactNode
  color: string
  cover: string
  secondaryCover?: string
  index: number
  onSelect: (event: MouseEvent<HTMLButtonElement>) => void
  active?: boolean
}

// The clip and its highlight share the same 340-unit outline at every screen size.
const back = "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z"
const front = "M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 137A22 22 0 0 1 318 159L22 159A22 22 0 0 1 0 137Z"

export function GlassFolderCard({
  id, label, lettering, color, cover, secondaryCover, index, onSelect, active,
}: GlassFolderCardProps) {
  const slot = useRef<HTMLDivElement>(null)
  const rim = "gf-rim-" + useId().replace(/:/g, "")
  const covers = secondaryCover ? [secondaryCover, cover] : [cover]

  useLayoutEffect(() => {
    const el = slot.current!
    const resize = new ResizeObserver(([entry]) => {
      el.style.setProperty("--gf-scale", String(entry.contentRect.width / 340))
    })
    resize.observe(el)

    const enter = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      el.dataset.entered = ""
      enter.disconnect()
    }, { threshold: .25 })
    enter.observe(el)

    // Share one pointer sample per frame between the hinge, reflection and shadow.
    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    let frame = 0
    function reset() {
      cancelAnimationFrame(frame)
      el.style.removeProperty("--gf-x")
      el.style.removeProperty("--gf-y")
    }
    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch") return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect()
        el.style.setProperty("--gf-x", ((event.clientX - rect.left) * 2 / rect.width - 1).toFixed(3))
        el.style.setProperty("--gf-y", ((event.clientY - rect.top) * 2 / rect.height - 1).toFixed(3))
      })
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", reset)
    return () => {
      resize.disconnect()
      enter.disconnect()
      reset()
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", reset)
    }
  }, [])

  return (
    <div ref={slot} className="slot gf-root" data-id={id} data-selected={active || undefined}
      style={{ "--gf-color": color, "--gf-delay": index * 48 + "ms" } as CSSProperties}>
      <div className="gf-stage">
        <div className="gf-tilt">
          <div className="gf-shadow" />
          <div className="gf-back" style={{ clipPath: `path('${back}')` }} />
          <svg aria-hidden="true" className="gf-rim gf-back-rim" viewBox="0 0 340 272">
            <path d={back} stroke="#fff6" />
          </svg>
          <div className="gf-files" aria-hidden="true">
            {covers.map(src => (
              <div className="gf-sheet" key={src}>
                <img className="gf-sheet-art" src={src} alt="" width={306} height={196} draggable={false} />
              </div>
            ))}
          </div>
          <div className="gf-front" aria-hidden="true" style={{ clipPath: `path('${front}')` }}>
            <div className="gf-spec" />
            <svg className="gf-rim" viewBox="0 0 340 159">
              <defs>
                <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="white" stopOpacity=".95" />
                  <stop offset=".35" stopColor="white" stopOpacity=".35" />
                  <stop offset="1" stopColor="white" stopOpacity=".12" />
                </linearGradient>
              </defs>
              <path d={front} stroke={`url(#${rim})`} strokeWidth="2" />
            </svg>
            <div className="gf-label">
              <span className="gf-title">{lettering ?? label}</span>
              <ArrowUpRight className="gf-arrow" strokeWidth={1.5} />
            </div>
          </div>
          <button className="gf-hit" type="button" data-menu-target={`#marka/${id}`}
            aria-label={label} aria-haspopup="dialog" onClick={onSelect} />
        </div>
      </div>
    </div>
  )
}
