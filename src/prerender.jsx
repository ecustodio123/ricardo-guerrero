import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import reflections from 'virtual:published-reflections'
import App from './App.jsx'
import portrait from './assets/profile-ricardo.jpeg'
import { metaAttribute, pageSeo, seoPaths, siteUrl, structuredData } from './content/seo.js'
import { fetchPublishedPublications } from './content/supabase-publications.js'

export { metaAttribute, siteUrl }
export const paths = seoPaths(reflections)

export function metadata(path) {
  const seo = pageSeo(path, reflections)
  return { ...seo, schema: structuredData(path, seo, portrait) }
}

const queries = {
  '/publicaciones': { excludedCategories: ['Poesía', 'Reflexiones'] },
  '/reflexiones': { category: 'Reflexiones', publicationType: 'document' },
  '/poesia': { category: 'Poesía', publicationType: 'document' },
}

export async function loadCatalogs() {
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      !/^\d+$/.test(import.meta.env.VITE_STORE_ID ?? '')) {
    console.warn('SEO: compilación sin catálogo de Supabase. Verifica las variables públicas VITE_ en producción.')
    return {}
  }

  const catalogs = await Promise.all(Object.entries(queries).map(async ([path, filters]) => {
    try {
      return [path, await fetchPublishedPublications(AbortSignal.timeout(6000), filters)]
    } catch {
      console.warn(`SEO: el catálogo de ${path} se consultará al abrir la página.`)
      return null
    }
  }))
  return Object.fromEntries(catalogs.filter(Boolean))
}

export function renderPage(path, catalogs) {
  return renderToString(
    <StaticRouter location={path}>
      <App catalogs={catalogs} />
    </StaticRouter>,
  )
}
