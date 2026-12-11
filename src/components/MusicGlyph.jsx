import "./portfolio-music.css"

// Each entry is a column of dots on the same grid, centered on its middle row.
const playColumns = [9, 7, 7, 5, 3, 3, 1]
const meterColumns = [3, 5, 8, 6, 4, 7, 5]

export default function MusicGlyph({ playing = false }) {
  const columns = playing ? meterColumns : playColumns

  return (
    <svg className="music-glyph" data-playing={playing || undefined} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      {columns.map((height, column) => (
        <g key={column}>
          {Array.from({ length: height }, (_, row) => (
            <circle key={row} cx={5 + column * 2.45} cy={playing ? 20 - row * 2 : 12 + (row - (height - 1) / 2) * 2} r=".77" />
          ))}
        </g>
      ))}
    </svg>
  )
}
