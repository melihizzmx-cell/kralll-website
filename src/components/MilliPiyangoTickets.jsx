import { useEffect, useRef } from "react"
import { Play } from "lucide-react"

const media = "/behance/milli-piyango"
const artwork = `${media}/biletler/galano.svg`

// Galano Grotesque outlines, measured in thousandths of an em.
const widths = {
  brand: 5680, back: 4410,
  thanks: 4918, thanks2: 5444, time25: 2663,
  dreams: 6439, dreams2: 6459, time20: 2762,
}

export function TicketMark({ name, label }) {
  return (
    <svg className="mp-ticket-mark" viewBox={`0 0 ${widths[name]} 1030`}
      style={{ width: `${widths[name] / 1000}em` }} role={label ? "img" : undefined}
      aria-label={label} aria-hidden={!label}>
      <use href={`${artwork}#${name}`} width="100%" height="100%" />
    </svg>
  )
}

const tickets = {
  "milli-piyango-rakamlar": { clip: "rakamlar/gecit", title: "thanks", seconds: 25, code: "code1" },
  "milli-piyango-yilbasi": { clip: "biletler/yelpaze", title: "dreams", seconds: 20, code: "code2" },
}

export function MilliPiyangoTickets({ projects, active, onOpen }) {
  const playing = useRef(null)

  function stop(video = playing.current) {
    if (!video || playing.current !== video) return
    playing.current = null
    video.pause()
    if (video.readyState) video.currentTime = 0
  }

  useEffect(() => {
    if (!active) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const reset = () => stop()
    document.addEventListener("visibilitychange", reset)
    reduced.addEventListener("change", reset)
    return () => {
      document.removeEventListener("visibilitychange", reset)
      reduced.removeEventListener("change", reset)
      stop()
    }
  }, [active])

  function preview(event) {
    if (!active || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (event.type === "focus") {
      if (!event.currentTarget.matches(":focus-visible")) return
    } else if (event.pointerType === "touch" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return
    }
    const video = event.currentTarget.querySelector("video")
    if (!video || playing.current === video) return
    stop()
    playing.current = video
    video.play().catch(() => stop(video))
  }

  function leave(event) {
    stop(event.currentTarget.querySelector("video"))
  }

  return projects.map(project => {
    const ticket = tickets[project.id]
    const open = event => onOpen(event, project)
    if (!ticket) return <button key={project.id} type="button" className="discovery-menu-link" onClick={open}>{project.campaignTitle}</button>
    const { clip, title, seconds, code } = ticket
    return (
      <button key={project.id} type="button" className="mp-ticket" data-film={title} data-ticket={project.id}
        aria-label={`${project.campaignTitle}, ${seconds} saniye`}
        onPointerEnter={preview} onPointerLeave={leave} onFocus={preview} onBlur={leave} onClick={open}>
        <span className="mp-ticket-still">
          <video src={`${media}/${clip}.mp4`} poster={`${media}/${clip}.webp`} aria-hidden="true"
            muted loop playsInline preload="none" />
        </span>
        <span className="mp-ticket-details">
          <span className="mp-ticket-name">
            <TicketMark name={title} />
            <TicketMark name={`${title}2`} />
          </span>
          <span className="mp-ticket-duration">
            <Play fill="currentColor" strokeWidth={0} aria-hidden="true" />
            <TicketMark name={`time${seconds}`} />
          </span>
        </span>
        <span className="mp-ticket-stub" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M6 26 26 6M6.5 6H26v19.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 58 18" fill="currentColor"><use href={`${artwork}#${code}`} width="100%" height="100%" /></svg>
        </span>
      </button>
    )
  })
}
