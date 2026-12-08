import { publications } from './editorial.js'
import { instagram, linkedin, name } from './profile.js'

export const siteUrl = 'https://www.ricardoguerrero.pe'

export function metaAttribute(key) {
  return /^(og|article):/.test(key) ? 'property' : 'name'
}

const pages = {
  '/': ['Ricardo Guerrero Custodio | Derecho, pensamiento y ciudadanía', 'Conoce la trayectoria, las publicaciones y las reflexiones de Ricardo Guerrero Custodio sobre derecho administrativo, gestión pública, ciudadanía e inclusión.'],
  '/sobre-mi': ['Sobre mí', 'Trayectoria y formación de Ricardo Guerrero Custodio, abogado por la PUCP y estudiante de la Maestría en Derecho Administrativo en la misma universidad.'],
  '/derecho': ['Derecho administrativo y gestión pública', 'Enfoque profesional de Ricardo Guerrero Custodio en derecho administrativo, gestión pública, accesibilidad, transparencia y derechos fundamentales.'],
  '/publicaciones': ['Publicaciones y artículos', 'Selección de artículos académicos y jurídicos y columnas de opinión de Ricardo Guerrero Custodio, con enlaces a los medios donde se publicaron.'],
  '/reflexiones': ['Reflexiones sobre derecho y ciudadanía', 'Reflexiones de Ricardo Guerrero Custodio sobre cómo las decisiones públicas inciden en la vida cotidiana, el ejercicio de los derechos y la inclusión.'],
  '/poesia': ['desde.latencia · Escritura y poesía', 'Espacio literario de Ricardo Guerrero Custodio. Explora poemas sobre la memoria, los afectos y la experiencia cotidiana, y conoce su contacto literario.'],
  '/contacto': ['Contacto', 'Contacta a Ricardo Guerrero Custodio por correo, WhatsApp o redes para consultas profesionales, colaboraciones editoriales, entrevistas e invitaciones.'],
  '/medios': ['Medios', 'Espacio de Ricardo Guerrero Custodio para entrevistas y participaciones en medios.', false],
}

const defaultImage = {
  src: '/ricardo-guerrero-preview.jpg',
  alt: 'Retrato de Ricardo Guerrero Custodio junto a su monograma y la frase Derecho, pensamiento y ciudadanía.',
  width: 1200,
  height: 630,
  type: 'image/jpeg',
}

export function seoPaths(reflections) {
  return [
    ...Object.keys(pages),
    ...reflections.map(({ slug }) => `/reflexiones/${slug}`),
    ...publications.map(({ slug }) => `/publicaciones/${slug}`),
  ]
}

export function pageSeo(path, reflections) {
  const pathname = path.replace(/\/+$/, '') || '/'
  let page = Object.hasOwn(pages, pathname) ? pages[pathname] : null
  const reflection = reflections.find(({ slug }) => pathname === `/reflexiones/${slug}`)
  const publication = publications.find(({ slug }) => pathname === `/publicaciones/${slug}`)

  if (reflection) page = [reflection.title, reflection.description]
  if (publication) page = [publication.title, publication.summary, false]
  if (!page) page = ['Página no encontrada', 'La dirección solicitada no corresponde a una página del sitio de Ricardo Guerrero Custodio.', false]

  const [heading, description, indexable = true] = page
  const url = new URL(pathname, siteUrl).href
  const title = pathname === '/' ? heading : `${heading} | ${name}`
  const image = reflection?.socialImage ?? defaultImage
  const imageUrl = new URL(image.src, siteUrl).href
  const tags = {
    description,
    'og:type': reflection ? 'article' : 'website',
    'og:locale': 'es_PE',
    'og:title': title,
    'og:description': description,
    'og:image': imageUrl,
    'og:image:alt': image.alt,
    'og:image:width': image.width,
    'og:image:height': image.height,
    'og:image:type': image.type,
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': imageUrl,
    'twitter:image:alt': image.alt,
  }
  const found = Boolean(reflection || publication || Object.hasOwn(pages, pathname))
  if (found) tags['og:url'] = url
  if (reflection?.date) tags['article:published_time'] = reflection.date

  return { title, tags, canonical: found ? url : null, indexable, reflection }
}

export function structuredData(path, seo, portrait) {
  if (!seo.indexable) return null

  const personId = `${siteUrl}/#ricardo-guerrero-custodio`
  const siteId = `${siteUrl}/#sitio`
  const pageId = `${seo.canonical}#pagina`
  const person = {
    '@type': 'Person',
    '@id': personId,
    name,
    url: `${siteUrl}/sobre-mi`,
    image: new URL(portrait, siteUrl).href,
    sameAs: [linkedin, instagram],
  }
  const website = {
    '@type': 'WebSite',
    '@id': siteId,
    name,
    url: `${siteUrl}/`,
    inLanguage: 'es-PE',
    publisher: { '@id': personId },
  }
  const page = {
    '@type': path === '/sobre-mi' ? 'ProfilePage' : 'WebPage',
    '@id': pageId,
    url: seo.canonical,
    name: seo.title,
    description: seo.tags.description,
    inLanguage: 'es-PE',
    isPartOf: { '@id': siteId },
  }
  if (path === '/sobre-mi') page.mainEntity = { '@id': personId }
  if (path === '/') page.about = { '@id': personId }

  const graph = [person, website, page]
  if (seo.reflection) {
    const reflection = seo.reflection
    const articleId = `${seo.canonical}#articulo`
    page.mainEntity = { '@id': articleId }
    graph.push({
      '@type': 'BlogPosting',
      '@id': articleId,
      headline: reflection.title,
      description: reflection.description,
      author: reflection.author === name ? { '@id': personId } : { '@type': 'Person', name: reflection.author },
      mainEntityOfPage: { '@id': pageId },
      isPartOf: { '@id': siteId },
      ...(reflection.socialImage && { image: seo.tags['og:image'] }),
      ...(reflection.date && { datePublished: reflection.date }),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
