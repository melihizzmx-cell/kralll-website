import PortfolioText from "./PortfolioText"
import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ArrowUpRight, Check, Copy } from "lucide-react"

export default function ContactPanelContent({ data }) {
  const [copyState, setCopyState] = useState("idle")
  const emailRef = useRef(null)
  const resetTimer = useRef(null)
  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email)
      setCopyState("copied")
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setCopyState("idle"), 1800)
    } catch {
      clearTimeout(resetTimer.current)
      // Select a single text node for the native copy command.
      flushSync(() => setCopyState("manual"))
      const selection = window.getSelection()
      if (selection && emailRef.current) {
        const range = document.createRange()
        range.selectNodeContents(emailRef.current)
        selection.removeAllRanges()
        selection.addRange(range)
      }
    }
  }

  return (
    <>
      <header className="section-heading">
        <h2 tabIndex={-1} id="section-title"><PortfolioText text={data.title} /></h2>
        <p className="section-lead"><PortfolioText text={data.description} /></p>
      </header>
      <div className="section-email">
        <a ref={emailRef} href={`mailto:${data.email}`}>
          {copyState === "manual" ? data.email : <PortfolioText text={data.email} />}
        </a>
        <button type="button" className="section-action" onClick={copyEmail}>
          {copyState === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <PortfolioText text={copyState === "copied" ? data.copyLabels.success : data.copyLabels.idle} />
        </button>
        <span className={copyState === "manual" ? "section-copy-help" : "sr-only"} role="status">
          {copyState === "copied" && "E-posta adresi kopyalandı."}
          {copyState === "manual" && <PortfolioText text="Seçili e-posta adresini cihazının kopyalama komutuyla kopyalayabilirsin." />}
        </span>
      </div>
      <ul className="section-links">
        {data.socials.map(({ label, url }) => (
          <li key={label}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <PortfolioText text={label} /> <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
