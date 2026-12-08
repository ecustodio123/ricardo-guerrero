import { reflections } from '../src/content/reflections.js'
import { siteUrl } from '../src/content/seo.js'

const virtualId = 'virtual:published-reflections'
const resolvedId = '\0' + virtualId

function hasText(parts) {
  return parts.some(part => (typeof part === 'string' ? part : part.text).trim())
}

function hasArticleBody(content) {
  return content.some(block => (
    block.type === 'paragraph' && hasText(block.parts) || block.type === 'list' && block.items.some(hasText)
  ))
}

export function reflectionPages() {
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
  }
}
