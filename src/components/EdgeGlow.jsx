import "./edge-glow.css"

// The SVG inherits the frame's size. Its normalized path keeps the head and
// tail on one curve during resize without layout reads or JavaScript ticks.
export default function EdgeGlow({ active = true, accentColor = "#86aaff", radius = 32 }) {
  if (!active) return null
  const edgeRadius = typeof radius === "number" ? `${radius}px` : radius
  return (
    <svg
      className="frame-light"
      aria-hidden="true"
      focusable="false"
      style={{ "--edge-radius": edgeRadius, "--edge-color": accentColor }}
    >
      <rect className="frame-light__tail" pathLength="100" strokeDasharray="5 95" />
      <rect className="frame-light__body" pathLength="100" strokeDasharray="2.7 97.3" />
      <rect className="frame-light__tip" pathLength="100" strokeDasharray=".85 99.15" />
    </svg>
  )
}
