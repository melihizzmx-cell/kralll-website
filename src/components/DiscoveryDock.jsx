import { Ellipsis, FlaskConical, Layers3, Mail } from "lucide-react"
import { categoryColors } from "../data/categories"
import { sidebarSections } from "../data/sidebarSections"
import "../styles/discovery-dock.css"

const destinations = [
  { label: "İşler", route: "#markalar", icon: Layers3, color: categoryColors["selected-works"], pinned: true },
  { label: "AI Lab", route: "#bolum/ai-arsiv", icon: FlaskConical, color: categoryColors["ai-lab"], pinned: true },
  { label: "İletişim", route: "#bolum/iletisim", icon: Mail, color: sidebarSections.find(section => section.id === "iletisim").accentColor },
  { label: "Diğer", route: "#dizin", icon: Ellipsis, color: categoryColors.about },
]

export default function DiscoveryDock({ entryRef, onNavigate }) {
  function moveFocus(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    const buttons = [...event.currentTarget.querySelectorAll("button")]
    const next = (buttons.indexOf(event.target) + step + buttons.length) % buttons.length
    event.preventDefault()
    buttons[next].focus()
  }

  return (
    <nav className="discovery-dock" aria-label="Hızlı gezinme" onKeyDown={moveFocus}>
      {destinations.map(({ label, route, icon: Icon, color, pinned }, index) => (
        <button type="button" key={route} ref={index === 0 ? entryRef : undefined}
          aria-haspopup="dialog" style={{ "--dock-accent": color }} onClick={() => onNavigate(route)}>
          <span className="dock-tile" aria-hidden="true"><Icon size={21} strokeWidth={1.55} /></span>
          <span className="dock-label" data-pinned={pinned}>{label}</span>
        </button>
      ))}
    </nav>
  )
}
