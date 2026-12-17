import { useState } from "react"
import { Pause, Play, Snowflake } from "lucide-react"
import { useAudibleMedia } from "../lib/audibleMedia"
import { useCaseVideoAutoplay } from "../lib/useCaseVideoAutoplay"
import CaseChapterNav from "./CaseChapterNav"
import "../styles/rakamlar-case.css"

const media = "/behance/milli-piyango/rakamlar"

// Keep the Galano Grotesque lettering intact without requiring a locally installed font.
function Lettering({ name, text, width, height }) {
  return (
    <svg className="mp-lettering" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text}>
      <use href={`${media}/galano.svg#${name}`} width={width} height={height} />
    </svg>
  )
}

const chapters = [
  { id: "opening", label: <Lettering name="opening" text="Açılış" width={2513} height={895} /> },
  { id: "film", label: <Lettering name="play" text="Film" width={1901} height={730} /> },
  { id: "visuals", label: <Lettering name="scenes" text="Sahneler" width={4205} height={744} /> },
]

function Lights() {
  return (
    <svg className="mp-lights" viewBox="0 0 1200 100" fill="none" aria-hidden="true">
      {[0, 400, 800].map(left => (
        <g key={left} transform={`translate(${left} 0)`}>
          <path d="M0 -6 Q200 120 400 -6" stroke="#ffca89" strokeOpacity=".56" />
          {Array.from({ length: 13 }, (_, i) => {
            const t = (i + 0.5) / 13
            return <path key={i} fill="#fff3b6" transform={`translate(${400*t} ${252*t*(1-t)-6}) rotate(${(t-.5)*44})`}
              d="M0 -2 2 4 8 4 3 8 5 14 0 10 -5 14 -3 8 -8 4 -2 4Z" />
          })}
        </g>
      ))}
    </svg>
  )
}

function Loop({ clip }) {
  const audible = useAudibleMedia()
  const [autoplay, setAutoplay] = useState(true)
  const ref = useCaseVideoAutoplay({ autoplay: autoplay && !audible })
  const [playing, setPlaying] = useState(false)

  function toggle() {
    if (playing) {
      setAutoplay(false)
      ref.current.pause()
    } else {
      ref.current.play().catch(() => {})
    }
  }

  return (
    <>
      <video ref={ref} muted loop playsInline preload="none" src={clip.src} poster={clip.poster}
        aria-label={clip.alt} width={clip.width} height={clip.height}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button className="mp-toggle" type="button"
        aria-label={`${clip.alt} ${playing ? "Döngüyü duraklat" : "Döngüyü oynat"}`}
        onClick={toggle}>
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
    </>
  )
}

export default function RakamlarCase({ project, scrollRef }) {
  const [film, parade, ...scenes] = project.gallery.items
  const player = useCaseVideoAutoplay({ autoplay: false })
  const [started, setStarted] = useState(false)

  function playFrom(seconds) {
    const video = player.current
    const root = scrollRef.current
    const bar = root.querySelector(".pd-nav").offsetHeight
    const top = video.getBoundingClientRect().top
    const heading = top - video.closest("section").getBoundingClientRect().top
    const space = Math.max(0, (root.clientHeight - bar - video.clientHeight) / 2)
    root.scrollTop += top - root.getBoundingClientRect().top - bar - Math.min(heading, space)
    video.currentTime = seconds
    video.focus({ preventScroll: true })
    video.play().catch(() => setStarted(true))
  }

  return (
    <>
      <CaseChapterNav chapters={chapters} scrollRootRef={scrollRef}
        onJump={id => { if (id !== "film") player.current.pause() }} />
      <header id="pd-opening" className="mp-stage">
        <div className="mp-parade"><Loop clip={parade} /></div>
        <Lights />
        <div className="mp-snow" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => <Snowflake key={i} strokeWidth={1.3} />)}
        </div>
        <div className="mp-intro">
          <img src={`${media}/logo.webp`} alt={project.brand} width="660" height="140" />
          <h2 id="pd-title" aria-label={project.campaignTitle}>
            <Lettering name="milyonlara" text="Milyonlara" width={4826} height={942} />
            <Lettering name="tesekkurler" text="Teşekkürler" width={5467} height={920} />
          </h2>
          <button className="mp-watch" type="button" onClick={() => playFrom(0)}>
            <Play size={17} fill="currentColor" />
            <Lettering name="izle" text="Filmi izle" width={4049} height={752} />
          </button>
        </div>
      </header>

      <section id="pd-film" className="mp-screen" aria-labelledby="mp-film-heading">
        <h3 id="mp-film-heading">
          <Lettering name="film" text="Kampanya filmi" width={7316} height={921} />
        </h3>
        <div className="mp-player">
          <video ref={player} src={film.src} poster={film.poster} preload="none" playsInline
            aria-label={film.alt} controls={started} tabIndex={started ? 0 : -1}
            width={film.width} height={film.height} onPlaying={() => setStarted(true)} />
          {!started && <button type="button" aria-label="Kampanya filmini oynat" onClick={() => playFrom(0)}>
            <span><Play size={28} fill="currentColor" /></span>
          </button>}
        </div>
      </section>

      <section id="pd-visuals" className="mp-reel" aria-labelledby="mp-scenes-heading">
        <h3 id="mp-scenes-heading">
          <Lettering name="sahneler" text="Filmden sahneler" width={7877} height={766} />
        </h3>
        <div className="mp-strip">
          {scenes.map(clip => (
            <div className="mp-scene" key={clip.src}>
              <Loop clip={clip} />
              <button className="mp-seek" type="button" onClick={() => playFrom(clip.start)}
                aria-label={`Filmi ${clip.start}. saniyeden oynat`}>
                <span>
                  <Play size={13} fill="currentColor" />
                  <Lettering name={`tag-${clip.start}`} text={`00:${String(clip.start).padStart(2, "0")}`} width={2720} height={708} />
                </span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
