import { useEffect, useRef } from "react"
import "../styles/opening-reel.css"

const frames = [
  { src: "/previews/rail-ultrand.webp", focus: "50% 58%" },
  { src: "/monolit/DVBFVTOjY9i.webp", focus: "43% 48%" },
  { src: "/behance/eti-proetin/01.webp", focus: "48% 50%" },
  { src: "/monolit/DXHtCFKjfnd.webp", focus: "57% 57%" },
  { src: "/behance/iga-ai/03-poster.webp", focus: "49% 50%" },
  { src: "/behance/milli-piyango/03-biletten-hayale-poster.webp", focus: "54% 49%" },
  { src: "/monolit/DX9UAjLimaL.webp", focus: "57% 46%" },
  { src: "/behance/turknet-hiz-isteme/03-kampanya-filmi-poster.webp", focus: "56% 52%" },
]

export default function OpeningReel() {
  const reel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sync = () => reel.current?.toggleAttribute("data-hidden", document.hidden)
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [])

  return (
    <div ref={reel} className="opening-reel" aria-hidden="true">
      <div className="opening-reel__arc">
        {frames.map(({ src, focus }, index) => (
          <div key={src} className="opening-reel__frame" style={{
            animationDelay: `calc(var(--reel-period) * ${-((index / frames.length + 0.5) % 1)})`,
          }}>
            <img src={src} alt="" draggable={false} decoding="async" style={{ objectPosition: focus }} />
          </div>
        ))}
      </div>
    </div>
  )
}
