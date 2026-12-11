import { AnimatedText } from "@/components/ui/animated-text"
import { memo } from "react"

export default memo(function PortfolioText({ text }: { text?: string | number | null }) {
  if (text == null) return null
  return <AnimatedText text={String(text)} fontSize="inherit" minWeight={320} maxWeight={520} />
})
