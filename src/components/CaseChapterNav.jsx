import { useEffect, useRef, useState } from "react"
import PortfolioText from "./PortfolioText"

export default function CaseChapterNav({ chapters, scrollRootRef }) {
  const navRef = useRef(null)
  const [active, setActive] = useState(chapters[0]?.id)

  useEffect(() => {
    const root = scrollRootRef.current
    const nav = navRef.current
    if (!root || !nav) return
    const targets = chapters.map(({ id }) => root.querySelector(`#pd-${id}`)).filter(Boolean)
    function update() {
      const top = root.getBoundingClientRect().top + nav.offsetHeight + 22
      const atBottom = root.scrollTop + root.clientHeight >= root.scrollHeight - 2
      const current = atBottom ? targets.at(-1) : targets.filter((target) => target.getBoundingClientRect().top <= top).at(-1)
      setActive(current ? current.id.slice(3) : chapters[0]?.id)
    }
    update()
    root.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(root)
    return () => {
      root.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [chapters, scrollRootRef])

  function jump(id) {
    const root = scrollRootRef.current
    const target = root?.querySelector(`#pd-${id}`)
    if (!target) return
    const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - navRef.current.offsetHeight - 12
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    root.scrollTo({ top, behavior: reduced ? "auto" : "smooth" })
  }

  useEffect(() => {
    const nav = navRef.current
    const item = nav?.querySelector('[aria-current="location"]')
    if (!item) return
    const offset = item.getBoundingClientRect().left - nav.getBoundingClientRect().left
    if (offset < 0 || offset + item.offsetWidth > nav.clientWidth) {
      nav.scrollLeft += offset - (nav.clientWidth - item.offsetWidth) / 2
    }
  }, [active])

  return (
    <nav ref={navRef} className="pd-nav" aria-label="Proje bölümleri">
      {chapters.map(({ id, label }) => (
        <button key={id} type="button" aria-current={id === active ? "location" : undefined} onClick={() => jump(id)}>
          <PortfolioText text={label} />
        </button>
      ))}
    </nav>
  )
}
