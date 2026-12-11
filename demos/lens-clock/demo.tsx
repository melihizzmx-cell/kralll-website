import { LensClock } from "@/components/ui/lens-clock"

export default function LensClockDemo() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-neutral-950 p-8">
      <LensClock size={460} style={{ width: "min(100%, 460px)", height: "auto", aspectRatio: "1" }} />
    </div>
  )
}
