import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    'import.meta.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG': JSON.stringify(process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG || ''),
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rollupOptions: {
      input: {
        portfolio: fileURLToPath(new URL('./index.html', import.meta.url)),
        spotlightCard: fileURLToPath(new URL('./demos/spotlight-card/index.html', import.meta.url)),
        shaderSvg: fileURLToPath(new URL('./demos/shader-svg/index.html', import.meta.url)),
        animatedText: fileURLToPath(new URL('./demos/animated-text/index.html', import.meta.url)),
        discCascadeCarousel: fileURLToPath(new URL('./demos/disc-cascade-carousel/index.html', import.meta.url)),
        ledBadges: fileURLToPath(new URL('./demos/led-badges/index.html', import.meta.url)),
        lensClock: fileURLToPath(new URL('./demos/lens-clock/index.html', import.meta.url)),
        tubeCursor: fileURLToPath(new URL('./demos/tube-cursor/index.html', import.meta.url)),
      },
    },
  },
})
