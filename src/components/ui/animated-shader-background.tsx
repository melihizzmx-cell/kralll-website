"use client"

import { useEffect, useRef } from "react"
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three"

const vertexShader = `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = `
  uniform float iTime;
  uniform vec2 iResolution;

  float rand(vec2 n) {
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 ip = floor(p);
    vec2 u = fract(p);
    u = u * u * (3.0 - 2.0 * u);
    float res = mix(
      mix(rand(ip), rand(ip + vec2(1.0, 0.0)), u.x),
      mix(rand(ip + vec2(0.0, 1.0)), rand(ip + vec2(1.0, 1.0)), u.x), u.y
    );
    return res * res;
  }

  float fbm(vec2 x) {
    float v = 0.0;
    float a = 0.3;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 3; ++i) {
      v += a * noise(x);
      x = rot * x * 2.0 + vec2(100.0);
      a *= 0.4;
    }
    return v;
  }

  void main() {
    vec2 shake = vec2(sin(iTime * 1.2), cos(iTime * 2.1)) * 0.005;
    vec2 p = (gl_FragCoord.xy + (shake - 0.5) * iResolution) / iResolution.y * mat2(6.0, -4.0, 4.0, 6.0);
    float f = 2.0 + fbm(p + vec2(iTime * 5.0, 0.0)) * 0.5;
    vec3 light = vec3(0.0);
    for (int layer = 0; layer < 35; ++layer) {
      float i = float(layer);
      vec2 v = p + cos(i * i + (iTime + p.x * 0.08) * 0.025 + i * vec2(13.0, 11.0)) * 3.5
        + vec2(sin(iTime * 3.0 + i), cos(iTime * 3.5 - i)) * 0.003;
      float tailNoise = fbm(v + vec2(iTime * 0.5, i)) * 0.3 * (1.0 - i / 35.0);
      vec3 color = vec3(
        0.1 + 0.3 * sin(i * 0.2 + iTime * 0.4),
        0.3 + 0.5 * cos(i * 0.3 + iTime * 0.5),
        0.7 + 0.3 * sin(i * 0.4 + iTime * 0.3)
      );
      float distanceToFilament = max(length(max(v, vec2(v.x * f * 0.015, v.y * 1.5))), 0.0001);
      float weight = smoothstep(0.0, 1.0, i / 35.0) * 0.6;
      light += color * exp(sin(i * i + iTime * 0.8)) * (1.0 + tailNoise * 0.8) * weight / distanceToFilament;
    }
    gl_FragColor = vec4(tanh(pow(max(light / 100.0, 0.0), vec3(1.6))) * 1.5, 1.0);
  }
`

export function AnimatedShaderBackground({ paused = false }: { paused?: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(paused)
  const syncPlayback = useRef<(() => void) | null>(null)

  useEffect(() => {
    pausedRef.current = paused
    syncPlayback.current?.()
  }, [paused])

  useEffect(() => {
    const host = container.current!
    const canvas = document.createElement("canvas")
    let renderer: WebGLRenderer
    try {
      const context = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false })
      if (!context) return
      renderer = new WebGLRenderer({ canvas, context })
    } catch {
      return
    }

    canvas.style.cssText = "display:block;width:100%;height:100%;visibility:hidden"
    host.append(canvas)
    const geometry = new PlaneGeometry(2, 2)
    const uniforms = { iTime: { value: 0 }, iResolution: { value: new Vector2() } }
    const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false })
    const scene = new Scene()
    const quad = new Mesh(geometry, material)
    quad.frustumCulled = false
    scene.add(quad)
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 2)
    camera.position.z = 1

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let previousTime: number | null = null
    let lost = false
    let budgetScale = 1
    let slowFrames = 0
    renderer.debug.onShaderError = () => { lost = true }

    function draw(time: number) {
      frame = 0
      if (previousTime !== null && !motion.matches) {
        const delta = time - previousTime
        uniforms.iTime.value += delta / 1000
        // A missed frame on its own should not lower the image quality.
        slowFrames = delta > 25 ? slowFrames + 1 : Math.max(0, slowFrames - 2)
        if (slowFrames >= 8 && budgetScale > 0.2) {
          budgetScale = Math.max(0.2, budgetScale * 0.55)
          slowFrames = 0
          resizeBuffer()
        }
      }
      previousTime = time
      renderer.render(scene, camera)
      if (lost) {
        canvas.style.visibility = "hidden"
        host.removeAttribute("data-ready")
        return
      }
      if (canvas.style.visibility === "hidden") {
        canvas.style.visibility = "visible"
        host.setAttribute("data-ready", "")
      }
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }

    function resizeBuffer() {
      const { clientWidth: width, clientHeight: height } = host
      if (!width || !height) return
      // Limit fragment work on large and high-DPI displays. The CSS canvas
      // still covers its container; coordinates use the actual raster size.
      const budget = Math.min(width, height) <= 600 ? 240_000 : 480_000
      const scale = Math.min(window.devicePixelRatio || 1, Math.sqrt(budget * budgetScale / (width * height)))
      const w = Math.max(1, Math.floor(width * scale))
      const h = Math.max(1, Math.floor(height * scale))
      if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
      renderer.getDrawingBufferSize(uniforms.iResolution.value)
    }

    function refresh() {
      cancelAnimationFrame(frame)
      previousTime = null
      slowFrames = 0
      if (lost || pausedRef.current || document.hidden || !host.clientWidth || !host.clientHeight) return
      resizeBuffer()
      frame = requestAnimationFrame(draw)
    }

    function contextLost(event: Event) {
      event.preventDefault()
      lost = true
      canvas.style.visibility = "hidden"
      host.removeAttribute("data-ready")
      refresh()
    }

    function contextRestored() {
      lost = false
      refresh()
    }

    syncPlayback.current = refresh
    const resize = new ResizeObserver(refresh)
    resize.observe(host)
    motion.addEventListener("change", refresh)
    document.addEventListener("visibilitychange", refresh)
    canvas.addEventListener("webglcontextlost", contextLost)
    canvas.addEventListener("webglcontextrestored", contextRestored)
    refresh()
    return () => {
      syncPlayback.current = null
      cancelAnimationFrame(frame)
      resize.disconnect()
      motion.removeEventListener("change", refresh)
      document.removeEventListener("visibilitychange", refresh)
      canvas.removeEventListener("webglcontextlost", contextLost)
      canvas.removeEventListener("webglcontextrestored", contextRestored)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      host.removeAttribute("data-ready")
    }
  }, [])

  return <div ref={container} className="animated-shader-background" aria-hidden="true"
    style={{ width: "100%", height: "100%", pointerEvents: "none" }} />
}

export default AnimatedShaderBackground
