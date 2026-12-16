import { Fragment, useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiArrowUpRight, FiLink } from 'react-icons/fi'
import { Link } from 'react-router-dom'

function Categories({ categories }) {
  if (!categories.length) return null

  return (
    <ul className="reflection-categories" role="list" aria-label="Categorías">
      {categories.map(category => <li key={category} className="tag">{category}</li>)}
    </ul>
  )
}

export function ReflectionsArchive({ articles, webArticles, loading }) {
  const availablePdfs = new Set(articles.map(({ slug }) => slug))
  const entries = [
    ...articles.map(article => ({ article, web: webArticles.find(({ publicationSlug }) => publicationSlug === article.slug) })),
    ...webArticles.filter(({ publicationSlug }) => !availablePdfs.has(publicationSlug)).map(web => ({ web })),
  ]

  return (
    <div className="shell section section-divider reflection-list">
      {entries.map(({ article, web }) => (
        <article key={article ? `pdf-${article.slug}` : web.slug} className="reflection-card">
          <div className="reflection-cover" aria-hidden="true">
            <p>RGC · REFLEXIONES</p>
            <span>{article?.title ?? web.title}</span>
            <p>Derecho, pensamiento y ciudadanía</p>
          </div>
          <div className="reflection-card-content">
            <h2>{article?.title ?? web.title}</h2>
            {(article?.summary || web?.description) && <p>{article?.summary || web.description}</p>}
            {web && <p className="byline">{web.author}</p>}
            <div className="actions reflection-card-actions">
              {article && (
                <a
                  className="text-action"
                  href={`/api/reflexiones/${encodeURIComponent(article.slug)}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Leer reflexión en PDF: ${article.title} (abre en una pestaña nueva)`}
                >
                  Leer reflexión en PDF <FiArrowUpRight aria-hidden="true" />
                </a>
              )}
              {web && (
                <Link className="text-action" to={`/reflexiones/${web.slug}`} aria-label={`Leer versión web: ${web.title}`}>
                  Leer versión web
                </Link>
              )}
            </div>
          </div>
        </article>
      ))}
      {loading && Array.from({ length: entries.length ? 1 : 2 }, (_, index) => (
        <div className="reflection-card skeleton" aria-hidden="true" key={index}>
          <div className="reflection-cover">
            <div className="skeleton-line skeleton-meta" />
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line" />
          </div>
          <div className="reflection-card-content">
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line" />
            <div className="skeleton-line skeleton-meta" />
            <div className="skeleton-line skeleton-action" />
          </div>
        </div>
      ))}
    </div>
  )
}

function InlineText({ parts }) {
  return parts.map((part, index) => {
    if (typeof part === 'string') return <Fragment key={index}>{part}</Fragment>

    let text = part.text
    if (part.emphasis === 'italic') text = <em>{text}</em>
    if (part.emphasis === 'strong') text = <strong>{text}</strong>

    return part.href
      ? <a key={index} href={part.href}>{text}</a>
      : <Fragment key={index}>{text}</Fragment>
  })
}

function ReflectionBody({ blocks }) {
  return blocks.map((block, index) => {
    if (block.type === 'heading') {
      const Heading = block.level === 3 ? 'h3' : 'h2'
      return <Heading key={index}><InlineText parts={block.parts} /></Heading>
    }
    if (block.type === 'list') {
      const List = block.ordered ? 'ol' : 'ul'
      return (
        <List key={index}>
          {block.items.map((item, itemIndex) => <li key={itemIndex}><InlineText parts={item} /></li>)}
        </List>
      )
    }

    return <p key={index}><InlineText parts={block.parts} /></p>
  })
}

function CopyReflectionLink({ url }) {
  const [status, setStatus] = useState('')
  const fallbackInput = useRef(null)

  useEffect(() => {
    if (status === 'manual') fallbackInput.current.focus()
  }, [status])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }

  return (
    <div className="reflection-share">
      <button className="button secondary-action" type="button" onClick={copyLink}>
        <FiLink aria-hidden="true" /> Copiar enlace
      </button>
      <p className="reflection-copy-status" role="status">
        {status === 'copied' && 'Enlace copiado.'}
        {status === 'manual' && 'Selecciona y copia el enlace manualmente.'}
      </p>
      {status === 'manual' && (
        <label className="reflection-copy-field">
          Enlace de la reflexión
          <input
            ref={fallbackInput}
            type="url"
            value={url}
            readOnly
            onFocus={event => event.currentTarget.select()}
          />
        </label>
      )}
    </div>
  )
}

export function ReflectionArticle({ article, formattedDate }) {
  return (
    <article className="shell section reflection-article">
      <header className="reflection-reading">
        <Link className="text-action" to="/reflexiones">
          <FiArrowLeft aria-hidden="true" /> Volver a Reflexiones
        </Link>
        <Categories categories={article.categories} />
        <h1 id="titulo-pagina" tabIndex={-1}>{article.title}</h1>
        <p className="reflection-byline">
          <em>Por {article.author}</em>
          {article.date && <time dateTime={article.date}>{formattedDate}</time>}
        </p>
      </header>
      <div className="reflection-reading reflection-body">
        <ReflectionBody blocks={article.content} />
      </div>
      <div className="reflection-reading">
        <CopyReflectionLink url={article.url} />
      </div>
    </article>
  )
}
