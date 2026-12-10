import { Component, createRef } from "react"

export const turknetMenu = "#marka/turknet"
const wordSelector = "[data-turknet-word]"

export default class BrandMenuPage extends Component {
  page = createRef()
  source = null

  // React still has the old list and its current scroll/animation position
  // at this point. This also covers native browser Back and Forward.
  getSnapshotBeforeUpdate(previous) {
    const from = previous.route
    const to = this.props.route
    if (!((from === "#markalar" && to === turknetMenu) || (from === turknetMenu && to === "#markalar"))) return null
    if (!this.page.current.closest("dialog").open) return null
    const word = this.page.current.querySelector(wordSelector)
    if (!word) return null
    const rect = word.getBoundingClientRect()
    const clip = this.page.current.parentElement.getBoundingClientRect()
    if (!rect.width || rect.bottom <= clip.top || rect.top >= clip.bottom) return null
    return { rect, color: getComputedStyle(word).color }
  }

  componentDidUpdate(previous, state, snapshot) {
    this.source = snapshot
  }

  // Called after the menu has restored keyboard focus, scroll and panel height.
  animateWord() {
    const source = this.source
    this.source = null
    if (!source) return null
    const page = this.page.current
    const word = page.querySelector(wordSelector)
    if (!word?.animate) return null
    const end = word.getBoundingClientRect()
    if (!end.width) return null
    const x = source.rect.left - end.left
    const y = source.rect.top + source.rect.height / 2 - end.top - end.height / 2
    const scale = source.rect.width / end.width
    const motion = word.animate([
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, color: source.color },
      { transform: "none", color: getComputedStyle(word).color },
    ], { duration: 310, easing: "cubic-bezier(.24,.72,.23,1)" })
    page.dataset.wordFlight = this.props.route === turknetMenu ? "forward" : "back"
    motion.onfinish = () => {
      if (page.querySelector(wordSelector) === word) delete page.dataset.wordFlight
    }
    return motion
  }

  render() {
    return <div className="discovery-page" ref={this.page}>{this.props.children}</div>
  }
}
