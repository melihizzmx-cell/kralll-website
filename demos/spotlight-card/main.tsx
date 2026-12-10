import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@/styles/ui.css"
import { Default } from "./demo"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Default />
  </StrictMode>,
)
