import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages отдаёт сайт из подпапки /astana-shyntas/ — путь задаётся в CI через BASE_PATH.
  // Локально и на собственном домене — корень '/'.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  // Разрешаем доступ через публичные туннели (localhost.run / cloudflared / ngrok) при `npm run share`
  preview: {
    allowedHosts: ['.lhr.life', '.localhost.run', '.trycloudflare.com', '.ngrok-free.app', '.serveousercontent.com', '.serveo.net', '.pinggy.link'],
  },
  build: {
    chunkSizeWarningLimit: 600,
  },
})
