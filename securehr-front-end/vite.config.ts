import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Vite refuse les requêtes dont l'en-tête Host ne lui est pas connu : c'est
    // ce qui empêche un site tiers de piloter le serveur de développement. Un
    // tunnel (ngrok, Cloudflare) arrive justement avec un Host inconnu, d'où un
    // « Blocked request » à la place de l'application.
    //
    //   VITE_ALLOWED_HOSTS=".ngrok-free.app" npm run dev
    //
    // Le point initial autorise tous les sous-domaines. Vide par défaut : on
    // n'ouvre que le temps d'une démonstration.
    allowedHosts: process.env.VITE_ALLOWED_HOSTS
      ? process.env.VITE_ALLOWED_HOSTS.split(",").map((h) => h.trim()).filter(Boolean)
      : [],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
