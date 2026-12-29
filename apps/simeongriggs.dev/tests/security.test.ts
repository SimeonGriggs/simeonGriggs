import assert from 'node:assert/strict'
import {test} from 'node:test'
import {
  contentSecurityPolicy,
  createNonce,
  withSecurityHeaders,
} from '../app/lib/securityHeaders'
import {ogCacheKey} from '../app/og/cacheKey'

test('adds security headers without losing the original response', async () => {
  const response = withSecurityHeaders(
    new Response('hello', {
      status: 404,
      headers: {'Content-Type': 'text/html'},
    }),
  )
  assert.equal(response.status, 404)
  assert.equal(await response.text(), 'hello')
  assert.equal(response.headers.get('content-type'), 'text/html')
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  assert.match(
    response.headers.get('strict-transport-security') ?? '',
    /max-age=\d+/,
  )
  // Would stop the Studio's Presentation tool from embedding the site
  assert.equal(response.headers.get('x-frame-options'), null)
})

test('only runs scripts carrying a per-request nonce', () => {
  assert.notEqual(createNonce(), createNonce())
  const policy = contentSecurityPolicy('abc')
  const scripts = policy.split('; ').find((d) => d.startsWith('script-src'))
  assert.match(scripts ?? '', /'nonce-abc'/)
  assert.doesNotMatch(scripts ?? '', /unsafe/)
  assert.match(
    policy,
    /frame-ancestors [^;]*https:\/\/simeongriggs\.sanity\.studio/,
  )
})

test('social image cache key depends only on the document and its revision', () => {
  const origin = 'https://www.simeongriggs.dev'
  assert.equal(ogCacheKey(origin, 'a', 'r1'), ogCacheKey(origin, 'a', 'r1'))
  assert.notEqual(ogCacheKey(origin, 'a', 'r1'), ogCacheKey(origin, 'a', 'r2'))
  assert.notEqual(ogCacheKey(origin, 'a', 'r1'), ogCacheKey(origin, 'b', 'r1'))
  assert.equal(ogCacheKey(origin, null), `${origin}/api/og`)
})
