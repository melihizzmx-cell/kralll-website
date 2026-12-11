"use client"

import * as React from "react"
import { LedBadges } from "@/components/ui/led-badges"

export default function LedBadgesDemo() {
  return (
    <div className="relative h-screen min-h-[560px] w-full bg-black">
      <LedBadges className="absolute inset-0 h-full w-full" />
    </div>
  )
}
