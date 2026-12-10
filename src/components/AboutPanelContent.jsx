import PortfolioText from "./PortfolioText"
import { ArrowUpRight } from "lucide-react"

export default function AboutPanelContent({ data, onOpenContact }) {
  return (
    <>
      <header className="section-heading">
        <p className="section-kicker"><PortfolioText text={data.title} /></p>
        <h2 tabIndex={-1} id="section-title" lang="en"><PortfolioText text={data.titleLines.join(" ")} /></h2>
      </header>
      <div className="section-prose" lang="en">
        {data.biography.map((paragraph) => <p key={paragraph}><PortfolioText text={paragraph} /></p>)}
      </div>
      <section className="section-block" aria-labelledby="about-timeline">
        <h3 className="section-label" id="about-timeline"><PortfolioText text="Kısa geçmiş" /></h3>
        <dl className="section-timeline" lang="en">
          {data.timeline.map(({ year, text }) => (
            <div key={year}>
              <dt><PortfolioText text={year} /></dt>
              <dd><PortfolioText text={text} /></dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="section-block" aria-labelledby="about-principles" lang="en">
        <h3 className="section-label" id="about-principles"><PortfolioText text={data.principlesTitle} /></h3>
        <ul className="section-principles">
          {data.principles.map(({ text }) => <li key={text}><PortfolioText text={text} /></li>)}
        </ul>
      </section>
      <section className="section-block" aria-labelledby="about-interests" lang="en">
        <h3 className="section-label" id="about-interests"><PortfolioText text={data.currentlyTitle} /></h3>
        <ul className="section-tags">
          {data.currentlyExploring.map((subject) => <li key={subject}><PortfolioText text={subject} /></li>)}
        </ul>
        <p className="section-availability"><PortfolioText text={data.statusLine} /></p>
      </section>
      <div className="section-footer">
        <p lang="en"><PortfolioText text={data.closingCta.line1} /></p>
        <button type="button" className="section-action" onClick={() => onOpenContact(data.closingCta.targetSection)}>
          <PortfolioText text="İletişime geç" /> <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </>
  )
}
