import { readFileSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { name } from '../src/content/profile.js'
import { reflections } from '../src/content/reflections.js'

const virtualId = 'virtual:published-reflections'
const resolvedId = '\0' + virtualId
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => htmlEntities[character])
}

function hasText(parts) {
  return parts.some(part => (typeof part === 'string' ? part : part.text).trim())
}

function hasArticleBody(content) {
  return content.some(block => (
    block.type === 'paragraph' && hasText(block.parts) ||
    block.type === 'list' && block.items.some(hasText)
  ))
}

function meta(key, value, attribute = 'property') {
  return `    <meta ${attribute}="${key}" content="${escapeHtml(value)}" />`
}

function articleHtml(homeHtml, reflection, siteUrl) {
  const metadata = [
    meta('description', reflection.description, 'name'),
    meta('og:type', 'article'),
    meta('og:title', reflection.title),
    meta('og:description', reflection.description),
    meta('og:url', reflection.url),
    meta('twitter:card', 'summary_large_image', 'name'),
    meta('twitter:title', reflection.title, 'name'),
    meta('twitter:description', reflection.description, 'name'),
    `    <link rel="canonical" href="${escapeHtml(reflection.url)}" />`,
  ]

  if (reflection.date) metadata.push(meta('article:published_time', reflection.date))

  const replaced = new Set(['description', 'og:type', 'og:title', 'og:description', 'og:url'])
  const image = reflection.socialImage
  if (image) {
    const imageUrl = new URL(image.src, siteUrl).href
    const imageMeta = {
      'og:image': imageUrl,
      'og:image:alt': image.alt,
      'og:image:width': image.width,
      'og:image:height': image.height,
      'og:image:type': image.type,
    }

    for (const [key, value] of Object.entries(imageMeta)) {
      replaced.add(key)
      metadata.push(meta(key, value))
    }
    metadata.push(meta('twitter:image', imageUrl, 'name'))
    metadata.push(meta('twitter:image:alt', image.alt, 'name'))
  } else {
    const fallbackImage = homeHtml.match(/property="og:image" content="([^"]+)"/)?.[1]
    if (fallbackImage) metadata.push(meta('twitter:image', fallbackImage, 'name'))
  }

  return homeHtml
    .replace(/^[ \t]*<meta (?:name|property)="([^"]+)"[^>]*>\r?\n/gm,
      (tag, key) => replaced.has(key) ? '' : tag)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(reflection.title)} · ${escapeHtml(name)}</title>`)
    .replace(/  <\/head>/, () => `${metadata.join('\n')}\n  </head>`)
}

export function reflectionPages() {
  const rootHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const siteUrl = rootHtml.match(/property="og:url" content="([^"]+)"/)?.[1]
  if (!siteUrl) throw new Error('Falta og:url en index.html para generar las URLs de Reflexiones.')

  const slugs = new Set()
  const articles = reflections.filter(({ status }) => status === 'published').map(reflection => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(reflection.slug) || slugs.has(reflection.slug)) {
      throw new Error(`Slug de reflexión inválido o duplicado: ${reflection.slug}`)
    }
    if (!reflection.title.trim() || !reflection.author.trim() || !reflection.description.trim() || !hasArticleBody(reflection.content)) {
      throw new Error(`La reflexión ${reflection.slug} necesita título, autor, descripción y cuerpo para publicarse.`)
    }
    if (reflection.date && (!/^\d{4}-\d{2}-\d{2}$/.test(reflection.date) || !Number.isFinite(Date.parse(reflection.date)))) {
      throw new Error(`Fecha de reflexión inválida: ${reflection.slug}`)
    }
    slugs.add(reflection.slug)
    const { status: _status, ...article } = reflection
    return { ...article, url: new URL(`/reflexiones/${article.slug}`, siteUrl).href }
  })

  return {
    name: 'reflection-pages',
    resolveId(id) {
      if (id === virtualId) return resolvedId
    },
    load(id) {
      if (id === resolvedId) return `export default ${JSON.stringify(articles)}`
    },
    async writeBundle({ dir }) {
      if (!articles.length) return

      const homeHtml = await readFile(join(dir, 'index.html'), 'utf8')
      const output = join(dir, 'reflexiones')
      await mkdir(output, { recursive: true })
      await Promise.all(articles.map(reflection =>
        writeFile(join(output, `${reflection.slug}.html`), articleHtml(homeHtml, reflection, siteUrl)),
      ))
    },
  }
}
