"use client"

import { MeshGradient } from "@paper-design/shaders-react"
import { motion, useSpring } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"
import "./shader-svg.css"

const palette = ["#FFB3D9", "#87CEEB", "#4A90E2", "#2C3E50", "#1A1A2E"]
const silhouette = "M230.809 115.385V249.411C230.809 269.923 214.985 287.282 194.495 288.411C184.544 288.949 175.364 285.718 168.26 280C159.746 273.154 147.769 273.461 139.178 280.23C132.638 285.384 124.381 288.462 115.379 288.462C106.377 288.462 98.1451 285.384 91.6055 280.23C82.912 273.385 70.9353 273.385 62.2415 280.23C55.7532 285.334 47.598 288.411 38.7246 288.462C17.4132 288.615 0 270.667 0 249.359V115.385C0 51.6667 51.6756 0 115.404 0C179.134 0 230.809 51.6667 230.809 115.385Z"
const eyeSpring = { stiffness: 150, damping: 15 }
const limitGaze = (value: number) => Math.max(-8, Math.min(8, value))

let webGLAvailable: boolean | undefined

function canRenderMesh() {
  if (webGLAvailable === undefined) {
    // Paper creates its context asynchronously. Some browsers expose WebGL2
    // even when context creation is disabled in their settings.
    const gl = document.createElement("canvas").getContext("webgl2", { antialias: false })
    webGLAvailable = Boolean(gl)
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
  }
  return webGLAvailable
}

export function MeshGradientSVG({ cursor = false }: { cursor?: boolean } = {}) {
  const svg = useRef<SVGSVGElement>(null)
  const id = useId()
  const clipId = `ghost-clip-${id}`
  const gradientId = `ghost-gradient-${id}`
  const [showMesh, setShowMesh] = useState(false)
  const x = useSpring(0, eyeSpring)
  const y = useSpring(0, eyeSpring)

  useEffect(() => {
    const element = svg.current
    if (!element) return
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let idle = 0
    let contextLost = false

    function resetGaze() {
      x.set(0)
      y.set(0)
    }

    function updateMotion() {
      setShowMesh(!preference.matches && !contextLost && canRenderMesh())
      if (preference.matches) {
        x.jump(0)
        y.jump(0)
      }
    }

    function lostContext() {
      contextLost = true
      setShowMesh(false)
    }

    function follow(event: PointerEvent) {
      if (!event.isPrimary || preference.matches) return
      if (cursor) {
        x.set(limitGaze(event.movementX * 1.5))
        y.set(limitGaze(event.movementY * 1.5))
        window.clearTimeout(idle)
        idle = window.setTimeout(resetGaze, 160)
      } else {
        const box = svg.current!.getBoundingClientRect()
        x.set(limitGaze((event.clientX - box.left - box.width / 2) * .08))
        y.set(limitGaze((event.clientY - box.top - box.height / 2) * .08))
      }
    }

    updateMotion()
    preference.addEventListener("change", updateMotion)
    element.addEventListener("webglcontextlost", lostContext, true)
    window.addEventListener("pointermove", follow, { passive: true })
    return () => {
      window.clearTimeout(idle)
      preference.removeEventListener("change", updateMotion)
      element.removeEventListener("webglcontextlost", lostContext, true)
      window.removeEventListener("pointermove", follow)
    }
  }, [cursor, x, y])

  return (
    <div className={cursor ? "mesh-ghost mesh-ghost--cursor" : "mesh-ghost"}>
      <svg ref={svg} width="231" height="289" viewBox="0 0 231 289"
        role={cursor ? undefined : "img"} aria-label={cursor ? undefined : "Renkli hayalet"}
        aria-hidden={cursor || undefined} focusable="false">
        <defs>
          <clipPath id={clipId}><path d={silhouette} /></clipPath>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2=".85">
            {palette.map((color, index) => <stop key={color} offset={index / (palette.length - 1)} stopColor={color} />)}
          </linearGradient>
        </defs>
        <path d={silhouette} fill={`url(#${gradientId})`} />
        {showMesh && (
          <foreignObject width="231" height="289" clipPath={`url(#${clipId})`}>
            <MeshGradient colors={palette} width="100%" height="100%" speed={1}
              maxPixelCount={cursor ? 6000 : undefined} />
          </foreignObject>
        )}
        <motion.g style={{ x, y }} fill="#161628">
          <ellipse className="mesh-ghost__eye" cx="80" cy="120" rx="20" ry="30" />
          <ellipse className="mesh-ghost__eye" cx="150" cy="120" rx="20" ry="30" />
        </motion.g>
      </svg>
    </div>
  )
}
