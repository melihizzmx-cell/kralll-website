import PortfolioText from "./PortfolioText"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Check, Copy, MessageCircle } from "lucide-react"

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
      const selection = window.getSelection()
      if (selection && emailRef.current) {
        const range = document.createRange()
        range.selectNodeContents(emailRef.current)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setCopyState("manual")
    }
  }

  return (
    <>
      <header className="section-heading">
        <h2 tabIndex={-1} id="section-title"><PortfolioText text={data.title} /></h2>
        <p className="section-lead">{data.description}</p>
      </header>
      <div className="section-email">
        <a ref={emailRef} href={`mailto:${data.email}`}>{data.email}</a>
        <div className="section-contact-actions">
          <button type="button" className="section-action" onClick={copyEmail}>
            {copyState === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copyState === "copied" ? data.copyLabels.success : data.copyLabels.idle}
          </button>
          <a
            className="section-action"
            href={`https://wa.me/${data.whatsapp.number}?text=${encodeURIComponent(data.whatsapp.message)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} aria-hidden="true" />
            WhatsApp’tan yaz
          </a>
        </div>
        <span className={copyState === "manual" ? "section-copy-help" : "sr-only"} role="status">
          {copyState === "copied" && "E-posta adresi kopyalandı."}
          {copyState === "manual" && "Seçili e-posta adresini cihazının kopyalama komutuyla kopyalayabilirsin."}
        </span>
      </div>
      <ul className="section-links">
        {data.socials.map(({ label, url }) => (
          <li key={label}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {label} <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
