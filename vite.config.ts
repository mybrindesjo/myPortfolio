import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' gör att sajten fungerar oavsett sökväg,
// både på domänens rot (https://mybrindesjo.se) och under en undermapp (github.io/myPortfolio/)
export default defineConfig({
  plugins: [react()],
  base: './',
})
