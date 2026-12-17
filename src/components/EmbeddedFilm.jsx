import { useLayoutEffect, useState } from "react"
import { ArrowUpRight, Play } from "lucide-react"
import { notifyAudibleMediaStart, notifyAudibleMediaStop } from "../lib/audibleMedia"

export default function EmbeddedFilm({ item, playRequested = false }) {
  const [clicked, setClicked] = useState(false)
  const started = clicked || playRequested
  // Playback inside a cross-origin project film belongs to its own player.
  useLayoutEffect(() => {
    if (!started) return
    notifyAudibleMediaStart()
    return notifyAudibleMediaStop
  }, [started])
  return (
    <div className="pd-embedded-film">
      {started ? (
        <iframe className="pd-film-player" src={item.src} title={item.alt} autoFocus
          style={{ aspectRatio: `${item.width} / ${item.height}` }}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
      ) : (
        <button className="pd-film-cover" type="button" onClick={() => setClicked(true)} aria-label={`Oynat: ${item.alt}`}>
          <img src={item.poster} alt="" width={item.width} height={item.height} loading="lazy" />
          <span><Play size={22} aria-hidden="true" /></span>
        </button>
      )}
      <a className="pd-watch-link" href={item.watchUrl} target="_blank" rel="noopener noreferrer">
        {item.watchLabel} <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  )
}
