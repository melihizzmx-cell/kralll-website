import { useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, X, ZoomIn, ZoomOut } from "lucide-react"
import "../styles/case-presentation.css"

export function useSlides(count, initial = 0) {
  const [index, select] = useState(initial)
  const touch = useRef(null)
  function step(delta) {
    select(current => (current + delta + count) % count)
  }
  const swipe = {
    onTouchStart(event) {
      touch.current = event.touches.length === 1 ? event.touches[0] : null
    },
    onTouchEnd(event) {
      const start = touch.current
      touch.current = null
      if (!start) return
      const end = event.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.max(44, Math.abs(end.clientY - start.clientY))) step(dx < 0 ? 1 : -1)
    },
  }
  return { index, select, step, swipe }
}

export default function CasePresentation({ title, items, initial, onDismiss, renderSlide, brief, source }) {
  const ref = useRef(null)
  const slide = useRef(null)
  const [zoom, setZoom] = useState(false)
  const { index, step, swipe } = useSlides(items.length, initial)
  const item = items[index]
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function move(delta) {
    setZoom(false)
    step(delta)
  }

  useLayoutEffect(() => {
    if (!zoom) return
    const area = slide.current
    area.focus({ preventScroll: true })
    // Open the written brief at the start of its first line.
    if (item !== brief?.item) {
      area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2
      area.scrollTop = (area.scrollHeight - area.clientHeight) / 2
    }
  }, [zoom, item, brief?.item])

  return (
    <dialog ref={ref} className="case-viewer" aria-label={title}
      onClick={event => { if (event.target === event.currentTarget) onDismiss() }}
      onCancel={event => { event.stopPropagation(); event.preventDefault(); onDismiss() }}
      onKeyDown={event => {
        event.stopPropagation()
        if (zoom && event.target === slide.current) return
        if (event.key === "ArrowRight") move(1)
        if (event.key === "ArrowLeft") move(-1)
      }}>
      <div className="case-tools">
        <a href={source ?? item.src} target="_blank" rel="noopener noreferrer">{source ? "Tam paftayı aç" : "Orijinali aç"} <ArrowUpRight size={16} /></a>
        <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? "Ekrana sığdır" : "Görseli yakınlaştır"}>
          {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
        </button>
        <button type="button" aria-label="Sunumu kapat" onClick={onDismiss}><X size={21} /></button>
      </div>
      <div ref={slide} className="case-slide" data-zoom={zoom} tabIndex={zoom ? 0 : undefined} {...(!zoom && swipe)}>
        {renderSlide ? renderSlide(item) : (
          <img src={item.src} width={item.width} height={item.height} alt={item.alt} draggable="false" />
        )}
        {!zoom && item === brief?.item && brief.content}
      </div>
      <div className="case-pager">
        <button type="button" aria-label="Önceki görsel" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
        <span aria-live="polite" aria-atomic="true">{index + 1} / {items.length}<span className="sr-only"> {item.alt}</span></span>
        <button type="button" aria-label="Sonraki görsel" onClick={() => move(1)}><ArrowRight size={20} /></button>
      </div>
    </dialog>
  )
}
