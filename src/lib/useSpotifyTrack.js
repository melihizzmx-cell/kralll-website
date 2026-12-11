import { useEffect, useState } from "react"

const tracks = new Map()
const trackPattern = /^spotify:track:([A-Za-z0-9]{22})$/

export function useSpotifyTrack(trackUri) {
  const [loaded, setLoaded] = useState(null)
  const trackId = trackUri?.match(trackPattern)?.[1]

  useEffect(() => {
    if (!trackId || tracks.has(trackUri)) return
    const request = new AbortController()
    const url = `https://open.spotify.com/track/${trackId}`
    const params = new URLSearchParams({ url })

    async function loadTrack() {
      try {
        const response = await fetch(`https://open.spotify.com/oembed?${params}`, {
          signal: request.signal,
          credentials: "omit",
        })
        if (!response.ok) return
        const { title, thumbnail_url: cover } = await response.json()
        if (!title || typeof title !== "string" || request.signal.aborted) return
        const track = {
          uri: trackUri,
          title,
          coverUrl: typeof cover === "string" && cover.startsWith("https://") ? cover : null,
          url,
        }
        tracks.set(trackUri, track)
        setLoaded(track)
      } catch {
        // The playlist's native controls also show the current track.
      }
    }
    loadTrack()
    return () => request.abort()
  }, [trackId, trackUri])

  return loaded?.uri === trackUri ? loaded : tracks.get(trackUri) ?? null
}
