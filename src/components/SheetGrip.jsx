import { useLayoutEffect, useRef } from "react"

export default function SheetGrip({ onDismiss }) {
  const drag = useRef(null)

  function reset() {
    const current = drag.current
    if (!current) return
    current.panel.removeAttribute("data-pulling")
    current.panel.style.removeProperty("--sheet-pull")
    drag.current = null
  }

  useLayoutEffect(() => reset, [])

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return
    const panel = event.currentTarget.closest("dialog")
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, panel }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event) {
    const current = drag.current
    if (!current || event.pointerId !== current.id) return
    const dy = event.clientY - current.y
    if (!current.panel.hasAttribute("data-pulling")) {
      if (Math.abs(dy) < 6 && Math.abs(event.clientX - current.x) < 6) return
      if (dy <= Math.abs(event.clientX - current.x)) {
        reset()
        return
      }
      current.panel.setAttribute("data-pulling", "")
    }
    current.panel.style.setProperty("--sheet-pull", `${Math.max(0, dy)}px`)
  }

  function end(event) {
    const current = drag.current
    if (!current || event.pointerId !== current.id) return
    const threshold = Math.min(88, Math.max(52, current.panel.offsetHeight * .22))
    if (current.panel.hasAttribute("data-pulling") && event.currentTarget.getClientRects().length
      && event.clientY - current.y >= threshold) {
      // Keep the release position until navigation starts the native dialog exit.
      current.id = null
      current.panel.removeAttribute("data-pulling")
      onDismiss()
      return
    }
    reset()
  }

  function cancel(event) {
    if (drag.current?.id === event.pointerId) reset()
  }

  return (
    <div className="discovery-grip" aria-hidden="true"
      onPointerDown={start} onPointerMove={move} onPointerUp={end}
      onPointerCancel={cancel} onLostPointerCapture={cancel} />
  )
}
