"use client";

import { useEffect, useRef } from "react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import "./spotlight-card.css";

const colors = {
  blue: [220, 200],
  purple: [280, 300],
  green: [120, 200],
  red: [0, 200],
  orange: [30, 200],
} as const;

const sizes = {
  sm: "w-48 h-64",
  md: "w-64 h-80",
  lg: "w-80 h-96",
} as const;

interface GlowCardProps {
  as?: "div" | "span";
  children?: React.ReactNode;
  className?: string;
  glowColor?: keyof typeof colors;
  size?: keyof typeof sizes;
  width?: number | string;
  height?: number | string;
  customSize?: boolean;
  trackPointer?: boolean;
}

export function GlowCard({
  as: Tag = "div",
  children,
  className,
  glowColor = "blue",
  size = "md",
  width,
  height,
  customSize = false,
  trackPointer = true,
}: GlowCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [base, spread] = colors[glowColor];
  const style = {
    width,
    height,
    "--spotlight-base": base,
    "--spotlight-spread": spread,
  } satisfies React.CSSProperties & Record<"--spotlight-base" | "--spotlight-spread", number>;

  useEffect(() => {
    const card = ref.current;
    if (!card || !trackPointer) return;
    const inlineStyle = card.style;

    function followPointer({ clientX, clientY }: PointerEvent) {
      inlineStyle.setProperty("--spotlight-x", `${clientX}px`);
      inlineStyle.setProperty("--spotlight-y", `${clientY}px`);
      inlineStyle.setProperty("--spotlight-ratio", String(clientX / window.innerWidth));
    }

    document.addEventListener("pointerdown", followPointer, { passive: true });
    document.addEventListener("pointermove", followPointer, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", followPointer);
      document.removeEventListener("pointermove", followPointer);
    };
  }, [Tag, trackPointer]);

  return (
    <Tag
      ref={element => { ref.current = element; }}
      aria-hidden={children == null || undefined}
      className={cn(
        "spotlight-card relative isolate grid grid-rows-[1fr_auto] gap-4 rounded-2xl p-4 shadow-[0_1rem_2rem_-1rem_black] backdrop-blur-[5px]",
        !customSize && [sizes[size], "aspect-[3/4]"],
        className,
      )}
      style={style}
    >
      <span aria-hidden="true" className="spotlight-card__halo" />
      {children}
    </Tag>
  );
}
