import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' gör att sajten fungerar oavsett sökväg,
// t.ex. https://mybrindesjo.github.io/myPortfolio/
export default defineConfig({
  plugins: [react()],
  base: './',
})
