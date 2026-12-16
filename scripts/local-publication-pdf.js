import { pipeline } from 'node:stream/promises'
import { loadEnv } from 'vite'
import { onRequestGet as poetryPdf } from '../functions/poesia/[slug].js'
import { onRequestGet } from '../functions/api/[section]/[slug]/pdf.js'

export function localPublicationPdf() {
  function configureServer(server) {
    const { envDir, mode, root } = server.config
    const env = loadEnv(mode, envDir || root, ['VITE_', 'SUPABASE_SECRET_KEY'])

    server.middlewares.use(async (request, response, next) => {
      const url = new URL(request.url, 'http://localhost')
      const match = /^\/api\/([^/]+)\/([^/]+)\/pdf\/?$/.exec(url.pathname)
      const poetry = /^\/poesia\/([^/]+)\/?$/.exec(url.pathname)
      if (request.method !== 'GET' || (!match && !poetry)) return next()

      let slug
      try {
        slug = decodeURIComponent(poetry?.[1] ?? match[2])
      } catch {
        response.writeHead(400).end('Enlace de PDF no válido.')
        return
      }

      try {
        const handler = poetry ? poetryPdf : onRequestGet
        const params = { section: match?.[1], slug }
        const result = await handler({ env, params, request: new Request(url, { headers: request.headers }) })
        response.writeHead(result.status, Object.fromEntries(result.headers))
        if (result.body) await pipeline(result.body, response)
        else response.end()
      } catch {
        if (response.headersSent) return response.destroy()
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
