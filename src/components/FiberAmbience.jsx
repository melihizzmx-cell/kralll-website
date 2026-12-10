import { useEffect, useRef } from "react"

// The desktop trail crosses the negative space between the titles. Portrait
// uses its own loop so the light spends its time inside the narrower frame.
const wideRoute = [
  [-.045, .65], [.13, .69], [.32, .67], [.45, .59], [.50, .42],
  [.61, .275], [.69, .095], [.815, .095], [.915, .25], [.91, .46],
  [.965, .64], [.87, .81], [.67, .855], [.46, .93], [.22, .92], [.045, .83],
]
const portraitRoute = [
  [-.035, .585], [.20, .51], [.48, .48], [.53, .35], [.30, .29],
  [.045, .16], [.52, .085], [.80, .125], [.925, .295], [.87, .45],
  [.94, .61], [.815, .77], [.56, .845], [.30, .79], [.08, .73],
]
const defaultAccent = [155, 77, 255]
const ribbonColors = [[138, 89, 242], [100, 133, 245], [94, 204, 242], [213, 191, 255]]
const layers = [
  { width: 14, alpha: .044 },
  { width: 5.8, alpha: .12 },
  { width: 1.85, alpha: .80 },
]
const clamp = (n, low, high) => Math.min(high, Math.max(low, n))

function cubic(a, b, c, d, t) {
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}

function makeRoute(width, height) {
  const knots = height > width ? portraitRoute : wideRoute
  const table = [{ x: knots[0][0] * width, y: knots[0][1] * height, distance: 0 }]
  for (let i = 0; i < knots.length; i++) {
    const a = knots[(i + knots.length - 1) % knots.length]
    const b = knots[i]
    const c = knots[(i + 1) % knots.length]
    const d = knots[(i + 2) % knots.length]
    for (let step = 1; step <= 48; step++) {
      const t = step / 48
      const x = cubic(a[0], b[0], c[0], d[0], t) * width
      const y = cubic(a[1], b[1], c[1], d[1], t) * height
      const last = table[table.length - 1]
      table.push({ x, y, distance: last.distance + Math.hypot(x - last.x, y - last.y) })
    }
  }
  return table
}

// Interpolate inside each arc-length interval. Snapping to its nearest
// sample would hold the light still across successive display refreshes.
function sample(table, distance, point) {
  const total = table[table.length - 1].distance
  const at = ((distance % total) + total) % total
  let lo = 0
  let hi = table.length - 1
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1
    if (table[mid].distance <= at) lo = mid
    else hi = mid
  }
  const a = table[lo]
  const b = table[hi]
  const mix = (at - a.distance) / (b.distance - a.distance)
  point.x = a.x + (b.x - a.x) * mix
  point.y = a.y + (b.y - a.y) * mix
}

function tint(t, accent) {
  const pos = t * (ribbonColors.length - 1)
  const idx = Math.min(Math.floor(pos), ribbonColors.length - 2)
  const color = ribbonColors[idx].map((v, channel) => {
    const base = v + (ribbonColors[idx + 1][channel] - v) * (pos - idx)
    return Math.round(base * .75 + accent[channel] * .25)
  })
  return `rgb(${color.join(" ")})`
}

export default function FiberAmbience({ paused = false }) {
  const canvasRef = useRef(null)
  const pausedRef = useRef(paused)
  const syncPlayback = useRef(null)

  useEffect(() => {
    pausedRef.current = paused
    syncPlayback.current?.()
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const surface = canvas.parentElement
    const atmosphere = surface.parentElement
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let width = 0, height = 0, dpr = 0
    let table = []
    let trailLength = 0, speed = 0, widthScale = 1
    let phase = null
    let elapsed = 0
    let previousTime = null
    let frame = 0
    let dirty = null
    let paletteKey = ""
    let accent = defaultAccent
    let points = []

    function resize() {
      const w = surface.clientWidth, h = surface.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 2)
      if (!w || !h || (w === width && h === height && ratio === dpr)) return
      width = w
      height = h
      dpr = ratio
      phase ??= h > w ? .44 : .22
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      table = makeRoute(w, h)
      trailLength = clamp(w * .34, 142, 570)
      speed = clamp(Math.hypot(w, h) * .069, 43, 126)
      widthScale = clamp(w / 1200, .77, 1.10)
      const count = w < 700 ? 28 : 44
      points = Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1)
        // The luminous crest sits a little behind a fine, tapered tip.
        const tip = Math.max(0, (t - .88) / .12)
        return {
          x: 0, y: 0, t,
          fade: t * t * (3 - 2 * t),
          thickness: (.22 + .78 * t) * (1 - .58 * tip * tip),
          color: tint(t, accent),
        }
      })
      dirty = null
      previousTime = null
      render()
    }

    function updatePalette() {
      const css = getComputedStyle(atmosphere)
      const rgb = ["--accent-r", "--accent-g", "--accent-b"].map((key, i) => {
        const value = parseFloat(css.getPropertyValue(key))
        return Number.isFinite(value) ? value : defaultAccent[i]
      })
      const key = rgb.join(",")
      if (key === paletteKey) return
      paletteKey = key
      accent = rgb
      for (const point of points) point.color = tint(point.t, accent)
      if (!document.hidden && (motion.matches || pausedRef.current)) render()
    }

    function render() {
      if (!points.length) return
      if (dirty) ctx.clearRect(dirty.x, dirty.y, dirty.w, dirty.h)
      const head = phase * table[table.length - 1].distance
      let left = width, right = 0, top = height, bottom = 0
      for (const point of points) {
        sample(table, head - (1 - point.t) * trailLength, point)
        left = Math.min(left, point.x)
        right = Math.max(right, point.x)
        top = Math.min(top, point.y)
        bottom = Math.max(bottom, point.y)
      }
      // Only the old trail needs erasing on the next frame.
      const pad = 12
      dirty = { x: left - pad, y: top - pad, w: right - left + pad * 2, h: bottom - top + pad * 2 }
      const dim = motion.matches ? .38 : 1
      for (const layer of layers) {
        let x = points[0].x, y = points[0].y
        for (let i = 1; i < points.length - 1; i++) {
          const point = points[i], next = points[i + 1]
          const last = i === points.length - 2
          const endX = last ? next.x : (point.x + next.x) / 2
          const endY = last ? next.y : (point.y + next.y) / 2
          ctx.strokeStyle = point.color
          ctx.lineWidth = layer.width * point.thickness * widthScale
          ctx.globalAlpha = layer.alpha * point.fade * dim
          ctx.lineCap = last ? "round" : "butt"
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.quadraticCurveTo(point.x, point.y, endX, endY)
          ctx.stroke()
          x = endX
          y = endY
        }
      }
      ctx.globalAlpha = 1
    }

    function draw(now) {
      frame = 0
      if (!table.length || pausedRef.current || document.hidden || motion.matches) return
      const delta = previousTime === null ? 0 : Math.min(now - previousTime, 50)
      previousTime = now
      elapsed += delta
      const drift = 1 + .055 * Math.sin(elapsed / 4300)
      phase = (phase + speed * drift * delta / (1000 * table[table.length - 1].distance)) % 1
      render()
      frame = requestAnimationFrame(draw)
    }

    function sync() {
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = null
      if (document.hidden) return
      if (motion.matches) render()
      else if (!pausedRef.current) frame = requestAnimationFrame(draw)
    }

    syncPlayback.current = sync
    updatePalette()
    resize()
    const sizes = new ResizeObserver(() => {
      resize()
      if (!frame) sync()
    })
    sizes.observe(surface)
    const palette = new MutationObserver(updatePalette)
    palette.observe(atmosphere, { attributes: true, attributeFilter: ["style"] })
    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", sync)
    motion.addEventListener("change", sync)
    sync()
    return () => {
      syncPlayback.current = null
      cancelAnimationFrame(frame)
      sizes.disconnect()
      palette.disconnect()
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", sync)
      motion.removeEventListener("change", sync)
    }
  }, [])

  return <div className="fiber-ambience" aria-hidden="true"><canvas ref={canvasRef} /></div>
}
