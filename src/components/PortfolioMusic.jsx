import { useLayoutEffect, useRef } from "react"
import { ArrowUpRight, X } from "lucide-react"
import { useAudibleMedia } from "../lib/audibleMedia"
import MusicGlyph from "./MusicGlyph"
import SpotifyEmbed, { playlistTitle, playlistUrl } from "./SpotifyEmbed"

export default function PortfolioMusic({ open, playing, onPlayingChange, showLauncher, onOpen, onClose, trigger }) {
  const panel = useRef(null)
  const pausedForVideo = useAudibleMedia()

  useLayoutEffect(() => {
    const dialog = panel.current
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) {
      dialog.close()
      if (trigger.current?.checkVisibility?.()) trigger.current.focus({ preventScroll: true })
    }
  }, [open, trigger])

  const label = playing ? "Müzik çalıyor · Spotify oynatıcısını aç" : "Spotify oynatıcısını aç"
  return (
    <>
      {showLauncher && (
        <button className="music-launcher" type="button" onClick={onOpen}
          title={label} aria-label={label} aria-haspopup="dialog" aria-controls="portfolio-music">
          <MusicGlyph playing={playing} />
        </button>
      )}
      <dialog ref={panel} className="music-dialog" id="portfolio-music" aria-labelledby="music-panel-title"
        onCancel={event => { event.preventDefault(); onClose() }}
        onClick={event => { if (event.target === event.currentTarget) onClose() }}>
        <div className="music-panel">
          <header className="music-header">
            <h2 className="music-title" id="music-panel-title"><MusicGlyph playing={playing} />{playlistTitle}</h2>
            <button className="music-close" type="button" aria-label="Oynatıcıyı kapat" onClick={onClose}>
              <X aria-hidden="true" />
            </button>
          </header>
          <div className="music-embed">
            {open !== null && <SpotifyEmbed onPlayingChange={onPlayingChange} pausedForVideo={pausedForVideo} />}
          </div>
          <a className="music-external" href={playlistUrl} target="_blank" rel="noopener noreferrer">
            Spotify’da aç <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </dialog>
    </>
  )
}
