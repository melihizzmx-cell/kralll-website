import { AnimatedText } from "@/components/ui/animated-text"

export default function PortfolioTitle({ text }: { text: string }) {
  return (
    <AnimatedText
      text={text}
      fontSize="inherit"
      minWeight={300}
      maxWeight={510}
      animationDuration={2.4}
      delayMultiplier={0.13}
    />
  )
}
