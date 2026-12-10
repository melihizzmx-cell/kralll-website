let player = null
let enabled = false
let audibleMedia = 0

function syncPlayback() {
  if (!player) return
  if (enabled && audibleMedia === 0 && !document.hidden) {
    player.play().catch(() => {})
  } else {
    player.pause()
  }
}

export function setAmbientEnabled(value) {
  enabled = value
  syncPlayback()
}

export function initAmbientAudio(element) {
  player = element
  player.volume = 0.08
  document.addEventListener("visibilitychange", syncPlayback)
  return () => {
    document.removeEventListener("visibilitychange", syncPlayback)
    element.pause()
    player = null
  }
}

export function notifyAudibleMediaStart() {
  audibleMedia += 1
  syncPlayback()
}

export function notifyAudibleMediaStop() {
  audibleMedia = Math.max(0, audibleMedia - 1)
  syncPlayback()
}
