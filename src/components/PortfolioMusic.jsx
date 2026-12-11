import { useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, X } from "lucide-react"
import { useAudibleMedia } from "../lib/audibleMedia"
import { useSpotifyTrack } from "../lib/useSpotifyTrack"
import MusicBackdrop from "./MusicBackdrop"
import MusicGlyph from "./MusicGlyph"
import SpotifyEmbed, { playlistTitle, playlistUrl } from "./SpotifyEmbed"

export default function PortfolioMusic({ open, playing, onPlayingChange, showLauncher, onOpen, onClose, trigger }) {
  const panel = useRef(null)
  const pausedForVideo = useAudibleMedia()
  const [trackUri, setTrackUri] = useState(null)
  const track = useSpotifyTrack(open ? trackUri : null)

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
            <MusicBackdrop trackUri={trackUri} coverUrl={track?.coverUrl} playing={playing} open={open === true} />
            <div className="music-record">
              {track?.coverUrl ? <img className="music-record-cover" src={track.coverUrl} width="64" height="64" alt="" />
                : <span className="music-record-symbol" aria-hidden="true"><MusicGlyph playing={playing} /></span>}
              <div className="music-record-copy">
                <h2 className="music-title" id="music-panel-title">
                  {track ? <a href={track.url} target="_blank" rel="noopener noreferrer">{track.title}</a> : playlistTitle}
                </h2>
                {track && <p className="music-record-source"><MusicGlyph playing={playing} />{playlistTitle}</p>}
              </div>
            </div>
            <button className="music-close" type="button" aria-label="Oynatıcıyı kapat" onClick={onClose}>
              <X aria-hidden="true" />
            </button>
          </header>
          <div className="music-embed">
            {open !== null && <SpotifyEmbed onPlayingChange={onPlayingChange} onTrackChange={setTrackUri} pausedForVideo={pausedForVideo} />}
          </div>
          <a className="music-external" href={playlistUrl} target="_blank" rel="noopener noreferrer">
            Spotify’da aç <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </dialog>
    </>
  )
}
