const { VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_STORE_ID } = import.meta.env

// These existing published records contain provisional editorial copy.
const provisionalSlugs = new Set(['prueba', 'titulo'])

export async function fetchPublishedPublications(signal, { category, excludedCategories = [], publicationType } = {}) {
  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_PUBLISHABLE_KEY || !/^\d+$/.test(VITE_STORE_ID ?? '')) {
    return []
  }

  const endpoint = new URL('/rest/v1/publications', VITE_SUPABASE_URL)
  endpoint.search = new URLSearchParams({
    select: 'slug,title,category,summary,published_at',
    store_id: `eq.${VITE_STORE_ID}`,
    status: 'eq.published',
    order: 'display_order.asc,published_at.desc.nullslast,id.asc',
  })
  if (category) endpoint.searchParams.set('category', `eq.${category}`)
  if (excludedCategories.length) {
    endpoint.searchParams.set('or', `(category.is.null,category.not.in.(${excludedCategories.join(',')}))`)
  }
  if (publicationType) endpoint.searchParams.set('publication_type', `eq.${publicationType}`)

  const entries = []
  const pageSize = 100
  for (let offset = 0; ; offset += pageSize) {
    endpoint.searchParams.set('offset', String(offset))
    endpoint.searchParams.set('limit', String(pageSize))
    const response = await fetch(endpoint, {
      headers: { apikey: VITE_SUPABASE_PUBLISHABLE_KEY },
      signal,
    })

    if (!response.ok) throw new Error(`Publications request failed (${response.status})`)

    const rows = await response.json()
    for (const row of rows) {
      if (!row.slug || !row.title?.trim() || provisionalSlugs.has(row.slug)) continue

      const publishedAt = Date.parse(row.published_at)
      entries.push({
        slug: row.slug,
        title: row.title,
        category: row.category,
        summary: row.summary,
        date: Number.isFinite(publishedAt) ? new Date(publishedAt).toISOString().slice(0, 10) : null,
      })
    }

    if (rows.length < pageSize) return entries
  }
}
