import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/styles/ui.css"
import DemoOne from "./demo"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DemoOne />
  </StrictMode>,
)
