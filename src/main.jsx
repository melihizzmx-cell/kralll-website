import React from "react"
import ReactDOM from "react-dom/client"
import { Analytics } from "@vercel/analytics/react"
import "./assets/fonts/fonts.css"
import "./styles/shell.css"
import App from "./App.jsx"

const analyticsConfig = import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG
  || import.meta.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
    <Analytics configString={analyticsConfig} />
  </React.StrictMode>
)
