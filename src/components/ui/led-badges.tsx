"use client"

import { lazy, Suspense, useId } from "react"
import type { LedBadgesProps as PileProps } from "./led-badges-pile"
import "./led-badges.css"

// LED Badges by Louis Studios. The interactive pile is loaded only when used.
const BadgePile = lazy(() => import("./led-badges-pile"))

export interface LedBadgesProps extends PileProps {
  variant?: "pile" | "nameplate"
}

function Nameplate({
  messages, colors, bezel = "#414047", font, glow = 1, speed = 1, className, style, ...rest
}: Pick<PileProps, "messages" | "colors" | "bezel" | "font" | "glow" | "speed"> &
    React.HTMLAttributes<HTMLDivElement>) {
  const id = useId()
  const paint = (key: string) => `url(#${id}-${key})`
  const label = messages?.[0] || "Melih Şentürk"
  const ink = colors?.[0] ?? "#dbc2fa"
  const textWidth = Math.min(582, Array.from(label).length * 45)
  const textStyle = { fontFamily: font && font !== "5x7" ? font : 'var(--ms-font, Arial, sans-serif)' }

  return (
    <div {...rest} className={className} style={style} role="img" aria-label={label} data-led-nameplate="">
      <svg className="led-nameplate-art" viewBox="0 0 680 160" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={id + "-edge"} x1=".15" x2=".86" y1="0" y2="1" gradientUnits="objectBoundingBox">
            <stop stopColor="#8a858f" /><stop offset=".14" stopColor={bezel} />
            <stop offset=".53" stopColor="#202025" /><stop offset=".86" stopColor="#46434c" />
            <stop offset="1" stopColor="#222125" />
          </linearGradient>
          <linearGradient id={id + "-well"} x2="0" y2="1">
            <stop stopColor="#18161c" /><stop offset=".55" stopColor="#0c0b0f" /><stop offset="1" stopColor="#161319" />
          </linearGradient>
          <pattern id={id + "-dots"} width="4.6" height="4.6" patternUnits="userSpaceOnUse">
            <circle cx="2.3" cy="2.3" r="1.63" fill="white" />
          </pattern>
          <mask id={id + "-grid"}>
            <rect x="25" y="27" width="630" height="101" rx="10" fill={paint("dots")} />
          </mask>
          <mask id={id + "-letters"}>
            <text x="340" y="102" fill="white" textAnchor="middle" fontSize="79" fontWeight="640"
              textLength={textWidth} lengthAdjust="spacingAndGlyphs" style={textStyle}>{label}</text>
          </mask>
          <linearGradient id={id + "-glint"}>
            <stop stopColor="#f7edff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff7ff" />
            <stop offset="1" stopColor="#f7edff" stopOpacity="0" />
          </linearGradient>
          <filter id={id + "-bloom"} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
        </defs>
        <rect x="5" y="15" width="670" height="137" rx="24" fill="#100f14" stroke="#35313a" />
        <rect x="5" y="8" width="670" height="137" rx="24" fill={paint("edge")} stroke="#79757e" strokeWidth="1.1" />
        <rect x="15" y="18" width="650" height="117" rx="15" fill={paint("well")} stroke="#151419" strokeWidth="3" />
        <rect x="18" y="21" width="644" height="111" rx="13" fill="none" stroke="#ffffff" strokeOpacity=".07" />
        <g mask={paint("grid")}><rect width="680" height="160" fill="#716779" opacity=".36" /></g>
        {glow > 0 && <g filter={paint("bloom")} opacity={Math.min(.32, glow * .24)}>
          <g mask={paint("letters")}><rect width="680" height="160" fill={ink} /></g>
        </g>}
        <g mask={paint("letters")}>
          <g mask={paint("grid")}>
            <rect width="680" height="160" fill={ink} />
            {speed > 0 && <rect className="led-nameplate-glint" x="-150" width="145" height="160" fill={paint("glint")} />}
          </g>
        </g>
      </svg>
    </div>
  )
}

export function LedBadges({ variant = "pile", ...props }: LedBadgesProps) {
  if (variant === "nameplate") {
    const { interactive, iconColors, stretch, background, ...nameplate } = props
    return <Nameplate {...nameplate} />
  }
  return <Suspense fallback={<div aria-hidden="true" className={props.className} style={props.style} />}>
    <BadgePile {...props} />
  </Suspense>
}

export default LedBadges
