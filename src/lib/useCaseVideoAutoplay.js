import { useEffect, useRef } from "react"
import { notifyAudibleMediaStart, notifyAudibleMediaStop } from "./audibleMedia"

export function useCaseVideoAutoplay({ autoplay = true } = {}) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let audible = false

    function syncSound() {
      const next = !video.paused && !video.ended && !video.muted && video.volume > 0
      if (next === audible) return
      audible = next
      if (audible) notifyAudibleMediaStart()
      else notifyAudibleMediaStop()
    }
    function updatePlayback() {
      if (!visible || document.hidden || (autoplay && reduced.matches)) video.pause()
      else if (autoplay) video.play().catch(() => {})
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5
      updatePlayback()
    }, { threshold: 0.5 })
    const events = ["playing", "pause", "ended", "volumechange"]
    events.forEach((name) => video.addEventListener(name, syncSound))
    observer.observe(video)
    reduced.addEventListener("change", updatePlayback)
    document.addEventListener("visibilitychange", updatePlayback)
    return () => {
      observer.disconnect()
      reduced.removeEventListener("change", updatePlayback)
      document.removeEventListener("visibilitychange", updatePlayback)
      events.forEach((name) => video.removeEventListener(name, syncSound))
      video.pause()
      if (audible) notifyAudibleMediaStop()
    }
  }, [autoplay])

  return videoRef
}
