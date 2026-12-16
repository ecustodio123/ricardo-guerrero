import assert from 'node:assert/strict'
import test from 'node:test'
import { onRequestGet } from '../functions/poesia/[slug].js'
import { onRequestGet as legacy } from '../functions/api/[section]/[slug]/pdf.js'

const env = {
  VITE_STORE_ID: '19',
  VITE_SUPABASE_URL: 'https://storage.example',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'public',
  SUPABASE_SECRET_KEY: 'private',
}
const params = { slug: 'poema' }
const request = new Request('https://example.org/poesia/poema', { headers: { Range: 'bytes=0-3' } })
const visible = [{ id: 42 }]
const document = [{ pdf_storage_path: '19-store/publications/file.pdf' }]
const signature = { signedURL: '/object/sign/publication-files/file.pdf?token=secret' }

function mockStorage(t, ...responses) {
  return t.mock.method(globalThis, 'fetch', async () => {
    const response = responses.shift()
    return response instanceof Response ? response : Response.json(response)
  })
}

test('legacy poetry redirect stays on site', async () => {
  const result = await legacy({ params: { ...params, section: 'literatura' } })
  assert.equal(result.status, 302)
  assert.equal(result.headers.get('location'), '/poesia/poema')
})

test('invisible records stop at the public query', async t => {
  const fetch = mockStorage(t, [])
  const result = await onRequestGet({ env, params, request })
  assert.equal(result.status, 404)
  assert.equal(fetch.mock.callCount(), 1)
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(new Headers(options.headers).get('apikey'), 'public')
  const query = new URL(url).searchParams
  assert.equal(query.get('store_id'), 'eq.19')
  assert.equal(query.get('category'), 'eq.Poesía')
  assert.equal(query.get('publication_type'), 'eq.document')
  assert.equal(query.get('status'), 'eq.published')
  assert.equal(query.get('slug'), 'eq.poema')
})

test('rejects another store before signing', async t => {
  const fetch = mockStorage(t, visible, [{ pdf_storage_path: '20-store/publications/file.pdf' }])
  assert.equal((await onRequestGet({ env, params, request })).status, 404)
  assert.equal(fetch.mock.callCount(), 2)
})

test('renews an expired signature and streams only the requested bytes', async t => {
  const fetch = mockStorage(t, visible, document, signature, new Response(null, { status: 403 }),
    signature, new Response('%PDF', {
      status: 206, headers: { 'Content-Range': 'bytes 0-3/100', Location: 'secret' },
    }))
  const result = await onRequestGet({ env, params, request })
  assert.equal(result.status, 206)
  assert.equal(fetch.mock.callCount(), 6)
  assert.equal(fetch.mock.calls[5].arguments[1].headers.Range, 'bytes=0-3')
  assert.equal(result.headers.get('location'), null)
  assert.equal(result.headers.get('content-range'), 'bytes 0-3/100')
  assert.equal(result.headers.get('cache-control'), 'no-store')
  assert.equal(await result.text(), '%PDF')
})

for (const [status, expected] of [[404, 404], [503, 502], [302, 502]]) {
  test(`hides Storage error ${status}`, async t => {
    mockStorage(t, visible, document, signature, new Response('secret', { status }))
    const result = await onRequestGet({ env, params, request })
    assert.equal(result.status, expected)
    assert.doesNotMatch(await result.text(), /secret/)
  })
}
