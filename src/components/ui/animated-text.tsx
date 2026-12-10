"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import "../../assets/fonts/fonts.css";
import "./animated-text.css";

interface AnimatedTextProps {
  text: string;
  fontSize?: number | "inherit";
  minWeight?: number;
  maxWeight?: number;
  animationDuration?: number;
  delayMultiplier?: number;
  className?: string;
}

const segmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;

function graphemes(word: string) {
  if (segmenter) return Array.from(segmenter.segment(word), part => part.segment);
  // Older browsers can still animate Turkish letters without breaking joined emoji or accents.
  return /[\p{Mark}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d]/u.test(word) ? [word] : Array.from(word);
}

export function AnimatedText({
  text,
  fontSize = 150,
  minWeight = 0,
  maxWeight = 840,
  animationDuration = 1.5,
  delayMultiplier = .25,
  className,
}: AnimatedTextProps) {
  const style = {
    fontSize,
    "--breath-min": minWeight,
    "--breath-max": maxWeight,
    "--breath-duration": `${animationDuration}s`,
    "--breath-delay": `${delayMultiplier}s`,
  } satisfies CSSProperties & Record<`--breath-${string}`, string | number>;
  const parts = text.split(/(\s+)/u).filter(Boolean).map(graphemes);
  const midpoint = parts.reduce((count, part) => count + part.length, 0) / 2;
  let index = 0;

  return (
    <span className={cn("animated-text", className)} style={style}>
      <span className="animated-text__accessible">{text}</span>
      <span className="animated-text__visual" aria-hidden="true">
        {parts.map((part, partIndex) => {
          if (/^\s/u.test(part[0])) {
            index += part.length;
            return part.join("");
          }
          return (
            <span className="animated-text__word" key={partIndex}>
              {part.map(glyph => {
                const position = index++;
                return (
                  <span key={position} className="animated-text__glyph" data-glyph={glyph}
                    style={{ "--breath-index": position - midpoint } as CSSProperties}>
                    <span className="animated-text__ink">{glyph}</span>
                  </span>
                );
              })}
            </span>
          );
        })}
      </span>
    </span>
  );
}
