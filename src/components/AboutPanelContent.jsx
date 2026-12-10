import PortfolioTitle from "./PortfolioTitle"
import { ArrowUpRight } from "lucide-react"

export default function AboutPanelContent({ data, onOpenContact }) {
  return (
    <>
      <header className="section-heading">
        <p className="section-kicker">{data.title}</p>
        <h2 tabIndex={-1} id="section-title" lang="en"><PortfolioTitle text={data.titleLines.join(" ")} /></h2>
      </header>
      <div className="section-prose" lang="en">
        {data.biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <section className="section-block" aria-labelledby="about-timeline">
        <h3 className="section-label" id="about-timeline">Kısa geçmiş</h3>
        <dl className="section-timeline" lang="en">
          {data.timeline.map(({ year, text }) => (
            <div key={year}><dt>{year}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </section>
      <section className="section-block" aria-labelledby="about-principles" lang="en">
        <h3 className="section-label" id="about-principles">{data.principlesTitle}</h3>
        <ul className="section-principles">
          {data.principles.map(({ text }) => <li key={text}>{text}</li>)}
        </ul>
      </section>
      <section className="section-block" aria-labelledby="about-interests" lang="en">
        <h3 className="section-label" id="about-interests">{data.currentlyTitle}</h3>
        <ul className="section-tags">
          {data.currentlyExploring.map((subject) => <li key={subject}>{subject}</li>)}
        </ul>
        <p className="section-availability">{data.statusLine}</p>
      </section>
      <div className="section-footer">
        <p lang="en">{data.closingCta.line1}</p>
        <button type="button" className="section-action" onClick={() => onOpenContact(data.closingCta.targetSection)}>
          İletişime geç <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </>
  )
}
