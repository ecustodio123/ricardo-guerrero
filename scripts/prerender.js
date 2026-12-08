import react from '@vitejs/plugin-react'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, loadEnv } from 'vite'
import { reflectionPages } from './reflection-pages.js'

const dist = resolve('dist')
const temporary = await mkdtemp(resolve('node_modules', '.seo-'))
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => entities[character])
const serialize = value => JSON.stringify(value).replaceAll('<', '\\u003c')
const mode = 'production'
const env = loadEnv(mode, process.cwd(), ['SEO_NOINDEX', 'CF_PAGES_BRANCH'])
const noindexBuild = env.SEO_NOINDEX === '1' || Boolean(env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== 'main')

try {
  await build({
    configFile: false,
    mode,
    logLevel: 'warn',
    plugins: [react(), reflectionPages()],
    build: {
      ssr: 'src/prerender.jsx',
      outDir: temporary,
      rollupOptions: { output: { entryFileNames: 'prerender.mjs' } },
    },
  })

  const { loadCatalogs, renderPage, paths, metadata, metaAttribute, siteUrl } =
    await import(pathToFileURL(join(temporary, 'prerender.mjs')).href)
  const template = await readFile(join(dist, 'index.html'), 'utf8')
  if (!template.includes('<div id="root"></div>') || !template.includes('data-page-seo')) {
    throw new Error('No se encontraron los puntos de inserción de SEO en index.html.')
  }
  const catalogs = await loadCatalogs()

  async function writePage(path, filePath) {
    const seo = metadata(path)
    const robots = noindexBuild || !seo.indexable ? 'noindex,follow' : 'index,follow'
    const head = Object.entries({ ...seo.tags, robots }).map(([key, value]) =>
      `    <meta data-page-seo ${metaAttribute(key)}="${key}" content="${escapeHtml(value)}" />`)
    if (seo.canonical) head.push(`    <link data-page-seo rel="canonical" href="${escapeHtml(seo.canonical)}" />`)
    if (seo.schema) head.push(`    <script data-page-seo type="application/ld+json">${serialize(seo.schema)}</script>`)

    const initialCatalogs = catalogs[path] ? { [path]: catalogs[path] } : {}
    const dataScript = Object.keys(initialCatalogs).length
      ? `\n    <script id="initial-catalogs" type="application/json">${serialize(initialCatalogs)}</script>`
      : ''
    let html = template
      .replace(/^[ \t]*<meta data-page-seo[^>]*>\s*$/m, () => head.join('\n'))
      .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(seo.title)}</title>`)
      .replace('<div id="root"></div>', () =>
        `<div id="root" data-prerendered>${renderPage(path, initialCatalogs)}</div>${dataScript}`)
    if (noindexBuild) html = html.replace('<html lang="es">', '<html lang="es" data-noindex>')

    const destination = join(dist, filePath)
    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, html)
  }

  const sitemap = noindexBuild ? [] : paths.map(metadata).filter(({ indexable }) => indexable)
  await Promise.all([
    ...paths.map(path => writePage(path, path === '/' ? 'index.html' : `${path.slice(1)}.html`)),
    writePage('/404', '404.html'),
    writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${noindexBuild ? '' : `Sitemap: ${siteUrl}/sitemap.xml\n`}`),
    writeFile(join(dist, 'sitemap.xml'), [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...sitemap.map(({ canonical }) => `  <url><loc>${escapeHtml(canonical)}</loc></url>`),
      '</urlset>\n',
    ].join('\n')),
  ])
  console.log(`SEO: ${paths.length} rutas estáticas, 404.html, robots.txt y sitemap.xml (${sitemap.length} URLs).`)
} finally {
  await rm(temporary, { recursive: true, force: true })
}
