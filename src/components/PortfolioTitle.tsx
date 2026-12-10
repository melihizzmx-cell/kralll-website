import { AnimatedText } from "@/components/ui/animated-text"

export default function PortfolioTitle({ text }: { text: string }) {
  return (
    <AnimatedText
      text={text}
      fontSize="inherit"
      minWeight={260}
      maxWeight={510}
      animationDuration={1.5}
      delayMultiplier={0.18}
    />
  )
}
