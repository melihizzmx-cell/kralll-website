import { useEffect, useRef } from "react"
import { initAmbientAudio } from "../lib/ambientAudio"

export default function AmbientAudio() {
  const ref = useRef(null)
  useEffect(() => initAmbientAudio(ref.current), [])
  return <audio ref={ref} src="/audio/portfolio-ambient-loop.mp3" loop preload="none" aria-hidden="true" />
}
