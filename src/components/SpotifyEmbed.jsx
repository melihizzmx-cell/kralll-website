import { useEffect, useRef, useState } from "react"

const playlistId = "678TRWNE8ga93JSPno3nMl"
export const playlistUrl = `https://open.spotify.com/playlist/${playlistId}`
export const playlistTitle = "VIBES ONLY 🪩✨"

const embedTitle = `${playlistTitle} · Spotify oynatıcısı`
const embedHeight = 152
let apiPromise

function loadSpotifyApi() {
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve) => {
    const script = document.createElement("script")
    // Spotify's loader fetches a second script. A blocker can interrupt either.
    const timeout = window.setTimeout(() => resolve(null), 5000)
    const finish = (api) => {
      window.clearTimeout(timeout)
      resolve(api)
    }
    window.onSpotifyIframeApiReady = finish
    script.onerror = () => finish(null)
    script.src = "https://open.spotify.com/embed/iframe-api/v1"
    script.async = true
    document.head.appendChild(script)
  })
  return apiPromise
}

export default function SpotifyEmbed({ onPlayingChange, pausedForVideo }) {
  const host = useRef(null)
  const controller = useRef(null)
  const videoActive = useRef(pausedForVideo)
  const onPlayback = useRef(onPlayingChange)
  const [mode, setMode] = useState("loading")

  useEffect(() => {
    onPlayback.current = onPlayingChange
  }, [onPlayingChange])

  useEffect(() => {
    videoActive.current = pausedForVideo
    if (pausedForVideo) {
      controller.current?.pause()
      onPlayback.current(false)
    }
  }, [pausedForVideo])

  useEffect(() => {
    let active = true
    const element = host.current

    function updatePlayback(playing) {
      if (!active) return
      if (playing && videoActive.current) controller.current?.pause()
      onPlayback.current(playing && !videoActive.current)
    }

    function usePlainEmbed() {
      if (!active) return
      controller.current?.destroy()
      controller.current = null
      element.replaceChildren()
      onPlayback.current(false)
      setMode("plain")
    }

    loadSpotifyApi().then((api) => {
      if (!active) return
      if (!api) return usePlainEmbed()
      // The SDK replaces this node. React retains ownership of its parent.
      const mountPoint = document.createElement("div")
      element.appendChild(mountPoint)
      api.createController(mountPoint, {
        uri: `spotify:playlist:${playlistId}`,
        width: "100%",
        height: embedHeight,
      }, (player) => {
        if (!active) {
          player.destroy()
          return
        }
        controller.current = player
        element.querySelector("iframe")?.setAttribute("title", embedTitle)
        player.addListener("playback_started", () => updatePlayback(true))
        player.addListener("playback_update", ({ data }) => {
          updatePlayback(data.isPaused === false && !data.isBuffering)
        })
        if (videoActive.current) player.pause()
        setMode("controlled")
      })
    }).catch(usePlainEmbed)

    return () => {
      active = false
      controller.current?.destroy()
      controller.current = null
      element.replaceChildren()
      onPlayback.current(false)
    }
  }, [])

  return (
    <div className="spotify-embed" style={{ minHeight: embedHeight }}>
      {mode === "loading" && <p role="status">Spotify yükleniyor…</p>}
      <div ref={host} />
      {mode === "plain" && (pausedForVideo
        ? <p role="status">Video duraklatıldığında müziği buradan başlatabilirsin.</p>
        : <iframe
            title={embedTitle}
            src={`https://open.spotify.com/embed/playlist/${playlistId}`}
            width="100%"
            height={embedHeight}
            style={{ border: 0 }}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />)}
    </div>
  )
}
