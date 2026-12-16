import { createClient } from '@supabase/supabase-js'

const bucket = 'publication-files'
const noStore = { 'Cache-Control': 'no-store' }
const categories = new Map([['literatura', 'Poesía'], ['reflexiones', 'Reflexiones']])

function message(body, status) {
  return new Response(body, { status, headers: { ...noStore, 'Content-Type': 'text/plain; charset=utf-8' } })
}

function unavailable() {
  return message('No se pudo abrir el PDF en este momento.', 502)
}

export async function publicationPdf(context, section, legacy = false) {
  const { slug } = context.params
  const category = categories.get(section)
  if (!category || typeof slug !== 'string' || !slug || slug.length > 256 ||
    /[/\\?#%]|^\.{1,2}$/.test(slug)) return message('PDF no encontrado.', 404)

  if (legacy && section === 'literatura') {
    return new Response(null, {
      status: 302, headers: { ...noStore, Location: `/poesia/${encodeURIComponent(slug)}` },
    })
  }

  try {
    return await openDocument(context, category)
  } catch {
    return unavailable()
  }
}

async function openDocument({ env, params: { slug }, request }, category) {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    VITE_STORE_ID: store, SUPABASE_SECRET_KEY: secretKey } = env
  if (!url || !publishableKey || !secretKey || store !== '19') {
    return message('El PDF no está disponible por el momento.', 503)
  }

  const clientOptions = { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } }
  const publicClient = createClient(url, publishableKey, clientOptions)
  const publishedDocument = (client, columns) => client.from('publications').select(columns)
    .eq('store_id', store).eq('status', 'published').eq('category', category)
    .eq('publication_type', 'document').eq('slug', slug)

  // Respect the table's anonymous visibility policy before using privileged storage access.
  const { data: visible, error: visibilityError } = await publishedDocument(publicClient, 'id').maybeSingle()
  if (visibilityError) return unavailable()
  if (!visible) return message('PDF no encontrado.', 404)

  const serverClient = createClient(url, secretKey, clientOptions)
  const { data: document, error } = await publishedDocument(serverClient, 'pdf_storage_path').eq('id', visible.id).maybeSingle()
  if (error) return unavailable()

  const path = document?.pdf_storage_path
  if (!path || !path.startsWith(`${store}-`) ||
    !/^\d+-[^/]+\/publications\/.+\.pdf$/i.test(path) || /(?:^|\/)\.{1,2}(?:\/|$)|[\\?#%]/.test(path)) {
    return message('PDF no encontrado.', 404)
  }

  const storage = serverClient.storage.from(bucket)
  const range = request.headers.get('Range')
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error: signingError } = await storage.createSignedUrl(path, 60)
    if (signingError?.statusCode === '404' || signingError?.status === 404) {
      return message('PDF no encontrado.', 404)
    }
    if (!data?.signedUrl || new URL(data.signedUrl).origin !== new URL(url).origin) return unavailable()

    const pdf = await fetch(data.signedUrl, {
      headers: range ? { Range: range } : {},
      redirect: 'manual',
    })
    if (pdf.status === 200 || pdf.status === 206) {
      const filename = slug.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)
      const headers = new Headers({
        ...noStore,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${filename}.pdf"`,
        'X-Content-Type-Options': 'nosniff',
      })
      for (const name of ['Accept-Ranges', 'Content-Range', 'Content-Length']) {
        if (pdf.headers.has(name)) headers.set(name, pdf.headers.get(name))
      }
      return new Response(pdf.body, { status: pdf.status, headers })
    }

    await pdf.body?.cancel()
    if (pdf.status === 404) return message('PDF no encontrado.', 404)
    if (pdf.status === 416) {
      const result = message('Rango no disponible.', 416)
      const size = pdf.headers.get('Content-Range')
      if (size) result.headers.set('Content-Range', size)
      return result
    }
    // Storage can return 400, 401 or 403 for an expired signature. Sign again once.
    if (![400, 401, 403].includes(pdf.status)) break
  }
  return unavailable()
}
