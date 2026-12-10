import { GlowCard } from "@/components/ui/spotlight-card"

export function Default() {
  return (
    <main
      aria-label="Spotlight kart demosu"
      className="flex min-h-dvh flex-wrap content-center items-center justify-center gap-10 p-6"
    >
      <GlowCard />
      <GlowCard />
      <GlowCard />
    </main>
  )
}
