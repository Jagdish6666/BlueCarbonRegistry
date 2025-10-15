import { createRoot } from "react-dom/client"
import App from "./App.tsx"
import "./index.css"

console.log("[v0] Starting Blue Carbon MRV application...")

const rootElement = document.getElementById("root")
if (!rootElement) {
  console.error("[v0] Root element not found!")
  throw new Error("Root element not found")
}

console.log("[v0] Root element found, creating React root...")
const root = createRoot(rootElement)

console.log("[v0] Rendering App component...")
root.render(<App />)

console.log("[v0] App rendered successfully!")
