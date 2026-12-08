// Configuração do electron-vite: ele compila 3 partes do app (main, preload e a interface React).
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [react()]
  }
})
