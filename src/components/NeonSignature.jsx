import { useLayoutEffect, useRef } from "react"
import "../styles/neon-signature.css"

const turn = Math.PI * 2
const letterSize = 76
const padding = 10
const rings = [
  {
    word: "Melih", repeats: 3, radius: 112, x: -73, y: 11, pitch: -.35, roll: .16, speed: .17,
    face: ["#f9edff", "#bab4ff", "#26f5ff"], side: ["#8c8bd3", "#50539d", "#28788e"],
  },
  {
    word: "Şentürk", repeats: 3, radius: 111, x: 77, y: -19, pitch: .26, roll: -.19, speed: -.13,
    face: ["#fff4d5", "#ffb29a", "#ff87d1"], side: ["#c88b9a", "#a45785", "#703f75"],
  },
]

function makeGlyph(letter, colors, face) {
  const image = document.createElement("canvas")
  image.width = letterSize * 1.5
  image.height = letterSize * 1.6
  const ctx = image.getContext("2d")
  ctx.font = `680 ${letterSize}px Manrope, Arial, sans-serif`
  const width = ctx.measureText(letter).width
  const gradient = ctx.createLinearGradient(0, 18, 12, image.height - 20)
  gradient.addColorStop(0, colors[0])
  gradient.addColorStop(.54, colors[1])
  gradient.addColorStop(1, colors[2])
  ctx.fillStyle = gradient
  const baseline = letterSize + padding
  ctx.fillText(letter, padding, baseline)
  if (face) {
    ctx.lineWidth = .85
    ctx.strokeStyle = "rgba(255,250,251,.55)"
    ctx.strokeText(letter, padding, baseline)
  }
  return { image, width }
}

function makeRing(ring) {
  const phrase = [...(ring.word + " · ")]
  const glyphs = phrase.map(letter => ({
    letter, ...makeGlyph(letter, ring.face, true), edge: makeGlyph(letter, ring.side, false).image,
  }))
  const circumference = turn * ring.radius
  const period = circumference / ring.repeats
  const total = glyphs.reduce((sum, glyph) => sum + glyph.width, 0)
  const toArc = period / total
  const nameWidth = glyphs.slice(0, [...ring.word].length).reduce((sum, glyph) => sum + glyph.width, 0)
  let position = -nameWidth / 2
  const letters = []
  for (let copy = 0; copy < ring.repeats; copy++) {
    for (const glyph of glyphs) {
      const angle = (position + glyph.width / 2) * toArc / ring.radius
      if (glyph.letter !== " ") letters.push({ glyph, angle })
      position += glyph.width
    }
  }
  return { ...ring, letters, scaleX: toArc * .94, scaleY: ring.word === "Melih" ? .89 : .84 }
}

function project(ring, angle, radius, height, tilt) {
  const pitch = ring.pitch + tilt.y * .045
  const roll = ring.roll + tilt.x * .03
  const x = Math.sin(angle) * radius
  const depth = Math.cos(angle) * radius
  const y = height * Math.cos(pitch) - depth * Math.sin(pitch)
  const z = height * Math.sin(pitch) + depth * Math.cos(pitch)
  const perspective = 590 / (590 - z)
  return {
    x: (ring.x + x * Math.cos(roll) - y * Math.sin(roll)) * perspective,
    y: (ring.y + x * Math.sin(roll) + y * Math.cos(roll)) * perspective,
    z,
  }
}

export default function NeonSignature() {
  const canvasRef = useRef(null)
  const haloRef = useRef(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const halo = haloRef.current
    const haloContext = halo.getContext("2d")
    let artwork = rings.map(makeRing)
    let frame
    let disposed = false
    let start
    let sceneScale
    const tilt = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)")

    function draw(time) {
      if (start === undefined) start = time
      const elapsed = motion.matches ? (time - start) / 1000 : 0
      tilt.x += (target.x - tilt.x) * .1
      tilt.y += (target.y - tilt.y) * .1
      ctx.resetTransform()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const faces = []
      for (const ring of artwork) {
        for (const { angle, glyph } of ring.letters) {
          const a = angle + elapsed * ring.speed
          const front = project(ring, a, ring.radius, 0, tilt)
          const back = project(ring, a, ring.radius - 8, 0, tilt)
          const across = project(ring, a + 1 / ring.radius, ring.radius, 0, tilt)
          const down = project(ring, a, ring.radius, 1, tilt)
          faces.push({ front, back, across, down, ring, glyph })
        }
      }
      faces.sort((a, b) => a.front.z - b.front.z)
      for (const { front, back, across, down, ring, glyph } of faces) {
        const dx = front.x - back.x
        const dy = front.y - back.y
        const left = -glyph.width / 2 - padding
        const top = -letterSize * .59
        const ax = (across.x - front.x) * ring.scaleX
        const ay = (across.y - front.y) * ring.scaleX
        const bx = (down.x - front.x) * ring.scaleY
        const by = (down.y - front.y) * ring.scaleY
        const light = Math.max(0, Math.min(1, (front.z / ring.radius + .15) * 1.14))
        // Only edge-on letters need subpixel slices to keep their extrusion solid.
        const faceWidth = Math.abs(ax * by - ay * bx) / Math.hypot(bx, by)
        const spacing = Math.max(.55, faceWidth * sceneScale * 1.7)
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * sceneScale / spacing))
        ctx.save()
        for (let slice = 0; slice <= steps; slice++) {
          const progress = slice / steps
          ctx.setTransform(ax * sceneScale, ay * sceneScale, bx * sceneScale, by * sceneScale,
            canvas.width / 2 + (back.x + dx * progress) * sceneScale,
            canvas.height / 2 + (back.y + dy * progress) * sceneScale)
          ctx.drawImage(glyph.edge, left, top)
        }
        ctx.globalAlpha = .10 + .90 * light
        ctx.drawImage(glyph.image, left, top)
        ctx.restore()
      }
      if (haloContext) {
        haloContext.clearRect(0, 0, halo.width, halo.height)
        haloContext.drawImage(canvas, 0, 0, halo.width, halo.height)
      }
      canvas.dataset.ready = ""
    }

    function tick(time) {
      draw(time)
      if (motion.matches && !document.hidden) frame = requestAnimationFrame(tick)
    }
    function refresh() {
      cancelAnimationFrame(frame)
      if (document.hidden) return
      const bounds = canvas.getBoundingClientRect()
      const density = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(bounds.width * density))
      canvas.height = Math.max(1, Math.round(bounds.height * density))
      halo.width = Math.max(1, Math.round(canvas.width / 6))
      halo.height = Math.max(1, Math.round(canvas.height / 6))
      sceneScale = Math.min(canvas.width / 488, canvas.height / 265)
      tick(performance.now())
    }
    function point(event) {
      if (!motion.matches || event.pointerType !== "mouse") return
      target.x = event.clientX / window.innerWidth * 2 - 1
      target.y = event.clientY / window.innerHeight * 2 - 1
    }
    refresh()
    const resize = new ResizeObserver(refresh)
    resize.observe(canvas)
    document.fonts.ready.then(() => {
      if (disposed) return
      artwork = rings.map(makeRing)
      refresh()
    })
    motion.addEventListener("change", refresh)
    document.addEventListener("visibilitychange", refresh)
    window.addEventListener("pointermove", point, { passive: true })
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      motion.removeEventListener("change", refresh)
      document.removeEventListener("visibilitychange", refresh)
      window.removeEventListener("pointermove", point)
    }
  }, [])

  return (
    <div className="neon-signature" aria-hidden="true">
      <canvas className="neon-signature-halo" ref={haloRef} />
      <canvas className="neon-signature-art" ref={canvasRef} />
      <span className="neon-signature-fallback">Melih Şentürk</span>
    </div>
  )
}
