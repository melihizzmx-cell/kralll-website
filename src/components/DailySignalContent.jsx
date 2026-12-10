import PortfolioText from "./PortfolioText"
import { useEffect, useMemo, useState } from "react"
import { dailySignalContent } from "../data/dailySignal"
import { generateDailySignal, getLocalDateKey, scheduleAtNextLocalMidnight } from "../lib/dailySignal"

export default function DailySignalContent({ data }) {
  const [date, setDate] = useState(() => getLocalDateKey())
  const [failedImage, setFailedImage] = useState(null)

  useEffect(() => scheduleAtNextLocalMidnight(() => setDate(getLocalDateKey())), [date])

  const signal = useMemo(() => generateDailySignal(date, dailySignalContent), [date])
  const dateLabel = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date))
  const rare = signal.rareEvent

  return (
    <>
      <header className="section-heading">
        <h2 tabIndex={-1} id="section-title"><PortfolioText text={data.title} /></h2>
      </header>
      <article className={`section-note daily-signal daily-signal--motion-${signal.motionVariant}`} style={{ "--signal-color": signal.color }}>
        <div className="section-note-meta">
          <time dateTime={date}><PortfolioText text={dateLabel} /></time>
          <span lang="en"><PortfolioText text={`Daily Signal №${signal.signalNumber}`} /></span>
        </div>
        <div className="daily-signal__divider" aria-hidden="true" />
        {(rare?.label || signal.word) && <h3 lang="en"><PortfolioText text={rare?.label ?? signal.word} /></h3>}
        {rare ? (
          rare.media && rare.poster && failedImage !== rare.poster && (
            <img src={rare.poster} alt="" className="section-note-media" onError={() => setFailedImage(rare.poster)} />
          )
        ) : (
          <>
            {signal.shortLine && (
              <div>
                <p className="section-label"><PortfolioText text="Günün frekansı" /></p>
                <p className="section-lead" lang="en"><PortfolioText text={signal.shortLine} /></p>
              </div>
            )}
            {signal.song && <p className="section-song"><PortfolioText text={[signal.song.title, signal.song.artist].filter(Boolean).join(" — ")} /></p>}
            {signal.image && <img className="section-note-media" src={signal.image} alt="" loading="lazy" />}
          </>
        )}
        <p className="section-note-caption"><PortfolioText text="Melih’in kişisel arşivinden günlük seçki." /></p>
      </article>
    </>
  )
}
