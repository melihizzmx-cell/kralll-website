import { useSyncExternalStore } from "react"

let audibleCount = 0
const listeners = new Set()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAudibleMedia() {
  return useSyncExternalStore(subscribe, () => audibleCount > 0)
}

export function notifyAudibleMediaStart() {
  audibleCount += 1
  if (audibleCount === 1) listeners.forEach(listener => listener())
}

export function notifyAudibleMediaStop() {
  if (audibleCount === 0) return
  audibleCount -= 1
  if (audibleCount === 0) listeners.forEach(listener => listener())
}
