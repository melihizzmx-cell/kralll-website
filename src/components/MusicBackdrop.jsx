import { useLayoutEffect, useRef } from "react"
import "./music-backdrop.css"

// Dark fringe, midtone, highlight and a cool glint for each print.
const inks = [
  ["#71305a", "#f05645", "#ffcb54", "#6777f9"],
  ["#454992", "#a56cfe", "#ffa66b", "#55c3de"],
  ["#394e86", "#e34d71", "#ffbd60", "#87a4f1"],
  ["#4a437b", "#ea7263", "#ffd185", "#8e96ff"],
  ["#394779", "#58acbd", "#f5c35f", "#b76cc6"],
]

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const width = 384
const height = 152
const pitch = 3

function coverInks(image) {
  // Only sample colours. The printed contour is drawn independently of the cover.
  const sample = document.createElement("canvas")
  sample.width = sample.height = 24
  const ctx = sample.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(image, 0, 0, 24, 24)
  const pixels = ctx.getImageData(0, 0, 24, 24).data
  const hues = new Float32Array(24)
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i] / 255, g = pixels[i + 1] / 255, b = pixels[i + 2] / 255
    const high = Math.max(r, g, b), low = Math.min(r, g, b)
    const chroma = high - low
    if (chroma < .08 || pixels[i + 3] < 180) continue
    const sector = high === r ? (g - b) / chroma : high === g ? 2 + (b - r) / chroma : 4 + (r - g) / chroma
    const bin = Math.round(sector * 4 + 24) % 24
    hues[bin] += chroma * Math.sqrt(high)
  }
  const primary = hues.indexOf(Math.max(...hues))
  if (hues[primary] < 1) return null
  let secondary = -1
  for (let bin = 0; bin < hues.length; bin++) {
    const distance = Math.abs(bin - primary)
    if (distance < 3 || distance > 21 || hues[bin] < hues[primary] * .08) continue
    if (secondary < 0 || hues[bin] > hues[secondary]) secondary = bin
  }
  const h = primary * 15
  const accent = secondary < 0 ? h + 38 : secondary * 15
  return [
    `hsl(${h}, 45%, 31%)`, `hsl(${h}, 78%, 57%)`,
    `hsl(${accent}, 88%, 67%)`, `hsl(${accent + 42}, 67%, 65%)`,
  ]
}

function drawPrint(canvas, uri, coverColors) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  let seed = 2166136261
  for (const ch of uri ?? "vibes") seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0
  const phase = (seed % 1000) / 1000 * 2 * Math.PI
  const offset = ((seed >>> 12) % 100) / 100
  const colors = coverColors ?? inks[uri ? seed % inks.length : 0]
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.clearRect(0, 0, width, height)

  for (let row = 0; row * pitch < height; row++) {
    for (let col = 0; col * pitch < width; col++) {
      const x = (col + .5) * pitch / width
      const y = (row + .5) * pitch / height
      // Two folded bands and the gaps in their overlapping halftone screens.
      const crest = .16 + .18 * Math.sin(x * 5.6 + phase) + .08 * Math.cos(x * 11 - phase)
      const ridge = Math.exp(-((y - crest) ** 2) * 21)
      const echo = Math.exp(-((y - crest - .34) ** 2) * 73)
      const facets = .5 + .5 * Math.sin(x * (22 + offset * 12) + Math.sin(y * 11 + phase) * 1.7 + phase)
      const level = ridge * (.51 + .46 * facets) + echo * (.21 + .34 * facets)
      const threshold = (bayer[(row % 4) * 4 + col % 4] + .5) / 16
      if (level < .09 + threshold * .35) continue
      const cool = echo > ridge && Math.sin(x * 11 + phase) > -.3
      const ink = cool ? 3 : level > .73 ? 2 : level > .45 ? 1 : 0
      ctx.fillStyle = colors[ink]
      ctx.globalAlpha = Math.min(1, level * 1.4) * (1 - y * .6)
      ctx.beginPath()
      ctx.arc(x * width, y * height, .52 + Math.min(1, level) * .81, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

export default function MusicBackdrop({ trackUri, coverUrl, playing, open }) {
  const canvas = useRef(null)
  const drawn = useRef(null)
  useLayoutEffect(() => {
    if (!open) return
    const uri = trackUri || null
    if (drawn.current?.uri !== uri) {
      drawPrint(canvas.current, uri)
      drawn.current = { uri, cover: null }
    }
    if (!coverUrl || drawn.current.cover === coverUrl) return

    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => {
      try {
        const colors = coverInks(image)
        if (colors) drawPrint(canvas.current, uri, colors)
      } catch { /* A restricted image leaves the track's original ink palette in place. */ }
      drawn.current.cover = coverUrl
    }
    image.onerror = () => { drawn.current.cover = coverUrl }
    image.src = coverUrl
    return () => {
      image.onload = null
      image.onerror = null
    }
  }, [trackUri, coverUrl, open])

  return (
    <div className="music-backdrop" aria-hidden="true" data-playing={playing && open ? "" : undefined}>
      <canvas ref={canvas} width={width * 2} height={height * 2} />
    </div>
  )
}
