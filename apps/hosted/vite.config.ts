import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"

export default defineConfig({
  plugins: [
    react(),
    {
      name: "workspace-routes",
      configureServer(server) {
        // Match the Worker routes when running the frontend on its own.
        server.middlewares.use((request, _response, next) => {
          request.url = request.url?.replace(/^\/sign-(?:up|in)\/?(?=\?|$)/, "/app.html")
          next()
        })
      },
    },
  ],
  define: { "import.meta.env.VITE_CLERK_PUBLISHABLE_KEY": JSON.stringify(process.env.VITE_CLERK_PUBLISHABLE_KEY ?? "pk_live_"+Buffer.from("clerk.confluenceditch.deletecookies.dev$").toString("base64").replace(/=/g,"")) },
  resolve: { alias: { "@": fileURLToPath(new URL("../web/src", import.meta.url)) } },
  build: { outDir: "dist", sourcemap: false, rolldownOptions: { input: ["index.html", "app.html", "privacy.html"] } },
})
