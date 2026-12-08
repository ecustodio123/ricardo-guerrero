import { createClient } from '@supabase/supabase-js'

const bucket = 'publication-files'
const noStore = { 'Cache-Control': 'no-store' }
const categories = new Map([['literatura', 'Poesía'], ['reflexiones', 'Reflexiones']])

function message(body, status) {
  return new Response(body, { status, headers: { ...noStore, 'Content-Type': 'text/plain; charset=utf-8' } })
}

export async function onRequestGet({ env, params }) {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: publishableKey,
    VITE_STORE_ID: store, SUPABASE_SECRET_KEY: secretKey } = env
  const { section, slug } = params
  const category = categories.get(section)

  if (!category || typeof slug !== 'string' || !slug || slug.length > 256) return message('PDF no encontrado.', 404)
  if (!url || !publishableKey || !secretKey || !/^\d+$/.test(store ?? '')) {
    return message('El PDF no está disponible por el momento.', 503)
  }

  const clientOptions = { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } }
  const publicClient = createClient(url, publishableKey, clientOptions)
  const publishedDocument = (client, columns) => client.from('publications').select(columns)
    .eq('store_id', store).eq('status', 'published').eq('category', category)
    .eq('publication_type', 'document').eq('slug', slug)

  // Respect the table's anonymous visibility policy before using privileged storage access.
  const { data: visible, error: visibilityError } = await publishedDocument(publicClient, 'id').maybeSingle()
  if (visibilityError) return message('No se pudo abrir el PDF en este momento.', 502)
  if (!visible) return message('PDF no encontrado.', 404)

  const serverClient = createClient(url, secretKey, clientOptions)
  const { data: document, error } = await publishedDocument(serverClient, 'pdf_storage_path').eq('id', visible.id).maybeSingle()
  if (error) return message('No se pudo abrir el PDF en este momento.', 502)

  const path = document?.pdf_storage_path
  if (!path || !path.startsWith(`${store}-`) ||
    !/^\d+-[^/]+\/publications\/.+\.pdf$/i.test(path) || /(?:^|\/)\.{1,2}(?:\/|$)|[\\?#%]/.test(path)) {
    return message('PDF no encontrado.', 404)
  }

  const { data: signed, error: signingError } = await serverClient.storage.from(bucket).createSignedUrl(path, 60)
  if (signingError || !signed?.signedUrl) return message('No se pudo abrir el PDF en este momento.', 502)

  return new Response(null, { status: 302, headers: { ...noStore, Location: signed.signedUrl } })
}
