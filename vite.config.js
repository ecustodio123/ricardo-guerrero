import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { localPublicationPdf } from './scripts/local-publication-pdf.js'
import { reflectionPages } from './scripts/reflection-pages.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), reflectionPages(), localPublicationPdf()],
  preview: { headers: { 'X-Robots-Tag': 'noindex' } },
})
