import { loadEnv } from 'vite'
import { onRequestGet } from '../functions/api/[section]/[slug]/pdf.js'

export function localPublicationPdf() {
  function configureServer(server) {
    const { envDir, mode, root } = server.config
    const env = loadEnv(mode, envDir || root, ['VITE_', 'SUPABASE_SECRET_KEY'])

    server.middlewares.use(async (request, response, next) => {
      const pathname = new URL(request.url, 'http://localhost').pathname
      const match = /^\/api\/([^/]+)\/([^/]+)\/pdf\/?$/.exec(pathname)
      if (request.method !== 'GET' || !match) return next()

      let slug
      try {
        slug = decodeURIComponent(match[2])
      } catch {
        response.writeHead(400).end('Enlace de PDF no válido.')
        return
      }

      try {
        const result = await onRequestGet({ env, params: { section: match[1], slug } })
        response.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text())
      } catch {
        response.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' })
          .end('No se pudo abrir el PDF en este momento.')
      }
    })
  }

  return {
    name: 'local-publication-pdf',
    configureServer,
    configurePreviewServer: configureServer,
  }
}
