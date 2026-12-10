"use client"

import { useEffect, useRef } from "react"
import runtimeUrl from "threejs-components/build/cursors/tubes1.min.js?url"
import "./tube-cursor.css"

type TubesCursorProps = {
  title?: string
  subtitle?: string
  caption?: string
  initialColors?: string[]
  lightColors?: string[]
  lightIntensity?: number
  titleSize?: string
  subtitleSize?: string
  captionSize?: string
  enableRandomizeOnClick?: boolean
  className?: string
  backgroundOnly?: boolean
  active?: boolean
  surfaceSelector?: string
}

type TubeOptions = { colors: string[]; lights: { colors: string[]; intensity: number }; count?: number }
type TubeApp = {
  three: {
    minPixelRatio: number
    maxPixelRatio: number
    resize(): void
    renderer: { init(): Promise<void> }
  }
  tubes: {
    setColors(colors: string[]): void
    setLightsColors(colors: string[]): void
    setLightsIntensity(intensity: number): void
  }
  dispose(): void
}
type TubeWindow = Window & {
  createTubes?: (canvas: HTMLCanvasElement, options: { tubes: TubeOptions }) => TubeApp
}

const tubePalette = ["#f967fb", "#53bc28", "#6958d5"]
const lightPalette = ["#83f36e", "#fe8a2e", "#ff008a", "#60aed5"]
const randomColors = (count: number) => Array.from({ length: count }, () =>
  "#" + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0"))

// The pinned engine installs document-level pointer and GPU lifecycle listeners.
// A same-origin frame owns those listeners and releases them together on unmount.
const sceneDocument = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}
canvas{display:block;width:100%;height:100%}body[data-paused] canvas{display:none!important}
</style></head><body data-paused><canvas class="discovery-tubes"></canvas>
<script type="module">import create from ${JSON.stringify(runtimeUrl)};window.createTubes=create;</script></body></html>`

export function TubesCursor({
  title = "Tubes", subtitle = "Cursor", caption = "WebGPU / WebGL",
  initialColors = tubePalette, lightColors = lightPalette, lightIntensity = 200,
  titleSize = "text-[80px]", subtitleSize = "text-[60px]", captionSize = "text-base",
  enableRandomizeOnClick = true, className = "", backgroundOnly = false,
  active = true, surfaceSelector,
}: TubesCursorProps) {
  const surface = useRef<HTMLDivElement>(null)
  const app = useRef<TubeApp | null>(null)
  const enabled = useRef(active)
  const syncActivity = useRef<() => void>()
  const options = useRef<TubeOptions>({ colors: initialColors, lights: { colors: lightColors, intensity: lightIntensity } })

  useEffect(() => {
    const colors = initialColors.length ? initialColors : tubePalette
    // The engine always creates four point lights.
    const palette = lightColors.length ? lightColors : lightPalette
    const lights = Array.from({ length: 4 }, (_, i) => palette[i % palette.length])
    options.current = { colors, lights: { colors: lights, intensity: lightIntensity } }
    app.current?.tubes.setColors(colors)
    app.current?.tubes.setLightsColors(lights)
    app.current?.tubes.setLightsIntensity(lightIntensity)
  }, [initialColors, lightColors, lightIntensity])

  useEffect(() => {
    const host = surface.current!
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)")
    let frame: HTMLIFrameElement | undefined
    let ready = false
    let visible = false
    let disposed = false
    let idle = 0
    let touchStart: { x: number; y: number } | null = null
    let point: { x: number; y: number } | null = null

    function forwardPoint() {
      const body = frame?.contentDocument?.body
      if (!point || !frame || !body || !ready || !visible) return
      const bounds = frame.getBoundingClientRect()
      body.dispatchEvent(new MouseEvent("pointermove", {
        clientX: point.x - bounds.left, clientY: point.y - bounds.top,
      }))
    }

    function show(next: boolean) {
      visible = next && enabled.current && motion.matches
      if (visible && !frame) {
        frame = document.createElement("iframe")
        frame.className = "tubes-frame"
        frame.tabIndex = -1
        frame.title = "Tubes Cursor"
        frame.onload = initialize
        frame.srcdoc = sceneDocument
        host.append(frame)
      }
      if (ready) frame?.contentDocument?.body.toggleAttribute("data-paused", !visible)
      host.toggleAttribute("data-visible", ready && visible)
    }

    async function initialize() {
      const win = frame?.contentWindow as TubeWindow | null
      const canvas = frame?.contentDocument?.querySelector("canvas")
      if (disposed || !canvas || !win?.createTubes) return
      try {
        const instance = win.createTubes(canvas, {
          tubes: backgroundOnly ? { ...options.current, count: 9 } : options.current,
        })
        app.current = instance
        instance.three.minPixelRatio = 1
        instance.three.maxPixelRatio = backgroundOnly ? 1.25 : 1.5
        instance.three.resize()
        // Keep the canvas out of intersection until the GPU backend is ready.
        await instance.three.renderer.init()
        if (disposed) return
        ready = true
        show(visible)
        forwardPoint()
      } catch {
        // The rest of the page and the demo's text work without an available GPU.
        ready = false
        host.removeAttribute("data-visible")
      }
    }

    function reset() {
      window.clearTimeout(idle)
      point = null
      touchStart = null
      show(false)
    }
    function sync() {
      if (surfaceSelector || document.hidden || !enabled.current || !motion.matches) reset()
      else show(true)
    }
    function inSurface(event: Event) {
      return event.target instanceof Element && (surfaceSelector ? event.target.closest(surfaceSelector) : host.parentElement?.contains(event.target))
    }
    function down(event: PointerEvent) {
      if (event.isPrimary && event.pointerType === "touch" && inSurface(event)) {
        touchStart = { x: event.clientX, y: event.clientY }
      }
    }
    function move(event: PointerEvent) {
      if (!event.isPrimary || !enabled.current || !motion.matches) return
      if (!inSurface(event)) { if (surfaceSelector) reset(); return }
      if (surfaceSelector && event.pointerType === "touch" && (!touchStart ||
        Math.hypot(touchStart.x - event.clientX, touchStart.y - event.clientY) < 8)) return
      point = { x: event.clientX, y: event.clientY }
      if (!visible) show(true)
      forwardPoint()
      if (surfaceSelector) {
        window.clearTimeout(idle)
        idle = window.setTimeout(() => show(false), 850)
      }
    }
    function up(event: PointerEvent) {
      if (event.isPrimary && event.pointerType === "touch") touchStart = null
    }
    function click(event: MouseEvent) {
      if (!enableRandomizeOnClick || !visible || !inSurface(event)) return
      if (surfaceSelector && (event.target as Element).closest("button,a")) return
      app.current?.tubes.setColors(randomColors(options.current.colors.length))
      app.current?.tubes.setLightsColors(randomColors(4))
    }
    syncActivity.current = sync
    sync()
    window.addEventListener("pointerdown", down, { passive: true })
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerup", up, { passive: true })
    window.addEventListener("click", click)
    window.addEventListener("blur", reset)
    window.addEventListener("focus", sync)
    window.addEventListener("pointercancel", reset)
    if (surfaceSelector) window.addEventListener("keydown", reset)
    document.addEventListener("mouseleave", surfaceSelector ? reset : sync)
    document.addEventListener("visibilitychange", sync)
    motion.addEventListener("change", sync)
    return () => {
      disposed = true
      syncActivity.current = undefined
      window.clearTimeout(idle)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("click", click)
      window.removeEventListener("blur", reset)
      window.removeEventListener("focus", sync)
      window.removeEventListener("pointercancel", reset)
      window.removeEventListener("keydown", reset)
      document.removeEventListener("mouseleave", surfaceSelector ? reset : sync)
      document.removeEventListener("visibilitychange", sync)
      motion.removeEventListener("change", sync)
      try { if (ready) app.current?.dispose() } finally {
        app.current = null
        frame?.remove()
      }
    }
  }, [backgroundOnly, enableRandomizeOnClick, surfaceSelector])

  useEffect(() => {
    enabled.current = active
    syncActivity.current?.()
  }, [active])

  return (
    <div className={backgroundOnly ? `tube-cursor tube-cursor--background ${className}` : `tube-cursor relative h-screen w-screen overflow-hidden ${className}`}>
      <div ref={surface} className="tubes-surface" aria-hidden="true" />
      {!backgroundOnly && (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-2 select-none">
          <h1 className={`m-0 p-0 text-white font-bold uppercase leading-none drop-shadow-[0_0_20px_rgba(0,0,0,1)] ${titleSize}`}>{title}</h1>
          <h2 className={`m-0 p-0 text-white font-medium uppercase leading-none drop-shadow-[0_0_20px_rgba(0,0,0,1)] ${subtitleSize}`}>{subtitle}</h2>
          <p className={`m-0 p-0 text-white leading-none drop-shadow-[0_0_20px_rgba(0,0,0,1)] ${captionSize}`}>{caption}</p>
        </div>
      )}
    </div>
  )
}
