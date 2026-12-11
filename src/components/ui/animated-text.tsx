"use client";

import { useEffect, useRef, type CSSProperties } from "react";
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

let viewportObserver: IntersectionObserver | undefined;

function trackVisibility(element: HTMLElement) {
  if (typeof IntersectionObserver === "undefined") return;
  viewportObserver ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.toggleAttribute("data-text-offscreen", !entry.isIntersecting);
    }
  });
  viewportObserver.observe(element);
  return () => viewportObserver?.unobserve(element);
}

function graphemes(word: string) {
  if (segmenter) return Array.from(segmenter.segment(word), part => part.segment);
  // Older browsers can still animate Turkish letters without breaking joined emoji or accents.
  return /[\p{Mark}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d]/u.test(word) ? [word] : Array.from(word);
}

export function AnimatedText({
  text,
  fontSize = 150,
  minWeight = 200,
  maxWeight = 800,
  animationDuration = 1.5,
  delayMultiplier = .25,
  className,
}: AnimatedTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (root.current) return trackVisibility(root.current);
  }, []);

  const style = {
    fontSize,
    "--breath-min": minWeight,
    "--breath-max": maxWeight,
    "--breath-duration": `${animationDuration}s`,
  } satisfies CSSProperties & Record<`--breath-${string}`, string | number>;
  const parts = text.split(/(\s+)/u).filter(Boolean).map(graphemes);
  const midpoint = parts.reduce((count, part) => count + part.length, 0) / 2;
  const cycle = 2 * animationDuration;
  let index = 0;

  return (
    <span ref={root} className={cn("animated-text", className)} style={style}>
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
                // Start every letter in phase, even at the end of a long paragraph.
                const phase = cycle > 0 ? (((midpoint - position) * delayMultiplier) % cycle + cycle) % cycle : 0;
                return (
                  <span key={position} className="animated-text__glyph" data-glyph={glyph}
                    style={{ "--breath-delay": `-${phase}s` } as CSSProperties}>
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
