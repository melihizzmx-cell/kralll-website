import { useEffect, useLayoutEffect, useState } from "react"

const key = "portfolio.textMotion"
const reducedMotion = "(prefers-reduced-motion: reduce)"

export function useTextMotion() {
  const [choice, setChoice] = useState(() => {
    try { return window.localStorage.getItem(key) } catch { return null }
  })
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotion).matches)

  useEffect(() => {
    const query = window.matchMedia(reducedMotion)
    function sync() { setReduced(query.matches) }
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  const enabled = choice === "on" || (choice !== "off" && !reduced)
  useLayoutEffect(() => {
    if (choice === "on" || choice === "off") document.documentElement.dataset.textMotion = choice
    return () => { delete document.documentElement.dataset.textMotion }
  }, [choice])

  function toggle() {
    const next = enabled ? "off" : "on"
    setChoice(next)
    try { window.localStorage.setItem(key, next) } catch { /* The choice still applies to this visit. */ }
  }
  return [enabled, toggle]
}
